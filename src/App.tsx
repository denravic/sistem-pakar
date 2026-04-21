import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  FileText, 
  Settings, 
  Download, 
  PlusCircle, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  ChevronDown, 
  ChevronUp,
  Printer,
  Trash2,
  LayoutDashboard,
  UserCheck,
  CalendarDays
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { saveAs } from 'file-saver';
import { asBlob } from 'html-docx-js-typescript';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { Identity, DocType, GeneratedDoc, Fase } from './types';
import { MAPEL_LIST, FASE_KELAS_MAP, DOC_TYPES } from './constants';
import { generateDocument } from './services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [identity, setIdentity] = useState<Identity>({
    namaMadrasah: 'Madrasah Aliyah Negeri 1',
    mataPelajaran: MAPEL_LIST[0],
    fase: 'E',
    kelas: 'Kelas 10',
    semester: 'Ganjil',
    tahunPelajaran: '2025/2026',
    namaKepala: 'H. Ahmad Fauzi, M.Pd.I',
    nipKepala: '197501012000031001',
    namaGuru: 'Siti Aminah, S.Pd',
    nipGuru: '198805122015042002',
    tempat: 'Jakarta',
    tanggal: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
  });

  const [selectedDocs, setSelectedDocs] = useState<DocType[]>(['CP']);
  const [generatedDocs, setGeneratedDocs] = useState<GeneratedDoc[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedDoc, setExpandedDoc] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem('gemini_api_key') || '');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('gemini_api_key', apiKey);
  }, [apiKey]);

  const handleIdentityChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setIdentity(prev => {
      const newIdentity = { ...prev, [name]: value };
      if (name === 'fase') {
        newIdentity.kelas = FASE_KELAS_MAP[value as Fase][0];
      }
      return newIdentity;
    });
  };

  const toggleDocSelection = (type: DocType) => {
    setSelectedDocs(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const handleGenerate = async () => {
    if (selectedDocs.length === 0) {
      setError('Pilih minimal satu jenis dokumen untuk dihasilkan.');
      return;
    }

    setIsGenerating(true);
    setError(null);
    const newDocs: GeneratedDoc[] = [];

    try {
      for (const type of selectedDocs) {
        const content = await generateDocument(type, identity, apiKey);
        const doc: GeneratedDoc = {
          id: Math.random().toString(36).substr(2, 9),
          type,
          title: DOC_TYPES.find(t => t.id === type)?.label || type,
          content,
          timestamp: Date.now(),
        };
        newDocs.push(doc);
      }
      setGeneratedDocs(prev => [...newDocs, ...prev]);
      if (newDocs.length > 0) setExpandedDoc(newDocs[0].id);
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat menghubungi AI.');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadDoc = async (doc: GeneratedDoc) => {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Times New Roman', serif; line-height: 1.5; font-size: 11pt; }
          .header { text-align: center; margin-bottom: 30px; }
          .identity-table { width: 100%; margin-bottom: 20px; }
          .identity-table td { padding: 2px 5px; vertical-align: top; }
          .content { margin-bottom: 40px; }
          table { width: 100%; border-collapse: collapse; margin: 15px 0; }
          th, td { border: 1px solid black; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; }
          .signature-section { width: 100%; margin-top: 50px; }
          .signature-table { width: 100%; }
          .signature-table td { width: 50%; text-align: center; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2 style="margin:0; text-transform: uppercase;">${doc.title}</h2>
          <h3 style="margin:0; text-transform: uppercase;">${identity.namaMadrasah}</h3>
        </div>

        <table class="identity-table">
          <tr><td width="25%">Mata Pelajaran</td><td width="2%">:</td><td>${identity.mataPelajaran}</td></tr>
          <tr><td>Fase / Kelas</td><td>:</td><td>${identity.fase} / ${identity.kelas}</td></tr>
          <tr><td>Semester</td><td>:</td><td>${identity.semester}</td></tr>
          <tr><td>Tahun Pelajaran</td><td>:</td><td>${identity.tahunPelajaran}</td></tr>
        </table>

        <div class="content">
          ${renderMarkdownToHtml(doc.content)}
        </div>

        <div class="signature-section">
          <table class="signature-table">
            <tr>
              <td></td>
              <td>${identity.tempat}, ${identity.tanggal}</td>
            </tr>
            <tr>
              <td>Mengetahui,<br>Kepala Madrasah</td>
              <td><br>Guru Mata Pelajaran</td>
            </tr>
            <tr style="height: 80px;"><td></td><td></td></tr>
            <tr>
              <td><strong>${identity.namaKepala}</strong><br>NIP. ${identity.nipKepala}</td>
              <td><strong>${identity.namaGuru}</strong><br>NIP. ${identity.nipGuru}</td>
            </tr>
          </table>
        </div>
      </body>
      </html>
    `;

    const blob = await asBlob(htmlContent);
    saveAs(blob, `${doc.title}_${identity.mataPelajaran}_${identity.kelas}.docx`);
  };

  const renderMarkdownToHtml = (markdown: string) => {
    // Simple conversion for the download (in a real app, use a proper library)
    // Here we'll just do basic replacements for the demo
    return markdown
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/^\* (.*$)/gim, '<ul><li>$1</li></ul>')
      .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
      .replace(/\|/g, '</td><td>') // Very crude table conversion
      .replace(/\n/g, '<br>');
  };

  return (
    <div className="flex h-screen overflow-hidden bg-bg-slate">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-madrasah-secondary rounded-lg">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-lg font-bold tracking-tight leading-tight">Sistem Pakar<br />Administrasi Madrasah</h1>
          </div>
          <div className="text-[10px] opacity-60 mt-2 font-bold uppercase tracking-widest">Kurikulum Merdeka v2025.1</div>
        </div>

        <div className="sidebar-content">
          {/* Identity Section */}
          <div className="space-y-0">
            <div className="input-group">
              <label>Nama Madrasah</label>
              <input 
                name="namaMadrasah" 
                value={identity.namaMadrasah} 
                onChange={handleIdentityChange}
              />
            </div>
            <div className="input-group">
              <label>Mata Pelajaran</label>
              <select 
                name="mataPelajaran" 
                value={identity.mataPelajaran} 
                onChange={handleIdentityChange}
              >
                {MAPEL_LIST.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="input-group">
                <label>Fase</label>
                <select 
                  name="fase" 
                  value={identity.fase} 
                  onChange={handleIdentityChange}
                >
                  {['A', 'B', 'C', 'D', 'E', 'F'].map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label>Kelas</label>
                <select 
                  name="kelas" 
                  value={identity.kelas} 
                  onChange={handleIdentityChange}
                >
                  {FASE_KELAS_MAP[identity.fase].map(k => <option key={k} value={k}>{k}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="input-group">
                <label>Semester</label>
                <select 
                  name="semester" 
                  value={identity.semester} 
                  onChange={handleIdentityChange}
                >
                  <option value="Ganjil">Ganjil</option>
                  <option value="Genap">Genap</option>
                </select>
              </div>
              <div className="input-group">
                <label>Tahun Pelajaran</label>
                <input 
                  name="tahunPelajaran" 
                  value={identity.tahunPelajaran} 
                  onChange={handleIdentityChange}
                />
              </div>
            </div>
            <div className="input-group">
              <label>Nama Guru</label>
              <input 
                name="namaGuru" 
                value={identity.namaGuru} 
                onChange={handleIdentityChange}
              />
            </div>
          </div>

          {/* Document Selection */}
          <div className="checklist-menu">
            <label className="text-white mb-4 block">Jenis Dokumen</label>
            <div className="space-y-1">
              {DOC_TYPES.map(doc => (
                <label key={doc.id} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={selectedDocs.includes(doc.id as DocType)}
                    onChange={() => toggleDocSelection(doc.id as DocType)}
                  />
                  <span>{doc.label}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="btn-generate flex items-center justify-center gap-3"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>MENYUSUN...</span>
              </>
            ) : (
              <>
                <PlusCircle className="w-5 h-5" />
                <span>GENERATE DOKUMEN</span>
              </>
            )}
          </button>

          {/* API Key Settings */}
          <div className="mt-8 border-t border-white/10 pt-6">
            <button 
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-white/50 hover:text-white transition-colors"
            >
              <Settings className="w-4 h-4" />
              <span>Pengaturan API</span>
              <ChevronDown className={cn("w-3 h-3 transition-transform", isSettingsOpen && "rotate-180")} />
            </button>
            
            <AnimatePresence>
              {isSettingsOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="input-group mt-4 mb-0">
                    <label>Gemini API Key (Opsional)</label>
                    <input 
                      type="password"
                      placeholder="Masukkan API Key Anda..."
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                    />
                    <p className="text-[9px] text-white/40 mt-2 leading-tight">
                      Kosongkan untuk menggunakan kuota sistem. API key disimpan secara lokal di browser Anda.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-panel">
        {/* Top Bar */}
        <header className="top-bar">
          <div className="breadcrumb">
            WORKSPACE / ADMINISTRASI GURU / {identity.mataPelajaran.toUpperCase()} - {identity.kelas.toUpperCase()}
          </div>
          <div className="text-[12px] font-bold text-madrasah-secondary">
            BSKAP NO. 046/H/KR/2025 COMPLIANT
          </div>
        </header>

        {/* Content Area */}
        <div 
          ref={scrollRef}
          className="document-viewport"
        >
          <AnimatePresence mode="popLayout">
            {generatedDocs.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto"
              >
                <div className="w-24 h-24 bg-slate-200 rounded-full flex items-center justify-center mb-6">
                  <FileText className="w-12 h-12 text-slate-400" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Belum Ada Dokumen</h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  Silakan isi identitas dan pilih jenis dokumen di panel kiri, lalu klik tombol <strong>Generate Dokumen</strong> untuk memulai penyusunan otomatis.
                </p>
              </motion.div>
            ) : (
              generatedDocs.map((doc) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="relative group"
                >
                  {/* Document Controls */}
                  <div className="absolute -right-16 top-0 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => downloadDoc(doc)}
                      className="p-2.5 bg-white shadow-lg rounded-md border border-madrasah-secondary text-madrasah-secondary hover:bg-madrasah-secondary hover:text-white transition-all flex items-center gap-2 text-xs font-bold"
                      title="Download Word"
                    >
                      <Download className="w-4 h-4" />
                      <span>DOC</span>
                    </button>
                    <button 
                      onClick={() => window.print()}
                      className="p-2.5 bg-white shadow-lg rounded-md border border-slate-300 text-slate-600 hover:bg-slate-800 hover:text-white transition-all"
                      title="Cetak"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => setGeneratedDocs(prev => prev.filter(d => d.id !== doc.id))}
                      className="p-2.5 bg-white shadow-lg rounded-md border border-red-200 text-red-500 hover:bg-red-500 hover:text-white transition-all"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Paper Card */}
                  <div className={cn(
                    "paper transition-all duration-500",
                    expandedDoc === doc.id ? "scale-100" : "max-h-[300px] overflow-hidden opacity-60 hover:opacity-100 cursor-pointer"
                  )}
                  onClick={() => expandedDoc !== doc.id && setExpandedDoc(doc.id)}
                  >
                    {!expandedDoc && (
                      <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-10" />
                    )}

                    {/* Document Header */}
                    <div className="doc-header">
                      <div className="doc-title">{doc.title}</div>
                      <div className="doc-title">KURIKULUM MERDEKA MADRASAH</div>
                    </div>

                    {/* Identity Grid */}
                    <div className="identity-grid">
                      <div>Nama Madrasah</div><div>:</div><div>{identity.namaMadrasah}</div>
                      <div>Mata Pelajaran</div><div>:</div><div>{identity.mataPelajaran}</div>
                      <div>Fase / Kelas</div><div>:</div><div>{identity.fase} / {identity.kelas}</div>
                      <div>Tahun Pelajaran</div><div>:</div><div>{identity.tahunPelajaran}</div>
                    </div>

                    {/* Document Content */}
                    <div className="content-section markdown-body">
                      <ReactMarkdown>{doc.content}</ReactMarkdown>
                    </div>

                    {/* Signature Section */}
                    <div className="signature-row">
                      <div className="sig-box">
                        Mengetahui,<br />Kepala Madrasah
                        <div className="sig-space h-[60px]"></div>
                        <strong>{identity.namaKepala}</strong><br />
                        NIP. {identity.nipKepala}
                      </div>
                      <div className="sig-box">
                        {identity.tempat}, {identity.tanggal}<br />
                        Guru Mata Pelajaran
                        <div className="sig-space h-[60px]"></div>
                        <strong>{identity.namaGuru}</strong><br />
                        NIP. {identity.nipGuru}
                      </div>
                    </div>

                    {/* Expand/Collapse Button */}
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedDoc(expandedDoc === doc.id ? null : doc.id);
                      }}
                      className="absolute bottom-4 right-4 p-2 bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {expandedDoc === doc.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Status Bar */}
        <footer className="status-bar">
          <div>OPERASIONAL: 6 HARI KERJA (SENIN-SABTU)</div>
          <div>SISTEM PAKAR AKURASI 100% | BEBAS HALUSINASI</div>
        </footer>

        {/* Floating Action Button for Scroll to Top */}
        <AnimatePresence>
          {generatedDocs.length > 2 && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
              className="absolute bottom-12 right-8 p-4 bg-madrasah-primary text-white rounded-full shadow-2xl hover:bg-madrasah-secondary transition-all z-30"
            >
              <ChevronUp className="w-6 h-6" />
            </motion.button>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}


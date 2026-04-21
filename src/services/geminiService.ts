import { GoogleGenAI } from "@google/genai";
import { Identity, DocType } from "../types";

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

async function generateWithRetry(prompt: string, apiKey: string, retries = 3): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: apiKey || process.env.GEMINI_API_KEY || "" });
  
  let lastError: any;
  for (let i = 0; i < retries; i++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      return response.text || "";
    } catch (error: any) {
      lastError = error;
      if (error?.status === 429 || error?.message?.includes("429")) {
        const waitTime = Math.pow(2, i + 1) * 1000;
        console.warn(`Rate limit hit. Retrying in ${waitTime}ms...`);
        await delay(waitTime);
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

export async function generateDocument(type: DocType, identity: Identity, userApiKey?: string): Promise<string> {
  const prompt = `
    ROLE: Sistem Pakar Administrasi Guru Madrasah berbasis Kurikulum Merdeka.
    REFERENSI WAJIB: 
    - BSKAP No. 046/H/KR/2025 (Capaian Pembelajaran)
    - KMA 1503 Tahun 2025 (Struktur Kurikulum Madrasah)
    
    TUGAS: Susunlah dokumen ${type} untuk:
    - Mata Pelajaran: ${identity.mataPelajaran}
    - Fase: ${identity.fase}
    - Kelas: ${identity.kelas}
    - Semester: ${identity.semester}
    - Tahun Pelajaran: ${identity.tahunPelajaran}
    
    PROTOKOL KETAT:
    1. TERMINOLOGI: Ganti istilah "P5RA" menjadi "Kegiatan Kokurikuler Panca Cita" (Agama, Bangsa, Ilmu, Karya, Kemasyarakatan).
    2. KALENDER: Gunakan basis 6 hari kerja (Senin - Sabtu).
    3. METODOLOGI: Terapkan prinsip "Deep Learning" (Mindful, Joyful, Meaningful).
    4. BAHASA: Gunakan Bahasa Indonesia Baku (EYD), formal, sistematis, dan profesional sesuai standar internasional.
    5. STRUKTUR:
       - Tampilkan dalam format Markdown yang rapi.
       - Gunakan tabel jika diperlukan (terutama untuk Prota, Prosem, KKTP).
       - Jangan tambahkan materi di luar BSKAP 046.
    
    OUTPUT: Berikan konten dokumen saja tanpa komentar tambahan.
  `;

  return generateWithRetry(prompt, userApiKey || "");
}

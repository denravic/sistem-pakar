export type Fase = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export interface Identity {
  namaMadrasah: string;
  mataPelajaran: string;
  fase: Fase;
  kelas: string;
  semester: string;
  tahunPelajaran: string;
  namaKepala: string;
  nipKepala: string;
  namaGuru: string;
  nipGuru: string;
  tempat: string;
  tanggal: string;
}

export type DocType = 'CP' | 'ATP' | 'Prota' | 'Prosem' | 'KKTP';

export interface GeneratedDoc {
  id: string;
  type: DocType;
  title: string;
  content: string;
  timestamp: number;
}

import { Fase } from './types';

export const MAPEL_LIST = [
  'Al-Qur\'an Hadis',
  'Akidah Akhlak',
  'Fikih',
  'Sejarah Kebudayaan Islam (SKI)',
  'Bahasa Arab',
  'Pendidikan Pancasila',
  'Bahasa Indonesia',
  'Matematika',
  'Ilmu Pengetahuan Alam dan Sosial (IPAS)',
  'Ilmu Pengetahuan Alam (IPA)',
  'Ilmu Pengetahuan Sosial (IPS)',
  'Bahasa Inggris',
  'Seni Budaya',
  'Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)',
  'Informatika',
  'Prakarya dan Kewirausahaan',
  'Muatan Lokal',
];

export const FASE_KELAS_MAP: Record<Fase, string[]> = {
  'A': ['Kelas 1', 'Kelas 2'],
  'B': ['Kelas 3', 'Kelas 4'],
  'C': ['Kelas 5', 'Kelas 6'],
  'D': ['Kelas 7', 'Kelas 8', 'Kelas 9'],
  'E': ['Kelas 10'],
  'F': ['Kelas 11', 'Kelas 12'],
};

export const DOC_TYPES: { id: string; label: string }[] = [
  { id: 'CP', label: 'Capaian Pembelajaran (CP)' },
  { id: 'ATP', label: 'Alur Tujuan Pembelajaran (ATP)' },
  { id: 'Prota', label: 'Program Tahunan (Prota)' },
  { id: 'Prosem', label: 'Program Semester (Prosem)' },
  { id: 'KKTP', label: 'Kriteria Ketercapaian Tujuan Pembelajaran (KKTP)' },
];

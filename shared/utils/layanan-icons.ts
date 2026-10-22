// Set ikon kurasi untuk modul Layanan. Dipakai bersama oleh form admin
// (pemilih ikon) dan halaman publik (render SVG). Nilai `d` mengikuti
// gaya Lucide/Feather (stroke, viewBox 0 0 24 24).
export interface LayananIconDef {
  name: string
  label: string
  paths: string[]
}

export const layananIcons: LayananIconDef[] = [
  {
    name: 'document',
    label: 'Dokumen',
    paths: [
      'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z',
      'M14 2v6h6',
      'M9 13h6',
      'M9 17h6',
    ],
  },
  {
    name: 'certificate',
    label: 'Ijazah',
    paths: [
      'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12z',
      'M8.5 14.5 7 22l5-3 5 3-1.5-7.5',
    ],
  },
  {
    name: 'school',
    label: 'Sekolah',
    paths: [
      'M3 10 12 4l9 6',
      'M5 10v10h14V10',
      'M9 20v-6h6v6',
    ],
  },
  {
    name: 'transfer',
    label: 'Pindah',
    paths: [
      'M4 7h13',
      'M14 4l3 3-3 3',
      'M20 17H7',
      'M10 14l-3 3 3 3',
    ],
  },
  {
    name: 'scholarship',
    label: 'Beasiswa',
    paths: [
      'M12 3v18',
      'M5 7h14',
      'M5 7l-3 6a4 4 0 0 0 6 0z',
      'M19 7l3 6a4 4 0 0 1-6 0z',
      'M8 21h8',
    ],
  },
  {
    name: 'building',
    label: 'Gedung',
    paths: [
      'M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16',
      'M16 8h2a2 2 0 0 1 2 2v11',
      'M2 21h20',
      'M8 7h4',
      'M8 11h4',
      'M8 15h4',
    ],
  },
  {
    name: 'id-card',
    label: 'Identitas',
    paths: [
      'M3 5h18v14H3z',
      'M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
      'M5 17c0-2 1.5-3 3-3s3 1 3 3',
      'M14 9h5',
      'M14 13h5',
    ],
  },
  {
    name: 'book',
    label: 'Buku',
    paths: [
      'M4 4h6a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H4z',
      'M20 4h-6a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H20z',
    ],
  },
  {
    name: 'checklist',
    label: 'Persyaratan',
    paths: [
      'M9 6h11',
      'M9 12h11',
      'M9 18h11',
      'M4 6l1 1 2-2',
      'M4 12l1 1 2-2',
      'M4 18l1 1 2-2',
    ],
  },
  {
    name: 'money',
    label: 'Biaya',
    paths: [
      'M3 6h18v12H3z',
      'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
      'M6 9h.01',
      'M18 15h.01',
    ],
  },
  {
    name: 'clock',
    label: 'Waktu',
    paths: [
      'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
      'M12 7v5l3 2',
    ],
  },
  {
    name: 'globe',
    label: 'Umum',
    paths: [
      'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
      'M3 12h18',
      'M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18z',
    ],
  },
]

export const layananIconMap: Record<string, LayananIconDef> = Object.fromEntries(
  layananIcons.map((i) => [i.name, i]),
)

export function getLayananIcon(name?: string | null): LayananIconDef {
  return (name && layananIconMap[name]) || layananIconMap.document!
}

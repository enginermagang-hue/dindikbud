export interface PpiddKategori {
  slug: string
  labelKey: string
  descKey: string
}

/** Sumber tunggal kategori DIP PPID (dipakai halaman PPID dan halaman per kategori). */
export const PPID_KATEGORI: PpiddKategori[] = [
  { slug: 'berkala', labelKey: 'ppid.kategoriBerkala', descKey: 'ppid.descBerkala' },
  { slug: 'serta-merta', labelKey: 'ppid.kategoriSertaMerta', descKey: 'ppid.descSertaMerta' },
  { slug: 'setiap-saat', labelKey: 'ppid.kategoriSetiapSaat', descKey: 'ppid.descSetiapSaat' },
  { slug: 'pengadaan', labelKey: 'ppid.kategoriPengadaan', descKey: 'ppid.descPengadaan' },
]

export function ppidKategori(slug: string): PpiddKategori {
  return PPID_KATEGORI.find((k) => k.slug === slug) || { slug, labelKey: '', descKey: '' }
}

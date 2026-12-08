export const PPID_KATEGORI = [
  { slug: 'berkala', label: 'Informasi Berkala', short: 'Berkala' },
  { slug: 'serta-merta', label: 'Informasi Serta Merta', short: 'Serta Merta' },
  { slug: 'setiap-saat', label: 'Informasi Setiap Saat', short: 'Setiap Saat' },
  { slug: 'pengadaan', label: 'Pengadaan Barang dan Jasa', short: 'Pengadaan' },
] as const

export const PPID_KATEGORI_SLUGS = PPID_KATEGORI.map((k) => k.slug)

export function isPpidKategori(slug?: string | null): boolean {
  return !!slug && (PPID_KATEGORI_SLUGS as readonly string[]).includes(slug)
}

export function ppidKategoriLabel(slug: string): string {
  return PPID_KATEGORI.find((k) => k.slug === slug)?.label || slug
}

export function normalizeDokumenBody(body: any, existing?: any) {
  const status = body.status || existing?.status || 'published'
  return {
    kategori: body.kategori || existing?.kategori || 'berkala',
    grup: body.grup || null,
    subGrup: body.subGrup || null,
    title: body.title,
    description: body.description || null,
    tahun: body.tahun ? String(body.tahun) : null,
    driveFileId: body.driveFileId || null,
    fileName: body.fileName || null,
    mimeType: body.mimeType || null,
    fileSize: body.fileSize ? Number(body.fileSize) : null,
    externalUrl: body.externalUrl || null,
    order: Number(body.order) || 0,
    status,
  }
}

export function generateTicketNo(): string {
  const year = new Date().getFullYear()
  const rand = Date.now().toString(36).toUpperCase().slice(-4)
  return `PPID-${year}-${rand}`
}

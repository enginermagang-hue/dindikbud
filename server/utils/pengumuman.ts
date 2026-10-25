import { slugify } from './slug'
import { pengumumanStatus } from './pengumuman-status'

export function normalizePengumumanBody(body: any, existing?: any) {
  const now = new Date()
  const status = body.status || existing?.status || 'Draft'
  let publishedAt = body.publishedAt ?? existing?.publishedAt ?? null
  if (status === 'Aktif' && !publishedAt) publishedAt = now.toISOString()
  if (status === 'Scheduled' && body.publishedAt && !publishedAt) publishedAt = body.publishedAt

  const slug = body.slug || slugify(body.title)

  return {
    title: body.title,
    content: body.content,
    status,
    jenis: body.jenis || 'Informasi Publik',
    prioritas: body.prioritas || 'BIASA',
    nomor: body.nomor || null,
    masaDari: body.masaDari || null,
    masaSampai: body.masaSampai || null,
    permanen: !!body.permanen,
    countdown: !!body.countdown,
    pinned: !!body.pinned,
    penandatangan: body.penandatangan || null,
    jabatan: body.jabatan || null,
    tampilHomepage: body.tampilHomepage ?? true,
    tampilHalaman: body.tampilHalaman ?? true,
    kirimEmail: !!body.kirimEmail,
    slug,
    publishedAt,
  }
}

export { pengumumanStatus }

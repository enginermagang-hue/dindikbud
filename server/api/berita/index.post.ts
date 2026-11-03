import { useDb } from '../../utils/db'
import { berita, beritaKategori, beritaLampiran, beritaGaleri } from '../../db/schema'
import { slugify } from '../../utils/slug'
import { excerptFromHtml } from '#shared/utils/excerpt'
import { isPenulis, requireUser, userBidang } from '../../utils/auth'
import { logActivity } from '../../utils/activity-log'
import bcrypt from 'bcryptjs'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<any>(event)
  if (!body?.title || !body?.content) {
    throw createError({ statusCode: 400, statusMessage: 'Title and content required' })
  }
  const slug = body.slug || slugify(body.title)
  const db = useDb()
  const penulis = isPenulis(user)
  if (penulis && !userBidang(user)) {
    throw createError({ statusCode: 403, statusMessage: 'Akun penulis belum memiliki bidang' })
  }
  const status = penulis ? 'pending' : (body.status || 'draft')

  // Proteksi password: hash hanya disimpan saat visibility = 'password'.
  const visibility = body.visibility || 'public'
  let passwordHash: string | null = null
  if (visibility === 'password') {
    if (!body.password) throw createError({ statusCode: 400, statusMessage: 'Password wajib diisi untuk visibilitas password' })
    passwordHash = await bcrypt.hash(String(body.password), 10)
  }

  const [row] = await db
    .insert(berita)
    .values({
      slug,
      title: body.title,
      excerpt: body.excerpt?.trim() || excerptFromHtml(body.content || '') || null,
      content: body.content,
      coverImageId: body.coverImageId,
      categoryId: body.categoryId || null,
      status,
      authorId: user.id,
      bidang: penulis ? userBidang(user) : (body.bidang?.trim() || null),
      publishedAt: status === 'published' ? (body.scheduledAt || new Date().toISOString()) : null,
      tags: body.tags || null,
      isHeadline: !!body.isHeadline,
      allowComments: body.allowComments === undefined ? true : !!body.allowComments,
      visibility,
      passwordHash,
      template: body.template || 'default',
      source: body.source || null,
      seoTitle: body.seoTitle || null,
      seoDescription: body.seoDescription || null,
      focusKeyword: body.focusKeyword || null,
      scheduledAt: body.scheduledAt || null,
      breakingNews: !!(body.breakingNews ?? body.isBreaking),
    })
    .returning()
  if (!row) throw createError({ statusCode: 500, statusMessage: 'Gagal membuat berita' })

  const detailIds: number[] = Array.isArray(body.categoryIds) ? body.categoryIds : []
  if (detailIds.length && row) {
    await db.insert(beritaKategori).values(
      detailIds.map((kategoriId) => ({ beritaId: row.id, kategoriId }))
    )
  }

  const attachments: any[] = Array.isArray(body.attachments) ? body.attachments : []
  if (attachments.length && row) {
    await db.insert(beritaLampiran).values(
      attachments.map((a) => ({
        beritaId: row.id,
        fileId: a.fileId,
        name: a.name || null,
        size: a.size ? Number(a.size) : null,
        mimeType: a.mimeType || null,
      }))
    )
  }

  const gallery: any[] = Array.isArray(body.gallery) ? body.gallery : []
  if (gallery.length && row) {
    await db.insert(beritaGaleri).values(
      gallery.map((g) => ({
        beritaId: row.id,
        fileId: g.fileId,
        name: g.name || null,
        size: g.size ? Number(g.size) : null,
      }))
    )
  }

  await logActivity(event, {
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    aksi: row.status === 'published' ? 'publish' : 'create',
    modul: 'berita',
    description: `${row.status === 'published' ? 'Menerbitkan' : 'Membuat'} berita "${row.title}"`,
    entityType: 'berita',
    entityId: row.id,
  })
  const { passwordHash: _passwordHash, ...safeRow } = row
  return { ...safeRow, hasPassword: !!passwordHash }
})

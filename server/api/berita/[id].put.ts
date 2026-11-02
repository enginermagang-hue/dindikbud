import { useDb } from '../../utils/db'
import { berita, beritaKategori, beritaLampiran, beritaGaleri } from '../../db/schema'
import { eq } from 'drizzle-orm'
import { slugify } from '../../utils/slug'
import { excerptFromHtml } from '#shared/utils/excerpt'
import { canPublish, isPenulis, requireUser, sameBidang, userBidang } from '../../utils/auth'
import { logActivity } from '../../utils/activity-log'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const body = await readBody<any>(event)
  if (!body?.title || !body?.content) {
    throw createError({ statusCode: 400, statusMessage: 'Title and content required' })
  }
  const db = useDb()
  const penulis = isPenulis(user)
  if (penulis) {
    const [existing] = await db.select({ authorId: berita.authorId, bidang: berita.bidang, status: berita.status }).from(berita).where(eq(berita.id, id)).limit(1)
    if (!existing) throw createError({ statusCode: 404, statusMessage: 'Berita not found' })
    const bidang = userBidang(user)
    if (!bidang || (existing.bidang && !sameBidang(existing.bidang, bidang) && existing.authorId !== user.id)) {
      throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
    }
    if (body.status === 'published' || (body.status && body.status !== 'draft' && body.status !== 'pending')) {
      throw createError({ statusCode: 403, statusMessage: 'Penulis tidak dapat mempublish' })
    }
    if (body.isHeadline || body.breakingNews) {
      throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
    }
  } else if (body.status === 'published' && !canPublish(user)) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }
  const slug = body.slug || slugify(body.title)
  const status = penulis ? (body.status === 'draft' ? 'draft' : 'pending') : (body.status || 'draft')
  const [row] = await db
    .update(berita)
    .set({
      slug,
      title: body.title,
      excerpt: body.excerpt?.trim() || excerptFromHtml(body.content || '') || null,
      content: body.content,
      coverImageId: body.coverImageId,
      categoryId: body.categoryId || null,
      status,
      ...(penulis ? {} : (body.bidang !== undefined ? { bidang: body.bidang?.trim() || null } : {})),
      publishedAt: status === 'published' ? (body.scheduledAt || new Date().toISOString()) : null,
      tags: body.tags || null,
      isHeadline: !!body.isHeadline,
      allowComments: body.allowComments === undefined ? true : !!body.allowComments,
      visibility: body.visibility || 'public',
      template: body.template || 'default',
      source: body.source || null,
      seoTitle: body.seoTitle || null,
      seoDescription: body.seoDescription || null,
      focusKeyword: body.focusKeyword || null,
      scheduledAt: body.scheduledAt || null,
      breakingNews: !!body.breakingNews,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(berita.id, id))
    .returning()
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Berita not found' })

  // sync kategori detail
  if (Array.isArray(body.categoryIds)) {
    await db.delete(beritaKategori).where(eq(beritaKategori.beritaId, id))
    if (body.categoryIds.length) {
      await db.insert(beritaKategori).values(
        body.categoryIds.map((kategoriId: number) => ({ beritaId: id, kategoriId }))
      )
    }
  }

  // sync lampiran
  if (Array.isArray(body.attachments)) {
    await db.delete(beritaLampiran).where(eq(beritaLampiran.beritaId, id))
    if (body.attachments.length) {
      await db.insert(beritaLampiran).values(
        body.attachments.map((a: any) => ({
          beritaId: id,
          fileId: a.fileId,
          name: a.name || null,
          size: a.size ? Number(a.size) : null,
          mimeType: a.mimeType || null,
        }))
      )
    }
  }

  // sync galeri foto
  if (Array.isArray(body.gallery)) {
    await db.delete(beritaGaleri).where(eq(beritaGaleri.beritaId, id))
    if (body.gallery.length) {
      await db.insert(beritaGaleri).values(
        body.gallery.map((g: any) => ({
          beritaId: id,
          fileId: g.fileId,
          name: g.name || null,
          size: g.size ? Number(g.size) : null,
        }))
      )
    }
  }

  await logActivity(event, {
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    aksi: row.status === 'published' ? 'publish' : 'update',
    modul: 'berita',
    description: `${row.status === 'published' ? 'Menerbitkan' : 'Memperbarui'} berita "${row.title}"`,
    entityType: 'berita',
    entityId: id,
  })
  return row
})

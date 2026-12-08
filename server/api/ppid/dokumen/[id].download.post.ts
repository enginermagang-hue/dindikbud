import { useDb } from '../../../utils/db'
import { ppidDokumen } from '../../../db/schema'
import { eq, sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const db = useDb()
  const [row] = await db.select().from(ppidDokumen).where(eq(ppidDokumen.id, id)).limit(1)
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Dokumen tidak ditemukan' })

  await db
    .update(ppidDokumen)
    .set({ downloadsCount: sql`${ppidDokumen.downloadsCount} + 1` })
    .where(eq(ppidDokumen.id, id))

  const url = row.driveFileId ? `/api/media/${row.driveFileId}?download=1` : row.externalUrl
  return { url }
})

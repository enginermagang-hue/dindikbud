import { useDb } from '../../utils/db'
import { faq } from '../../db/schema'
import { asc } from 'drizzle-orm'

export default defineEventHandler(async () => {
  const db = useDb()
  return db.select().from(faq).orderBy(asc(faq.order), asc(faq.createdAt))
})

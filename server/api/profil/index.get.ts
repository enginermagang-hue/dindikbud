import { useDb } from '../../utils/db'
import { profil } from '../../db/schema'

export default defineEventHandler(async () => {
  const db = useDb()
  const rows = await db.select().from(profil)
  return rows.reduce<Record<string, string | null>>((acc, r) => {
    acc[r.key] = r.value ?? null
    return acc
  }, {})
})

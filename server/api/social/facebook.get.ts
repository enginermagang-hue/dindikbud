import { useDb } from '../../utils/db'
import { settings } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineCachedEventHandler(async () => {
  const config = useRuntimeConfig()
  const db = useDb()
  const rows = await db.select().from(settings)
  const smap = rows.reduce<Record<string, string | null>>((acc, r) => { acc[r.key] = r.value ?? null; return acc }, {})
  const token = (smap.fb_page_access_token || config.facebookAccessToken) as string
  const pageId = (smap.fb_page_id || config.facebookPageId) as string
  const enabled = (smap.fb_enabled ?? 'false') !== 'false'
  if (!enabled) return { items: [], error: 'disabled' }
  if (!token || !pageId) return { items: [], error: 'not configured' }
  try {
    const url = `https://graph.facebook.com/v19.0/${pageId}/posts?fields=message,created_time,permalink_url,full_picture&access_token=${token}&limit=8`
    const res: any = await $fetch(url)
    const items = (res?.data || []).map((p: any) => ({
      id: p.id,
      message: p.message,
      picture: p.full_picture,
      createdTime: p.created_time,
      permalink: p.permalink_url,
    }))
    try {
      const existing = smap.social_sync_logs
      const logs = existing ? JSON.parse(existing) : []
      logs.unshift({ time: new Date().toISOString(), platform: 'Facebook', status: 'Sukses', data: `${items.length} posts` })
      const val = JSON.stringify(logs.slice(0, 20))
      const ex = await db.select({ id: settings.id }).from(settings).where(eq(settings.key, 'social_sync_logs')).limit(1)
      if (ex.length) await db.update(settings).set({ value: val, updatedAt: new Date().toISOString() }).where(eq(settings.key, 'social_sync_logs'))
      else await db.insert(settings).values({ key: 'social_sync_logs', value: val })
    } catch {}

    return { items }
  } catch (e: any) {
    try {
      const existing = smap.social_sync_logs
      const logs = existing ? JSON.parse(existing) : []
      logs.unshift({ time: new Date().toISOString(), platform: 'Facebook', status: 'Gagal', data: e?.message || 'fetch failed' })
      const val = JSON.stringify(logs.slice(0, 20))
      const ex = await db.select({ id: settings.id }).from(settings).where(eq(settings.key, 'social_sync_logs')).limit(1)
      if (ex.length) await db.update(settings).set({ value: val, updatedAt: new Date().toISOString() }).where(eq(settings.key, 'social_sync_logs'))
      else await db.insert(settings).values({ key: 'social_sync_logs', value: val })
    } catch {}
    return { items: [], error: e?.message || 'fetch failed' }
  }
}, { maxAge: 3600, name: 'social-facebook' })
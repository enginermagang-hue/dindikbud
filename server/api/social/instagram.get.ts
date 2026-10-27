import { useDb } from '../../utils/db'
import { settings } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineCachedEventHandler(async () => {
  const config = useRuntimeConfig()
  const db = useDb()
  const rows = await db.select().from(settings)
  const smap = rows.reduce<Record<string, string | null>>((acc, r) => { acc[r.key] = r.value ?? null; return acc }, {})
  const token = (smap.ig_access_token || config.instagramAccessToken) as string
  const userId = (smap.ig_business_account_id || config.instagramUserId) as string
  const enabled = (smap.ig_enabled ?? 'true') !== 'false'
  const limit = Number(smap.ig_post_count) || 8
  if (!enabled) return { items: [], profile: null, error: 'disabled' }
  if (!token || !userId) return { items: [], profile: null, error: 'not configured' }
  try {
    const url = `https://graph.instagram.com/${userId}/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&access_token=${token}&limit=${limit}`
    const res: any = await $fetch(url)
    const items = (res?.data || []).map((m: any) => ({
      id: m.id,
      caption: m.caption,
      type: m.media_type,
      mediaUrl: m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url,
      permalink: m.permalink,
      timestamp: m.timestamp,
    }))

    let profile: any = null
    try {
      const p: any = await $fetch(`https://graph.instagram.com/me?fields=id,username,media_count,followers_count,profile_picture_url&access_token=${token}`)
      profile = {
        id: p?.id,
        username: p?.username,
        mediaCount: p?.media_count,
        followersCount: p?.followers_count,
        profilePictureUrl: p?.profile_picture_url,
      }
    } catch {
      // Profile info optional
    }

    // Append sync log (best effort)
    try {
      const existing = smap.social_sync_logs
      const logs = existing ? JSON.parse(existing) : []
      logs.unshift({ time: new Date().toISOString(), platform: 'Instagram', status: 'Sukses', data: `${items.length} posts` })
      const val = JSON.stringify(logs.slice(0, 20))
      const ex = await db.select({ id: settings.id }).from(settings).where(eq(settings.key, 'social_sync_logs')).limit(1)
      if (ex.length) await db.update(settings).set({ value: val, updatedAt: new Date().toISOString() }).where(eq(settings.key, 'social_sync_logs'))
      else await db.insert(settings).values({ key: 'social_sync_logs', value: val })
    } catch {}

    return { items, profile }
  } catch (e: any) {
    try {
      const existing = smap.social_sync_logs
      const logs = existing ? JSON.parse(existing) : []
      logs.unshift({ time: new Date().toISOString(), platform: 'Instagram', status: 'Gagal', data: e?.message || 'fetch failed' })
      const val = JSON.stringify(logs.slice(0, 20))
      const ex = await db.select({ id: settings.id }).from(settings).where(eq(settings.key, 'social_sync_logs')).limit(1)
      if (ex.length) await db.update(settings).set({ value: val, updatedAt: new Date().toISOString() }).where(eq(settings.key, 'social_sync_logs'))
      else await db.insert(settings).values({ key: 'social_sync_logs', value: val })
    } catch {}
    return { items: [], profile: null, error: e?.message || 'fetch failed' }
  }
}, { maxAge: 3600, name: 'social-instagram' })
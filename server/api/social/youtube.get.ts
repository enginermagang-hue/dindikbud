import { useDb } from '../../utils/db'
import { settings } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineCachedEventHandler(async () => {
  const config = useRuntimeConfig()
  const db = useDb()
  const rows = await db.select().from(settings)
  const smap = rows.reduce<Record<string, string | null>>((acc, r) => { acc[r.key] = r.value ?? null; return acc }, {})
  const key = (smap.yt_api_key || config.youtubeApiKey) as string
  const channelId = (smap.yt_channel_id || config.youtubeChannelId) as string
  const playlistId = (smap.yt_playlist_id || '') as string
  const enabled = (smap.yt_enabled ?? 'true') !== 'false'
  const maxResults = Number(smap.yt_video_count) || 8
  if (!enabled) return { items: [], error: 'disabled' }
  if (!key || !channelId) return { items: [], error: 'not configured' }
  try {
    // channel info
    const chInfo: any = await $fetch(`https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${channelId}&key=${key}`)
    const channel = {
      title: chInfo?.items?.[0]?.snippet?.title,
      thumbnail: chInfo?.items?.[0]?.snippet?.thumbnails?.default?.url || chInfo?.items?.[0]?.snippet?.thumbnails?.medium?.url,
      subscriberCount: chInfo?.items?.[0]?.statistics?.subscriberCount,
    }

    let uploadsId = playlistId
    if (!uploadsId) {
      const ch: any = await $fetch(`https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${channelId}&key=${key}`)
      uploadsId = ch?.items?.[0]?.contentDetails?.relatedPlaylists?.uploads
    }
    if (!uploadsId) return { items: [], channel }
    const pl: any = await $fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${uploadsId}&maxResults=${maxResults}&key=${key}`)
    const items = (pl?.items || []).map((it: any) => ({
      id: it.snippet.resourceId.videoId,
      title: it.snippet.title,
      thumbnail: it.snippet.thumbnails?.medium?.url || it.snippet.thumbnails?.default?.url,
      publishedAt: it.snippet.publishedAt,
      url: `https://www.youtube.com/watch?v=${it.snippet.resourceId.videoId}`,
    }))
    try {
      const existing = smap.social_sync_logs
      const logs = existing ? JSON.parse(existing) : []
      logs.unshift({ time: new Date().toISOString(), platform: 'YouTube', status: 'Sukses', data: `${items.length} videos` })
      const val = JSON.stringify(logs.slice(0, 20))
      const ex = await db.select({ id: settings.id }).from(settings).where(eq(settings.key, 'social_sync_logs')).limit(1)
      if (ex.length) await db.update(settings).set({ value: val, updatedAt: new Date().toISOString() }).where(eq(settings.key, 'social_sync_logs'))
      else await db.insert(settings).values({ key: 'social_sync_logs', value: val })
    } catch {}

    return { items, channel }
  } catch (e: any) {
    try {
      const existing = smap.social_sync_logs
      const logs = existing ? JSON.parse(existing) : []
      logs.unshift({ time: new Date().toISOString(), platform: 'YouTube', status: 'Gagal', data: e?.message || 'fetch failed' })
      const val = JSON.stringify(logs.slice(0, 20))
      const ex = await db.select({ id: settings.id }).from(settings).where(eq(settings.key, 'social_sync_logs')).limit(1)
      if (ex.length) await db.update(settings).set({ value: val, updatedAt: new Date().toISOString() }).where(eq(settings.key, 'social_sync_logs'))
      else await db.insert(settings).values({ key: 'social_sync_logs', value: val })
    } catch {}
    return { items: [], error: e?.message || 'fetch failed' }
  }
}, { maxAge: 3600, name: 'social-youtube' })
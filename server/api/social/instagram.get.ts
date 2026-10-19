export default defineCachedEventHandler(async () => {
  const config = useRuntimeConfig()
  const token = config.instagramAccessToken as string
  const userId = config.instagramUserId as string
  if (!token || !userId) return { items: [], error: 'not configured' }
  try {
    const url = `https://graph.instagram.com/${userId}/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&access_token=${token}&limit=8`
    const res: any = await $fetch(url)
    const items = (res?.data || []).map((m: any) => ({
      id: m.id,
      caption: m.caption,
      type: m.media_type,
      mediaUrl: m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url,
      permalink: m.permalink,
      timestamp: m.timestamp,
    }))
    return { items }
  } catch (e: any) {
    return { items: [], error: e?.message || 'fetch failed' }
  }
}, { maxAge: 3600, name: 'social-instagram' })
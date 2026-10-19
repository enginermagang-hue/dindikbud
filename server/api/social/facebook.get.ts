export default defineCachedEventHandler(async () => {
  const config = useRuntimeConfig()
  const token = config.facebookAccessToken as string
  const pageId = config.facebookPageId as string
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
    return { items }
  } catch (e: any) {
    return { items: [], error: e?.message || 'fetch failed' }
  }
}, { maxAge: 3600, name: 'social-facebook' })
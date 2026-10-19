export default defineCachedEventHandler(async () => {
  const config = useRuntimeConfig()
  const key = config.youtubeApiKey as string
  const channelId = config.youtubeChannelId as string
  if (!key || !channelId) return { items: [], error: 'not configured' }
  try {
    // get uploads playlist id
    const ch: any = await $fetch(`https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${channelId}&key=${key}`)
    const uploadsId = ch?.items?.[0]?.contentDetails?.relatedPlaylists?.uploads
    if (!uploadsId) return { items: [] }
    const pl: any = await $fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${uploadsId}&maxResults=8&key=${key}`)
    const items = (pl?.items || []).map((it: any) => ({
      id: it.snippet.resourceId.videoId,
      title: it.snippet.title,
      thumbnail: it.snippet.thumbnails?.medium?.url || it.snippet.thumbnails?.default?.url,
      publishedAt: it.snippet.publishedAt,
      url: `https://www.youtube.com/watch?v=${it.snippet.resourceId.videoId}`,
    }))
    return { items }
  } catch (e: any) {
    return { items: [], error: e?.message || 'fetch failed' }
  }
}, { maxAge: 3600, name: 'social-youtube' })
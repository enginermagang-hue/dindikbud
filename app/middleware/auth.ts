export default defineNuxtRouteMiddleware(async (to) => {
  const { data } = await useFetch('/api/auth/me')
  const user = (data.value as any)?.user
  if (!user) {
    return navigateTo('/admin/login')
  }
  if (to.path.startsWith('/admin') && !['superadmin', 'admin', 'editor', 'penulis'].includes(user.role)) {
    return navigateTo('/')
  }
  if (user.role === 'penulis' && to.path.startsWith('/admin')) {
    const allowed = to.path === '/admin' || to.path.startsWith('/admin/berita') || to.path.startsWith('/admin/galeri')
    if (!allowed) return navigateTo('/admin/berita')
  }
})
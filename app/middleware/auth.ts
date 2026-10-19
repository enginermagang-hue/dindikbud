export default defineNuxtRouteMiddleware(async (to) => {
  const { data } = await useFetch('/api/auth/me')
  const user = (data.value as any)?.user
  if (!user) {
    return navigateTo('/admin/login')
  }
  if (to.path.startsWith('/admin') && !['superadmin', 'admin', 'editor'].includes(user.role)) {
    return navigateTo('/')
  }
})
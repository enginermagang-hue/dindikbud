import 'preline'

export default defineNuxtPlugin(() => {
  // Re-init Preline components after route changes
  const router = useRouter()
  router.afterEach(() => {
    setTimeout(() => {
      // @ts-ignore
      if (window.HSStaticMethods) {
        // @ts-ignore
        window.HSStaticMethods.autoInit()
      }
    }, 100)
  })
})
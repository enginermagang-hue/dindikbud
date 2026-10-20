import '../utils/preline-globals'
import 'preline'

export default defineNuxtPlugin(() => {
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
import '../utils/preline-globals'
import 'preline'

export default defineNuxtPlugin(() => {
  const router = useRouter()

  const safeInit = () => {
    // @ts-ignore
    window.HSStaticMethods?.autoInit?.()
  }

  // Init awal harus SETELAH hydration selesai. Jika autoInit() (yang membuat
  // Dropzone menambahkan class `.dz-clickable` ke elemen trigger) berjalan
  // saat Vue masih membandingkan DOM SSR dengan hasil render client, muncul
  // warning "Hydration class mismatch".
  onNuxtReady(() => {
    safeInit()
    router.afterEach(() => setTimeout(safeInit, 100))
  })
})

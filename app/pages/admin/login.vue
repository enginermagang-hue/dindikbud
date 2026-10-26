<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-gray-200 dark:from-gray-900 dark:to-slate-900 px-4 py-8">
    <div class="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 rounded-3xl shadow-2xl overflow-hidden bg-white dark:bg-gray-800">
      <!-- Panel Kiri: Gambar -->
      <div class="relative hidden lg:flex items-center justify-center bg-gradient-to-b from-emerald-700 to-teal-900 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=1200&auto=format&fit=crop"
          alt="Dindikbud NTT"
          class="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay"
        />
        <div class="relative z-10 text-center px-8">
          <h2 class="text-4xl font-extrabold text-white mb-4 drop-shadow-lg">Dindikbud NTT</h2>
          <p class="text-emerald-100 text-lg">Dinas Pendidikan dan Kebudayaan<br>Provinsi Nusa Tenggara Timur</p>
          <div class="mt-8 inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-5 py-2 text-white text-sm font-medium">
            <span class="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
            Portal Admin Resmi
          </div>
        </div>
      </div>

      <!-- Panel Kanan: Form Login -->
      <div class="flex flex-col justify-center p-10 lg:p-16 bg-white dark:bg-gray-800">
        <div class="mb-8">
          <h1 class="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">Masuk</h1>
          <p class="text-gray-500 dark:text-gray-400">Akses panel admin untuk mengelola layanan.</p>
        </div>

        <form @submit.prevent="onLogin" class="space-y-5">
          <!-- Email -->
          <div class="relative">
            <label for="email" class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Email</label>
            <div class="relative">
              <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
              </span>
              <input
                id="email"
                v-model="email"
                type="email"
                required
                placeholder="nama@contoh.com"
                class="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition shadow-sm"
              />
            </div>
          </div>

          <!-- Password -->
          <div class="relative">
            <div class="flex items-center justify-between mb-1.5">
              <label for="password" class="block text-sm font-semibold text-gray-700 dark:text-gray-300">Password</label>
              <a href="#" @click.prevent="showResetHint = true" class="text-xs font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 hover:underline">Lupa password?</a>
            </div>
            <div class="relative">
              <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m7 10 5 5 5-5"/></svg>
              </span>
              <input
                id="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                required
                placeholder="Masukkan password"
                class="w-full pl-10 pr-11 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition shadow-sm"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 focus:outline-none"
                :aria-label="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
              >
                <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 12 3-3 3 3 3-3 3 3 3-3 3 3"/></svg>
              </button>
            </div>
          </div>

          <!-- Hint Reset -->
          <div v-if="showResetHint" class="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 text-sm text-amber-800 dark:text-amber-200">
            <p class="font-medium mb-1">Lupa password?</p>
            <p>Hubungi administrator di <span class="font-semibold">admin@disdikbud.ntt.go.id</span> atau telepon <span class="font-semibold">(0380) 123456</span>.</p>
          </div>

          <!-- Cookie / Remember -->
          <div class="flex items-center gap-2.5">
            <input
              id="remember"
              v-model="remember"
              type="checkbox"
              class="w-4.5 h-4.5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 dark:border-gray-600 dark:bg-gray-900"
            />
            <label for="remember" class="text-sm text-gray-600 dark:text-gray-300 select-none">Ingat saya di perangkat ini</label>
          </div>

          <!-- Error -->
          <p v-if="error" class="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg px-4 py-2.5 font-medium">{{ error }}</p>

          <!-- Submit -->
          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-semibold py-3.5 rounded-xl hover:from-emerald-700 hover:to-teal-800 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-lg shadow-emerald-200 dark:shadow-none hover:shadow-xl hover:-translate-y-0.5"
          >
            <span class="flex items-center justify-center gap-2">
              <svg v-if="loading" class="animate-spin" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.679-8.726"/></svg>
              {{ loading ? 'Sedang masuk...' : 'Masuk' }}
            </span>
          </button>
        </form>

        <!-- Saran tambahan -->
        <div class="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
          <p class="text-xs text-gray-400 dark:text-gray-500 text-center">
            Belum punya akses? <a href="#" @click.prevent="showResetHint = true" class="text-emerald-600 hover:underline font-medium">Hubungi admin</a>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)
const showPassword = ref(false)
const remember = ref(false)
const showResetHint = ref(false)

async function onLogin() {
  error.value = ''
  loading.value = true
  try {
    const res = await $fetch('/api/auth/login', {
      method: 'POST',
      body: { email: email.value, password: password.value, remember: remember.value }
    })
    await navigateTo('/admin')
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Login gagal. Periksa email dan password.'
  } finally {
    loading.value = false
  }
}
</script>

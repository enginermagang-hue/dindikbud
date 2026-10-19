<template>
  <div class="min-h-screen flex bg-gray-100 dark:bg-gray-900">
    <aside class="w-64 bg-white border-r border-gray-200 dark:bg-gray-800 dark:border-gray-700 hidden md:block">
      <div class="p-6 font-bold text-primary-600">Admin CMS</div>
      <nav class="px-4 space-y-1">
        <NuxtLink to="/admin" class="block px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">Dashboard</NuxtLink>
        <NuxtLink to="/admin/berita" class="block px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">Berita</NuxtLink>
        <NuxtLink to="/admin/pengumuman" class="block px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">Pengumuman</NuxtLink>
        <NuxtLink to="/admin/layanan" class="block px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">Layanan</NuxtLink>
        <NuxtLink to="/admin/galeri" class="block px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">Galeri</NuxtLink>
        <NuxtLink to="/admin/agenda" class="block px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">Agenda</NuxtLink>
        <NuxtLink to="/admin/unduhan" class="block px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">Unduhan</NuxtLink>
        <NuxtLink to="/admin/faq" class="block px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">FAQ</NuxtLink>
        <NuxtLink to="/admin/pengaduan" class="block px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">Pengaduan</NuxtLink>
        <NuxtLink to="/admin/profil" class="block px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">Profil</NuxtLink>
        <button @click="logout" class="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-red-600">Logout</button>
      </nav>
    </aside>
    <main class="flex-1 p-6">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await navigateTo('/admin/login')
}
</script>
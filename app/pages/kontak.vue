<template>
  <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <h1 class="text-3xl font-bold mb-6">{{ $t('nav.contact') }}</h1>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div>
        <h2 class="font-semibold mb-3">Alamat</h2>
        <p class="text-gray-600 dark:text-gray-400">Jl. Contoh No. 1, Kota, Provinsi</p>
        <p class="text-gray-600 dark:text-gray-400 mt-2">Telepon: (021) 1234567</p>
        <p class="text-gray-600 dark:text-gray-400">Email: info@dinaspendidikan.go.id</p>
        <div class="mt-6 h-64 bg-gray-200 rounded-xl dark:bg-gray-700 flex items-center justify-center text-gray-500">
          Google Maps embed
        </div>
      </div>
      <form class="space-y-4">
        <div>
          <label class="block text-sm font-medium mb-1">Nama</label>
          <input type="text" class="w-full px-4 py-2 border border-gray-300 rounded-lg dark:bg-gray-800 dark:border-gray-600" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Email</label>
          <input type="email" class="w-full px-4 py-2 border border-gray-300 rounded-lg dark:bg-gray-800 dark:border-gray-600" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Pesan</label>
          <textarea rows="4" class="w-full px-4 py-2 border border-gray-300 rounded-lg dark:bg-gray-800 dark:border-gray-600"></textarea>
        </div>
        <button type="submit" class="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700">Kirim</button>
      </form>
    </div>
  </div>
</template>
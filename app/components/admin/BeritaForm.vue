<template>
  <div>
    <div class="max-w-[1440px] mx-auto flex flex-col xl:flex-row gap-6">
      <!-- ============ LEFT COLUMN ============ -->
      <div class="flex-1 xl:w-[70%] min-w-0 space-y-5">
        <!-- Title -->
        <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6 lg:p-8">
          <textarea
            v-model="form.titleId"
            required
            rows="2"
            placeholder="Masukkan judul berita... Contoh: Disdikbud NTT Gelar Festival Flobamorata 2026"
            class="w-full resize-none bg-transparent text-[28px] lg:text-[32px] font-bold leading-tight tracking-tight placeholder:text-slate-300 outline-none border-b border-slate-200 focus:border-blue-500 transition-colors"
          ></textarea>
          <div class="mt-3 flex flex-wrap items-center gap-2 text-[12px] text-slate-500">
            <span>Permalink:</span>
            <span class="text-slate-700">disdikbud.nttprov.go.id/berita/</span>
            <span class="text-blue-600">{{ slugPreview }}</span>
            <button type="button" class="text-blue-600 hover:underline">Edit</button>
            <button type="button" class="text-slate-400 hover:text-slate-600">Salin</button>
            <span class="ml-auto">{{ form.titleId.length }}/150</span>
          </div>
          <p class="mt-2 text-[11.5px] text-slate-400">🔗 URL akan otomatis dibuat. Pastikan pendek, deskriptif, dan tanpa karakter khusus.</p>
        </div>

        <!-- Kategori Utama + Tag Cepat -->
        <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-semibold text-[14px] flex items-center gap-2">
              <svg class="w-4 h-4 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2.5a2 2 0 0 1-.8-.4l-.9-1.2A2 2 0 0 0 15 3h-2a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2Z" />
                <path d="M20 21a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2h-2.9a2 2 0 0 0-.88-.55l-.42-.85a2 2 0 0 0-.92-.6H13a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2Z" />
                <path d="M3 5a2 2 0 0 0 2 2h3" />
                <path d="M3 3v13a2 2 0 0 0 2 2h3" />
              </svg>
              Kategori Utama
            </h3>
            <span class="text-[11px] text-slate-400">Pilih 1 yang paling relevan</span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              v-for="k in kategoris"
              :key="k.id"
              type="button"
              class="text-left p-4 rounded-xl border-2 transition-all flex items-start gap-3"
              :class="primaryCategoryId === k.id
                ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-100'
                : 'border-slate-200 hover:border-slate-300 bg-white'"
              @click="primaryCategoryId = k.id"
            >
              <div class="text-xl leading-none mt-0.5">{{ categoryIcon(k) }}</div>
              <div class="flex-1 min-w-0">
                <div class="font-semibold text-[13px] text-slate-800">{{ k.nameId }}</div>
                <div class="text-[11px] text-slate-500 mt-1">{{ categoryDesc(k) }}</div>
              </div>
              <div
                class="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5"
                :class="primaryCategoryId === k.id ? 'border-blue-600 bg-blue-600' : 'border-slate-300'"
              >
                <svg v-if="primaryCategoryId === k.id" class="w-3 h-3 text-white" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
            </button>
          </div>
          <p v-if="kategoris.length > 4" class="mt-3 text-[11.5px] text-slate-400">
            Pilih kategori lain ({{ kategoris.slice(4).map(k => k.nameId).join(', ') }})
          </p>

          <!-- Tag Cepat -->
          <div class="mt-6 pt-5 border-t border-slate-100">
            <h4 class="font-semibold text-[13px] mb-3 flex items-center gap-2">
              <span class="text-slate-400">#</span> Tag Cepat
            </h4>
            <div class="flex flex-wrap gap-1.5 mb-2">
              <span v-for="t in tags" :key="t" class="inline-flex items-center gap-1 text-[11.5px] font-medium px-2 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                #{{ t }}
                <button type="button" class="text-blue-400 hover:text-blue-700" @click="removeTag(t)">&times;</button>
              </span>
            </div>
            <input
              v-model="tagInput"
              type="text"
              placeholder="Tambah tag, pisahkan dengan Enter... contoh: BOS, Sumba, Tenun Ikat"
              class="w-full px-3 py-2 rounded-lg border border-slate-200 text-[13px] outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
              @keydown.enter.prevent="addTag"
              @keydown.,.prevent="addTag"
            />
          </div>
        </div>

        <!-- Gambar Utama / Thumbnail -->
        <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 class="font-semibold text-[14px] mb-4 flex items-center gap-2">
            <svg class="w-4 h-4 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
            Gambar Utama / Thumbnail
          </h3>
          <div class="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center">
            <div v-if="coverPreview" class="mb-3">
              <img :src="coverPreview" alt="cover" class="w-full h-48 object-cover rounded-lg" />
            </div>
            <p class="text-[12.5px] text-slate-500 mb-1">Seret gambar ke sini atau klik untuk upload</p>
            <p class="text-[11.5px] text-slate-400 mb-3">Rekomendasi: 1200×630px, JPG/PNG max 2MB, rasio 16:9</p>
            <input type="file" accept="image/*" @change="onCoverChange" class="block w-full text-[12px]" />
          </div>
          <label class="mt-4 flex items-center gap-2 text-[12.5px] text-slate-600">
            <input type="checkbox" v-model="form.coverIsSlider" class="rounded" />
            Jadikan gambar utama tampil di slider homepage
          </label>
        </div>

        <!-- Editor -->
        <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div class="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h3 class="text-[14px] font-semibold text-slate-700">Konten Berita</h3>
            <span class="text-[12px] text-slate-500">{{ wordCount }} kata · {{ readTime }} menit baca</span>
          </div>
          <div class="p-5 min-h-[320px] ck-editor-host">
            <ClientOnly>
              <Ckeditor v-if="ClassicEditor && editorConfig" v-model="form.contentId" :editor="ClassicEditor" :config="editorConfig" @ready="onEditorReady" />
              <template #fallback>
                <textarea v-model="form.contentId" rows="12" class="w-full px-3 py-2 rounded-lg border border-slate-200 text-[13px]" placeholder="Memuat editor..."></textarea>
              </template>
            </ClientOnly>
          </div>
          <div class="px-4 py-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
            <span class="text-[12px] text-slate-500">Tambah Blok:</span>
            <div class="flex items-center gap-2">
              <button type="button" @click="insertBlock('<p></p>')" class="px-2 py-1 rounded-md border border-slate-200 bg-white text-[11.5px] hover:bg-slate-100">Paragraf</button>
              <button type="button" @click="insertBlock('<h2></h2>')" class="px-2 py-1 rounded-md border border-slate-200 bg-white text-[11.5px] hover:bg-slate-100">Heading</button>
              <button type="button" @click="insertImageBlock()" class="px-2 py-1 rounded-md border border-slate-200 bg-white text-[11.5px] hover:bg-slate-100">Gambar</button>
              <button type="button" @click="insertBlock('<blockquote><p></p></blockquote>')" class="px-2 py-1 rounded-md border border-slate-200 bg-white text-[11.5px] hover:bg-slate-100">Kutipan</button>
              <button type="button" @click="insertBlock('<ul><li></li></ul>')" class="px-2 py-1 rounded-md border border-slate-200 bg-white text-[11.5px] hover:bg-slate-100">Daftar</button>
            </div>
          </div>
        </div>

        <!-- Ringkasan -->
        <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-semibold text-[14px]">Ringkasan / Excerpt</h3>
            <span class="text-[12px] text-slate-500">{{ form.excerptId.length }}/160</span>
          </div>
          <textarea
            v-model="form.excerptId"
            rows="3"
            maxlength="160"
            placeholder="Ringkasan singkat (akan tampil di daftar berita dan share sosmed)"
            class="w-full px-3 py-2 rounded-lg border border-slate-200 text-[13px] outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50 resize-none"
          ></textarea>
          <p class="mt-2 text-[11.5px] text-slate-400">Ideal 120–160 karakter. Tampilkan manfaat utama berita untuk pembaca.</p>
        </div>

        <!-- Galeri (Opsional) -->
        <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <button type="button" class="w-full p-5 flex items-center justify-between" @click="galeriOpen = !galeriOpen">
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                <svg class="w-4 h-4 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                  <circle cx="9" cy="9" r="2" />
                  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                </svg>
              </div>
              <div class="text-left">
                <div class="font-semibold text-[14px]">Galeri Foto Kegiatan (Opsional)</div>
                <div class="text-[12px] text-slate-500">{{ galeriFiles.length }} foto ditambahkan</div>
              </div>
            </div>
            <svg class="w-[18px] h-[18px] text-slate-400 transition-transform" :class="galeriOpen ? 'rotate-180' : ''" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          <div v-if="galeriOpen" class="px-5 pb-5">
            <input type="file" accept="image/*" multiple @change="onGalleryChange" class="block w-full text-[12px]" />
            <div v-if="galeriFiles.length" class="mt-3 grid grid-cols-3 gap-2">
              <img v-for="(g, i) in galeriFiles" :key="i" :src="g" class="w-full h-20 object-cover rounded-lg" />
            </div>
          </div>
        </div>

        <!-- Action bar -->
        <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2 text-[12px] text-slate-500">
            <div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            {{ autosaveText }}
          </div>
          <div class="flex items-center gap-2">
            <button v-if="canDelete" type="button" @click="emit('delete')" class="h-9 px-4 rounded-lg text-red-600 hover:bg-red-50 text-[13px] font-medium">Hapus Draft</button>
            <button type="button" @click="submitWith('draft')" :disabled="loading" class="h-9 px-4 rounded-lg border border-slate-200 text-[13px] font-medium hover:bg-slate-50 disabled:opacity-50">Simpan Draft</button>
            <button type="button" @click="openPreview" class="h-9 px-4 rounded-lg border border-slate-200 text-[13px] font-medium hover:bg-slate-50 inline-flex items-center gap-1.5">
              <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              Pratinjau
            </button>
            <button type="button" @click="submitWith('published')" :disabled="loading" class="h-9 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[13px] font-semibold inline-flex items-center gap-1.5 disabled:opacity-50">
              <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
                <path d="m21.854 2.147-10.94 10.939" />
              </svg>
              Terbitkan
            </button>
          </div>
        </div>

        <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
      </div>

      <!-- ============ RIGHT COLUMN ============ -->
      <div class="xl:w-[360px] shrink-0">
        <div class="sticky top-[80px] space-y-4">
          <!-- Publikasi -->
          <div class="bg-white rounded-xl border border-blue-200 shadow-sm overflow-hidden">
            <div class="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center gap-2">
              <div class="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center">
                <svg class="w-[14px] h-[14px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                  <path d="M2 12h20" />
                </svg>
              </div>
              <span class="font-semibold text-[13px]">Publikasi</span>
              <span class="ml-auto text-[11px] bg-white/20 px-2 py-0.5 rounded-full">Wajib isi</span>
            </div>
            <div class="p-4 space-y-4">
              <div>
                <label class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Status</label>
                <select v-model="form.status" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-[13px] outline-none focus:border-blue-400">
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <div>
                <label class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Visibilitas</label>
                <select v-model="form.visibility" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-[13px] outline-none focus:border-blue-400">
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                  <option value="password">Password Protected</option>
                </select>
              </div>
              <div>
                <label class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Jadwal Terbit</label>
                <div class="mt-1 h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between text-[13px]">
                  <span class="text-slate-600">{{ scheduleLabel }}</span>
                  <input v-model="form.scheduledAt" type="datetime-local" class="text-blue-600 text-[12px] font-medium bg-transparent outline-none" />
                </div>
              </div>
              <div>
                <label class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Penulis</label>
                <div class="mt-1 flex items-center gap-2 h-10 px-3 rounded-lg border border-slate-200 bg-white">
                  <div class="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">{{ authorInitials }}</div>
                  <span class="flex-1 text-[13px] truncate">{{ authorName }}</span>
                </div>
              </div>
              <div class="space-y-2 pt-2 border-t border-slate-100">
                <label class="flex items-center gap-2 text-[13px] cursor-pointer">
                  <input type="checkbox" v-model="form.allowComments" class="rounded" />
                  Izinkan komentar
                </label>
                <label class="flex items-center gap-2 text-[13px] cursor-pointer">
                  <input type="checkbox" v-model="form.isHeadline" class="rounded" />
                  Tampilkan di headline / berita utama
                </label>
              </div>
              <button type="button" @click="submitWith('published')" :disabled="loading" class="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[14px] shadow-sm shadow-blue-200 inline-flex items-center justify-center gap-2 disabled:opacity-50">
                <svg v-if="loading" class="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"></path>
                </svg>
                Terbitkan Sekarang
              </button>
            </div>
          </div>

          <!-- Kategori Detail -->
          <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <h3 class="font-semibold text-[13px] mb-3 flex items-center gap-2">
              <svg class="w-[14px] h-[14px] text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2.5a2 2 0 0 1-.8-.4l-.9-1.2A2 2 0 0 0 15 3h-2a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2Z" />
                <path d="M20 21a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2h-2.9a2 2 0 0 0-.88-.55l-.42-.85a2 2 0 0 0-.92-.6H13a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2Z" />
                <path d="M3 5a2 2 0 0 0 2 2h3" />
                <path d="M3 3v13a2 2 0 0 0 2 2h3" />
              </svg>
              Kategori Detail
            </h3>
            <div class="space-y-2">
              <label v-for="(k, i) in kategoris" :key="k.id" class="flex items-center justify-between gap-2 p-2 rounded-lg hover:bg-slate-50 cursor-pointer group">
                <div class="flex items-center gap-2.5">
                  <input type="checkbox" :value="k.id" v-model="selectedCategories" class="rounded text-blue-600" />
                  <span class="w-2 h-2 rounded-full" :class="dotColor(i)"></span>
                  <span class="text-[13px] group-hover:text-slate-900">{{ k.nameId }}</span>
                </div>
                <span class="text-[11px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-full">{{ categoryCount(k) }}</span>
              </label>
            </div>
            <NuxtLink to="/admin/kategori" class="mt-3 inline-flex items-center gap-1 text-[12.5px] text-blue-600 hover:underline">
              <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 12h14M12 5v14" />
              </svg>
              Tambah Kategori Baru
            </NuxtLink>
          </div>

          <!-- SEO & Preview -->
          <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div class="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 class="font-semibold text-[13px] flex items-center gap-2">
                <svg class="w-[14px] h-[14px] text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                  <path d="M2 12h20" />
                </svg>
                SEO &amp; Preview
              </h3>
              <span class="text-[11px] px-2 py-1 rounded-full font-semibold" :class="seoScore >= 70 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'">
                {{ seoScore }}/100 {{ seoScore >= 70 ? 'Bagus' : 'Cukup' }}
              </span>
            </div>
            <div class="p-4 space-y-4">
              <div class="rounded-xl border border-slate-200 p-3 bg-[#f8fafc]">
                <div class="text-[12px] text-[#1a0dab] font-medium line-clamp-1">{{ form.seoTitle || form.titleId || 'Judul berita akan tampil di sini' }}</div>
                <div class="text-[11px] text-[#006621] mt-0.5 truncate">https://disdikbud.nttprov.go.id/berita/{{ slugPreview }}</div>
                <div class="text-[11px] text-slate-600 mt-1 line-clamp-2">{{ form.seoDescription || form.excerptId || 'Deskripsi meta akan tampil di sini.' }}</div>
              </div>
              <div>
                <div class="flex items-center justify-between">
                  <label class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">SEO Title</label>
                  <span class="text-[11px] text-slate-400">{{ form.seoTitle.length }}/60</span>
                </div>
                <input v-model="form.seoTitle" maxlength="60" placeholder="Auto dari judul" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 text-[13px] outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50" />
              </div>
              <div>
                <div class="flex items-center justify-between">
                  <label class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Meta Description</label>
                  <span class="text-[11px] text-slate-400">{{ form.seoDescription.length }}/160</span>
                </div>
                <textarea v-model="form.seoDescription" maxlength="160" rows="3" placeholder="Auto dari excerpt" class="mt-1 w-full p-3 rounded-lg border border-slate-200 text-[13px] outline-none resize-none focus:border-blue-400"></textarea>
              </div>
              <div>
                <label class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Focus Keyword</label>
                <input v-model="form.focusKeyword" placeholder="contoh: festival flobamorata" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 text-[13px] outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50" />
              </div>
            </div>
          </div>

          <!-- Pengaturan Lanjutan -->
          <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-4">
            <h3 class="font-semibold text-[13px] flex items-center gap-2">
              <svg class="w-[14px] h-[14px] text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              Pengaturan Lanjutan
            </h3>
            <div>
              <label class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Template</label>
              <select v-model="form.template" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 text-[13px] outline-none focus:border-blue-400">
                <option value="default">Default</option>
                <option value="full-width">Full Width</option>
                <option value="no-sidebar">Tanpa Sidebar</option>
              </select>
            </div>
            <div>
              <label class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Lampiran Dokumen (PDF Edaran)</label>
              <label class="mt-1 h-11 rounded-lg border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 flex items-center justify-center gap-2 text-[12px] text-slate-600 cursor-pointer">
                <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                Upload PDF (max 5MB)
                <input type="file" accept="application/pdf" class="hidden" @change="onAttachmentChange" />
              </label>
              <p v-if="form.attachmentId" class="mt-1 text-[11.5px] text-emerald-700">Lampiran terunggah (ID: {{ form.attachmentId }})</p>
            </div>
            <div>
              <label class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Sumber Berita</label>
              <input v-model="form.source" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 text-[13px] outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50" />
            </div>
            <label class="flex items-start gap-2 text-[13px] cursor-pointer">
              <input type="checkbox" v-model="form.isBreaking" class="rounded mt-0.5" />
              <span>
                Breaking News / Penting
                <span class="block text-[11.5px] text-slate-400">Tampilkan badge merah di website publik dan push notif</span>
              </span>
            </label>
          </div>

          <!-- Tips -->
          <div class="bg-[#111827] text-slate-300 rounded-xl p-4 space-y-3">
            <h3 class="font-semibold text-[13px] text-white flex items-center gap-2">
              <svg class="w-[14px] h-[14px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 18h6" />
                <path d="M10 22h4" />
                <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
              </svg>
              Tips Menulis Berita Pemerintah
            </h3>
            <ul class="space-y-1.5 text-[12.5px]">
              <li class="flex gap-2"><span class="text-emerald-400">✓</span> Gunakan judul aktif &amp; jelas — hindari jargon birokrasi</li>
              <li class="flex gap-2"><span class="text-emerald-400">✓</span> Lead 1 paragraf harus menjawab 5W+1H</li>
              <li class="flex gap-2"><span class="text-emerald-400">✓</span> Sertakan data &amp; kutipan pejabat terkait</li>
              <li class="flex gap-2"><span class="text-emerald-400">✓</span> Gambar harus berizin &amp; beresolusi tinggi</li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- Preview modal -->
    <div v-if="previewOpen" class="fixed inset-0 z-[95] flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/60" @click="previewOpen = false"></div>
      <div class="relative w-full max-w-3xl max-h-[85vh] overflow-y-auto bg-white rounded-2xl shadow-2xl">
        <div class="sticky top-0 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
          <h3 class="font-semibold text-[15px]">Pratinjau Berita</h3>
          <button type="button" class="text-slate-400 hover:text-slate-700" @click="previewOpen = false" aria-label="Close">
            <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>
        <div class="p-6">
          <img v-if="coverPreview" :src="coverPreview" alt="cover" class="w-full h-56 object-cover rounded-xl mb-5" />
          <h1 class="text-[26px] font-bold leading-tight tracking-tight">{{ form.titleId || 'Judul berita belum diisi' }}</h1>
          <p v-if="form.excerptId" class="mt-3 text-[14.5px] text-slate-600 leading-relaxed">{{ form.excerptId }}</p>
          <div class="mt-4 text-[12.5px] text-slate-400 border-b border-slate-100 pb-4">
            {{ authorName }} · {{ todayLabel }}
            <span v-if="tags.length" class="ml-2">· <span v-for="t in tags" :key="t" class="mr-1">#{{ t }}</span></span>
          </div>
          <div class="mt-5 prose-preview" v-html="form.contentId || '<p class=\'text-slate-400\'>Konten belum diisi.</p>'"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Ckeditor } from '@ckeditor/ckeditor5-vue'
// CSS gabungan CKEditor 5 (dari paket resmi `ckeditor5`)
import 'ckeditor5/ckeditor5.css'

const props = withDefaults(defineProps<{
  initial?: any
  loading?: boolean
  error?: string
  publishLabel?: string
  canDelete?: boolean
}>(), {
  initial: () => ({}),
  loading: false,
  error: '',
  publishLabel: 'Terbitkan Sekarang',
  canDelete: false,
})

const emit = defineEmits<{
  (e: 'submit', payload: any): void
  (e: 'delete'): void
}>()

const ClassicEditor = ref<any>(null)
// Plain (non-reactive) holder agar instance CKEditor tidak di-proxy oleh Vue
let editorInstance: any = null
// Konfigurasi editor (plugin & toolbar standar CKEditor 5 Classic build)
const editorConfig = ref<any>(null)

class CustomUploadAdapter {
  loader: any
  constructor(loader: any) { this.loader = loader }
  async upload() {
    const file = await this.loader.file
    const fd = new FormData()
    fd.append('file', file)
    const res: any = await $fetch('/api/upload', { method: 'POST', body: fd })
    return { default: res.imageLink || res.thumbnail || res.viewLink }
  }
  abort() {}
}

function onEditorReady(editor: any) {
  editorInstance = editor
  try {
    if (editor?.plugins?.get) {
      editor.plugins.get('FileRepository').createUploadAdapter = (loader: any) => new CustomUploadAdapter(loader)
    }
  } catch (e) {
    // ignore
  }
}

// Muat CKEditor 5 Classic + plugin standar hanya di browser (hindari SSR)
onMounted(async () => {
  const [classic, essentials, paragraph, heading, basicStyles, link, list, blockQuote,
    image, table, indent, alignment, codeBlock, removeFormat, specialChars, undo, font,
    mediaEmbed, horizontalLine, findReplace, highlight, showBlocks, sourceEditing,
    wordCount, htmlSupport, autoformat] = await Promise.all([
      import('@ckeditor/ckeditor5-editor-classic'),
      import('@ckeditor/ckeditor5-essentials'),
      import('@ckeditor/ckeditor5-paragraph'),
      import('@ckeditor/ckeditor5-heading'),
      import('@ckeditor/ckeditor5-basic-styles'),
      import('@ckeditor/ckeditor5-link'),
      import('@ckeditor/ckeditor5-list'),
      import('@ckeditor/ckeditor5-block-quote'),
      import('@ckeditor/ckeditor5-image'),
      import('@ckeditor/ckeditor5-table'),
      import('@ckeditor/ckeditor5-indent'),
      import('@ckeditor/ckeditor5-alignment'),
      import('@ckeditor/ckeditor5-code-block'),
      import('@ckeditor/ckeditor5-remove-format'),
      import('@ckeditor/ckeditor5-special-characters'),
      import('@ckeditor/ckeditor5-undo'),
      import('@ckeditor/ckeditor5-font'),
      import('@ckeditor/ckeditor5-media-embed'),
      import('@ckeditor/ckeditor5-horizontal-line'),
      import('@ckeditor/ckeditor5-find-and-replace'),
      import('@ckeditor/ckeditor5-highlight'),
      import('@ckeditor/ckeditor5-show-blocks'),
      import('@ckeditor/ckeditor5-source-editing'),
      import('@ckeditor/ckeditor5-word-count'),
      import('@ckeditor/ckeditor5-html-support'),
      import('@ckeditor/ckeditor5-autoformat'),
    ])

  ClassicEditor.value = (classic as any).ClassicEditor
  editorConfig.value = {
    licenseKey: 'GPL',
    // Plugin & toolbar standar CKEditor 5 (Classic build)
    plugins: [
      (essentials as any).Essentials, (paragraph as any).Paragraph, (heading as any).Heading,
      (basicStyles as any).Bold, (basicStyles as any).Italic, (basicStyles as any).Underline,
      (basicStyles as any).Strikethrough, (basicStyles as any).Code,
      (link as any).Link, (list as any).List, (blockQuote as any).BlockQuote,
      (image as any).Image, (image as any).ImageCaption, (image as any).ImageUpload,
      (table as any).Table, (table as any).TableToolbar, (indent as any).Indent,
      (alignment as any).Alignment, (codeBlock as any).CodeBlock, (removeFormat as any).RemoveFormat,
      (specialChars as any).SpecialCharacters, (undo as any).Undo,
      (font as any).Font, (font as any).FontFamily, (font as any).FontSize,
      (mediaEmbed as any).MediaEmbed, (horizontalLine as any).HorizontalLine,
      (findReplace as any).FindAndReplace, (highlight as any).Highlight,
      (autoformat as any).Autoformat, (wordCount as any).WordCount,
      (htmlSupport as any).GeneralHtmlSupport, (sourceEditing as any).SourceEditing,
      (showBlocks as any).ShowBlocks,
    ],
    toolbar: {
      items: [
        'undo', 'redo', '|',
        'heading', '|',
        'bold', 'italic', 'underline', 'strikethrough', 'code', '|',
        'link', 'uploadImage', 'insertTable', 'blockQuote', 'mediaEmbed', 'horizontalLine', '|',
        'bulletedList', 'numberedList', 'outdent', 'indent', '|',
        'alignment', '|',
        'removeFormat', 'codeBlock', 'sourceEditing', '|',
        'findAndReplace', 'specialCharacters', '|',
        'fontFamily', 'fontSize', '|',
        'showBlocks', 'wordCount',
      ],
    },
    fontSize: { options: [ 10, 12, 'default', 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 40 ], supportAllValues: true },
    fontFamily: { supportAllValues: true },
    extraPlugins: [function (editor: any) {
      try {
        editor.plugins.get('FileRepository').createUploadAdapter = (loader: any) => new CustomUploadAdapter(loader)
      } catch (e) {
        // ignore
      }
    }],
  }
})

const { data: kategoriData } = await useFetch('/api/kategori')
const { data: meData } = await useFetch('/api/auth/me')
const { data: beritaData } = await useFetch<any[]>('/api/berita?status=all&limit=500')
const kategoris = computed(() => (kategoriData.value as any[]) || [])
const authorName = computed(() => (meData.value as any)?.user?.name || 'Admin')
const authorInitials = computed(() => (authorName.value || 'A').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase())

const form = reactive({
  titleId: '', titleEn: '', excerptId: '', contentId: '', categoryId: null as number | null,
  status: 'draft', coverImageId: null as string | null, coverIsSlider: false,
  visibility: 'public', allowComments: true, isHeadline: false, source: 'Humas Disdikbud NTT',
  isBreaking: false, scheduledAt: '', template: 'default', attachmentId: null as string | null,
  seoTitle: '', seoDescription: '', focusKeyword: '',
})
const selectedCategories = ref<number[]>([])
const primaryCategoryId = ref<number | null>(null)
const tags = ref<string[]>([])
const tagInput = ref('')
const coverPreview = ref('')
const galeriFiles = ref<string[]>([])
const galeriOpen = ref(false)
const previewOpen = ref(false)
const lastSaved = ref<Date | null>(null)

const slugPreview = computed(() => (form.titleId || 'judul-berita-anda').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
const wordCount = computed(() => (form.contentId.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length))
const readTime = computed(() => Math.max(1, Math.ceil(wordCount.value / 200)))

const todayLabel = computed(() => new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }))
const scheduleLabel = computed(() => {
  if (!form.scheduledAt) return 'Terbit: Segera'
  const d = new Date(form.scheduledAt)
  if (isNaN(d.getTime())) return 'Terbit: Segera'
  return 'Terbit: ' + d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
})
const autosaveText = computed(() => {
  if (!lastSaved.value) return 'Draft tersimpan otomatis'
  return `Draft disimpan otomatis pukul ${lastSaved.value.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`
})

const seoScore = computed(() => {
  let score = 0
  const title = (form.seoTitle || form.titleId).trim()
  if (title && title.length <= 60) score += 25
  if (form.coverImageId) score += 25
  if (primaryCategoryId.value) score += 25
  if (form.excerptId.trim()) score += 25
  return score
})

const CATEGORY_ICONS: Record<string, string> = {
  pendidikan: '🎓', kebudayaan: '🎭', pengumuman: '📢', kegiatan: '🏛️',
  informasi: 'ℹ️', prevail: '📰', opini: '✍️', prestasi: '🏆', beasiswa: '🎓',
}
const CATEGORY_DESCS: Record<string, string> = {
  pendidikan: 'Kebijakan & program sekolah',
  kebudayaan: 'Seni, adat, warisan NTT',
  pengumuman: 'Edaran resmi & info penting',
  kegiatan: 'Liputan & agenda internal',
  informasi: 'Layanan informasi PPID',
  prev: 'Rilis resmi untuk media',
  opini: 'Tulisan kepala dinas & guru',
  prestasi: 'Prestasi siswa & gurunya',
  beasiswa: 'Program bantuan pendidikan',
}
function categoryIcon(k: any) {
  const key = String(k?.slug || k?.nameId || '').toLowerCase()
  for (const [k2, v] of Object.entries(CATEGORY_ICONS)) if (key.includes(k2)) return v
  return '📁'
}
function categoryDesc(k: any) {
  const key = String(k?.slug || k?.nameId || '').toLowerCase()
  for (const [k2, v] of Object.entries(CATEGORY_DESCS)) if (key.includes(k2)) return v
  return k?.nameEn || 'Kategori berita'
}
const DOT_COLORS = ['bg-blue-500', 'bg-orange-500', 'bg-red-500', 'bg-violet-500', 'bg-green-500', 'bg-gray-500', 'bg-yellow-500', 'bg-cyan-500']
function dotColor(i: number) {
  return DOT_COLORS[i % DOT_COLORS.length]
}
function categoryCount(k: any) {
  const list = (beritaData.value as any[]) || []
  return list.filter(b => b.categoryId === k.id).length
}

// hydrate from initial data (edit mode)
watch(() => props.initial, (init: any) => {
  if (!init || !init.id) return
  form.titleId = init.titleId || ''
  form.titleEn = init.titleEn || ''
  form.excerptId = init.excerptId || ''
  form.contentId = init.contentId || ''
  form.status = init.status || 'draft'
  form.coverImageId = init.coverImageId || null
  form.visibility = init.visibility || 'public'
  form.allowComments = init.allowComments === undefined ? true : !!init.allowComments
  form.isHeadline = !!init.isHeadline
  form.source = init.source || 'Humas Disdikbud NTT'
  form.isBreaking = !!init.breakingNews
  form.template = init.template || 'default'
  form.attachmentId = init.attachmentId || null
  form.seoTitle = init.seoTitle || ''
  form.seoDescription = init.seoDescription || ''
  form.focusKeyword = init.focusKeyword || ''
  form.scheduledAt = init.scheduledAt ? toLocalInput(init.scheduledAt) : ''
  primaryCategoryId.value = init.categoryId ?? null
  tags.value = init.tags ? String(init.tags).split(',').map((t: string) => t.trim()).filter(Boolean) : []
  selectedCategories.value = Array.isArray(init.categoryIds) ? init.categoryIds : []
  if (init.coverImageId) coverPreview.value = `https://lh3.googleusercontent.com/d/${init.coverImageId}`
  lastSaved.value = new Date()
}, { immediate: true })

function toLocalInput(value: string) {
  const d = new Date(value)
  if (isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function addTag() {
  const raw = tagInput.value.trim().replace(/,$/, '').trim()
  if (!raw) return
  for (const t of raw.split(/[,\s]+/)) {
    const v = t.replace(/^#/, '').trim()
    if (v && !tags.value.includes(v)) tags.value.push(v)
  }
  tagInput.value = ''
}
function removeTag(t: string) {
  tags.value = tags.value.filter(x => x !== t)
}

function cmd(name: string, args?: any) {
  if (!editorInstance?.chain) return
  const chain = editorInstance.chain().focus() as any
  if (args) chain[name](args).run()
  else chain[name]().run()
}
function setLink() {
  if (!editorInstance?.chain) return
  const url = window.prompt('URL link:')
  if (url) editorInstance.chain().focus().setLink({ href: url }).run()
}
function addImage() {
  if (!editorInstance?.chain) return
  const url = window.prompt('URL gambar:')
  if (url) editorInstance.chain().focus().setImage({ src: url }).run()
}
function insertBlock(html: string) {
  if (!editorInstance?.chain) return
  editorInstance.chain().focus().insertContent(html).run()
}
function insertImageBlock() {
  if (!editorInstance?.chain) return
  const url = window.prompt('URL gambar:')
  if (!url) return
  editorInstance.chain().focus().setImage({ src: url }).run()
}

async function onCoverChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const fd = new FormData()
  fd.append('file', file)
  try {
    const res: any = await $fetch('/api/upload', { method: 'POST', body: fd })
    form.coverImageId = res.id
    coverPreview.value = res.imageLink || res.thumbnail
  } catch (err: any) {
    // ignore
  }
}

async function onGalleryChange(e: Event) {
  const files = Array.from((e.target as HTMLInputElement).files || [])
  for (const file of files) {
    const fd = new FormData()
    fd.append('file', file)
    try {
      const res: any = await $fetch('/api/upload', { method: 'POST', body: fd })
      galeriFiles.value.push(res.imageLink || res.thumbnail)
    } catch (err: any) {
      // ignore
    }
  }
}

async function onAttachmentChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const fd = new FormData()
  fd.append('file', file)
  try {
    const res: any = await $fetch('/api/upload', { method: 'POST', body: fd })
    form.attachmentId = res.id
  } catch (err: any) {
    // ignore
  }
}

function buildPayload() {
  form.categoryId = primaryCategoryId.value
  return {
    ...form,
    tags: tags.value.join(','),
    categoryIds: selectedCategories.value,
    scheduledAt: form.scheduledAt ? new Date(form.scheduledAt).toISOString() : null,
  }
}

function submitWith(status: string) {
  form.status = status
  lastSaved.value = new Date()
  emit('submit', buildPayload())
}

function openPreview() {
  previewOpen.value = true
}

defineExpose({ submitWith, openPreview })
</script>

<style scoped>
/* Frame editor: border kiri/kanan/bawah + pembatas toolbar */
.ck-editor-host :deep(.ck.ck-editor) {
  border: 1px solid #e2e8f0 !important;
  border-radius: 10px !important;
  box-shadow: none !important;
  overflow: hidden;
  background: transparent;
}
.ck-editor-host :deep(.ck.ck-sticky-panel__content) {
  border: 0 !important;
  border-bottom: 1px solid #e2e8f0 !important;
  border-radius: 0 !important;
  background: #f8fafc;
}
.ck-editor-host :deep(.ck.ck-toolbar) {
  border-radius: 0 !important;
  background: #f8fafc;
}
.ck-editor-host :deep(.ck.ck-editor__main) {
  padding: 10px;
}
.ck-editor-host :deep(.ck.ck-editor__editable) {
  border: 0 !important;
  box-shadow: none !important;
  min-height: 280px;
  padding: 0;
  background: transparent;
}
.ck-editor-host :deep(.ck.ck-editor__editable_inline) {
  border: 0 !important;
  box-shadow: none !important;
}
.ck-editor-host :deep(.ck-content) {
  color: #1e293b;
  font-size: 14.5px;
  line-height: 1.75;
}
.ck-editor-host :deep(.ck-content h2) { font-size: 1.35rem; font-weight: 700; margin: 1.25rem 0 0.5rem; }
.ck-editor-host :deep(.ck-content h3) { font-size: 1.15rem; font-weight: 600; margin: 1rem 0 0.5rem; }
.ck-editor-host :deep(.ck-content p) { margin: 0.75rem 0; }
.ck-editor-host :deep(.ck-content img) { max-width: 100%; height: auto; border-radius: 0.75rem; }
.ck-editor-host :deep(.ck-content ul), .ck-editor-host :deep(.ck-content ol) { padding-left: 1.5rem; margin: 0.75rem 0; }
.ck-editor-host :deep(.ck-content blockquote) { border-left: 3px solid #e2e8f0; padding-left: 1rem; color: #64748b; margin: 0.75rem 0; }
.prose-preview :deep(h2) { font-size: 1.35rem; font-weight: 700; margin: 1.25rem 0 0.5rem; }
.prose-preview :deep(h3) { font-size: 1.15rem; font-weight: 600; margin: 1rem 0 0.5rem; }
.prose-preview :deep(p) { margin: 0.75rem 0; line-height: 1.75; }
.prose-preview :deep(img) { max-width: 100%; height: auto; border-radius: 0.75rem; }
.prose-preview :deep(ul), .prose-preview :deep(ol) { padding-left: 1.5rem; margin: 0.75rem 0; }
.prose-preview :deep(blockquote) { border-left: 3px solid #e2e8f0; padding-left: 1rem; color: #64748b; margin: 0.75rem 0; }
</style>

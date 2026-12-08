<template>
  <div>
    <div class="mx-auto flex flex-col xl:flex-row gap-6">
      <!-- ============ LEFT COLUMN ============ -->
      <div class="flex-1 xl:w-[70%] min-w-0 space-y-5">
        <!-- Title -->
        <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6 lg:p-8">
          <textarea
            v-model="form.title"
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
            <span class="ml-auto">{{ form.title.length }}/150</span>
          </div>
          <p class="mt-2 text-[11.5px] text-slate-400">?? URL akan otomatis dibuat. Pastikan pendek, deskriptif, dan tanpa karakter khusus.</p>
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
                <div class="font-semibold text-[13px] text-slate-800">{{ k.name }}</div>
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
            Pilih kategori lain ({{ kategoris.slice(4).map(k => k.name).join(', ') }})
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

        <!-- Editor -->
        <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div class="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h3 class="text-[14px] font-semibold text-slate-700">Konten Berita</h3>
            <span class="text-[12px] text-slate-500">{{ wordCount }} kata · {{ readTime }} menit baca</span>
          </div>
          <div class="p-5 min-h-[320px] ck-editor-host">
            <ClientOnly>
              <Ckeditor v-if="ClassicEditor && editorConfig" v-model="form.content" :editor="ClassicEditor" :config="editorConfig" @ready="onEditorReady" />
              <template #fallback>
                <textarea v-model="form.content" rows="12" class="w-full px-3 py-2 rounded-lg border border-slate-200 text-[13px]" placeholder="Memuat editor..."></textarea>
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
            <div class="flex items-center gap-2">
              <h3 class="font-semibold text-[14px]">Ringkasan / Excerpt</h3>
              <span v-if="excerptAuto" class="text-[9.5px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-600 border border-emerald-200">diisi otomatis</span>
            </div>
            <div class="flex items-center gap-3">
              <span class="text-[12px] text-slate-500">{{ form.excerpt.length }}/160</span>
              <button
                type="button"
                @click="regenerateExcerpt"
                :disabled="!form.content.trim()"
                class="px-2.5 py-1 rounded-md border border-slate-200 bg-white text-[11.5px] text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
              >
                <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                Ambil otomatis
              </button>
            </div>
          </div>
          <textarea
            v-model="form.excerpt"
            @input="excerptAuto = false"
            rows="3"
            maxlength="160"
            placeholder="Ringkasan singkat (akan tampil di daftar berita dan share sosmed)"
            class="w-full px-3 py-2 rounded-lg border border-slate-200 text-[13px] outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50 resize-none"
          ></textarea>
          <p class="mt-2 text-[11.5px] text-slate-400">Ideal 120&ndash;160 karakter. Tampilkan manfaat utama berita untuk pembaca. Bila kosong, diambil otomatis dari paragraf awal berita.</p>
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
                <div class="text-[12px] text-slate-500">{{ galleryCount }} foto ditambahkan</div>
              </div>
            </div>
            <svg class="w-[18px] h-[18px] text-slate-400 transition-transform" :class="galeriOpen ? 'rotate-180' : ''" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          <div v-show="galeriOpen" class="px-5 pb-5">
            <!-- foto yang sudah tersimpan (mode edit) -->
            <div v-if="persistedGallery.length" class="mb-4">
              <p class="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">Foto tersimpan</p>
              <div class="grid grid-cols-3 sm:grid-cols-4 gap-2">
                <div v-for="g in persistedGallery.filter(g => !removedGalleryIds.has(g.id ?? -1))" :key="g.id || g.fileId" class="relative group">
                  <img :src="`/api/media/${g.fileId}`" :alt="g.name" class="w-full h-24 object-cover rounded-lg border border-slate-200" />
                  <button type="button" class="absolute top-1 right-1 w-6 h-6 rounded-md bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition" @click="removePersistedGallery(g)" aria-label="Hapus foto">
                    <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- uploader Preline -->
            <div id="gallery-upload" data-hs-file-upload='{ "url": "/api/upload", "paramName": "file", "acceptedFiles": "image/*", "maxFiles": 12, "maxFilesize": 5, "singleton": false, "autoHideTrigger": false }'>
              <div data-hs-file-upload-preview class="hidden">
                <div class="relative p-2 bg-slate-50 border border-slate-200 rounded-xl">
                  <img class="mb-2 w-full h-24 object-cover rounded-lg" src="data:," alt="" data-dz-thumbnail />
                  <div class="mb-1 flex justify-between items-center gap-x-2">
                    <span class="text-xs text-slate-500 truncate"><span data-hs-file-upload-file-name></span></span>
                    <button type="button" class="shrink-0 text-slate-400 hover:text-red-500 focus:outline-hidden" data-hs-file-upload-remove>
                      <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path><line x1="10" x2="10" y1="11" y2="17"></line><line x1="14" x2="14" y1="11" y2="17"></line></svg>
                    </button>
                  </div>
                  <div class="flex w-full h-1.5 bg-slate-200 rounded-full overflow-hidden" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" data-hs-file-upload-progress-bar>
                    <div class="flex flex-col justify-center rounded-full overflow-hidden bg-blue-600 text-xs text-white text-center whitespace-nowrap transition-all duration-500 hs-file-upload-complete:bg-emerald-500" style="width: 0" data-hs-file-upload-progress-bar-pane></div>
                  </div>
                </div>
              </div>
              <div class="cursor-pointer p-8 flex justify-center bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl" data-hs-file-upload-trigger data-allow-mismatch="class">
                <div class="text-center">
                  <svg class="shrink-0 w-9 h-9 text-slate-400 mx-auto" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path></svg>
                  <div class="mt-2 text-sm text-slate-600">
                    <span class="font-medium text-blue-600">Seret foto ke sini</span> atau klik untuk pilih
                  </div>
                  <p class="mt-1 text-xs text-slate-400">JPG/PNG max 5MB, maksimal 12 foto</p>
                </div>
              </div>
              <div class="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2 empty:gap-0" data-hs-file-upload-previews></div>
              <p v-if="galleryError" class="mt-2 text-xs text-red-500">{{ galleryError }}</p>
              <p v-if="galleryFiles.length" class="mt-2 text-[11.5px] text-emerald-700">{{ galleryFiles.length }} foto baru akan disimpan</p>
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
            <button type="button" @click="submitWith('draft')" :disabled="loading || uploading" class="h-9 px-4 rounded-lg border border-slate-200 text-[13px] font-medium hover:bg-slate-50 disabled:opacity-50">Simpan Draft</button>
            <button type="button" @click="openPreview" class="h-9 px-4 rounded-lg border border-slate-200 text-[13px] font-medium hover:bg-slate-50 inline-flex items-center gap-1.5">
              <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              Pratinjau
            </button>
            <button v-if="!isPenulis" type="button" @click="submitWith('published')" :disabled="loading || uploading" class="h-9 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[13px] font-semibold inline-flex items-center gap-1.5 disabled:opacity-50">
              <svg v-if="loading" class="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"></path>
              </svg>
              {{ publishLabel }}
            </button>
            <button v-else type="button" @click="submitWith('pending')" :disabled="loading || uploading" class="h-9 px-5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[13px] font-semibold inline-flex items-center gap-1.5 disabled:opacity-50">
              Ajukan Review
            </button>
            <span v-if="uploading" class="text-[12px] text-blue-600 flex items-center gap-1.5">
              <svg class="w-3 h-3 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"></path>
              </svg>
              Mengunggah gambar...
            </span>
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
                <select v-model="form.status" :disabled="isPenulis" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-[13px] outline-none focus:border-blue-400 disabled:bg-slate-50">
                  <option value="draft">Draft</option>
                  <option v-if="!isPenulis" value="published">Published</option>
                  <option value="pending">Menunggu review</option>
                </select>
                <p v-if="isPenulis" class="mt-1 text-[11px] text-slate-500">Bidang: {{ authorBidang || '-' }} — berita Anda diterbitkan oleh admin/editor.</p>
              </div>
              <div>
                <label class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Visibilitas</label>
                <select v-model="form.visibility" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-[13px] outline-none focus:border-blue-400">
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                  <option value="password">Password Protected</option>
                </select>
                <div v-if="form.visibility === 'password'" class="mt-2">
                  <input
                    v-model="form.password"
                    type="text"
                    autocomplete="new-password"
                    :placeholder="hasPassword ? 'Kosongkan bila tidak diubah' : 'Password untuk membuka berita'"
                    class="w-full h-10 px-3 rounded-lg border border-slate-200 text-[13px] outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                  />
                  <p class="mt-1 text-[11px] text-slate-500">
                    <span v-if="hasPassword" class="text-emerald-600 font-medium">Password sudah diset.</span>
                    Pengunjung harus memasukkan password ini untuk membaca berita.
                  </p>
                </div>
                <p v-else-if="form.visibility === 'private'" class="mt-1 text-[11px] text-slate-500">
                  Berita disembunyikan dari daftar publik dan hanya bisa dibaca pengelola.
                </p>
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
                <label v-if="!isPenulis" class="flex items-center gap-2 text-[13px] cursor-pointer">
                  <input type="checkbox" v-model="form.isHeadline" class="rounded" />
                  Tampilkan di headline / berita utama
                </label>
              </div>
              <button v-if="!isPenulis" type="button" @click="submitWith('published')" :disabled="loading || uploading" class="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[14px] shadow-sm shadow-blue-200 inline-flex items-center justify-center gap-2 disabled:opacity-50">
                <svg v-if="loading" class="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"></path>
                </svg>
                {{ publishLabel }}
              </button>
              <button v-else type="button" @click="submitWith('pending')" :disabled="loading || uploading" class="w-full h-11 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold text-[14px] inline-flex items-center justify-center gap-2 disabled:opacity-50">
                Ajukan Review
              </button>
            </div>
          </div>


          <!-- Gambar Utama / Thumbnail -->
          <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <h3 class="font-semibold text-[13px] mb-3 flex items-center gap-2">
              <svg class="w-[14px] h-[14px] text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                <circle cx="9" cy="9" r="2" />
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
              </svg>
              Gambar Utama / Thumbnail
            </h3>
            <div v-if="coverPreview" class="mb-3 relative">
              <img :src="coverPreview" alt="cover" class="w-full h-40 object-cover rounded-lg border border-slate-200" @error="onCoverImgError" />
              <button type="button" class="absolute top-2 right-2 px-2 py-1 rounded-md bg-red-500 text-white text-[11px] font-medium hover:bg-red-600" @click="removeCover">Hapus</button>
            </div>
            <div id="cover-upload" data-hs-file-upload='{ "url": "/api/upload", "paramName": "file", "acceptedFiles": "image/*", "maxFiles": 1, "maxFilesize": 2, "singleton": true }' class="mt-2">
              <div data-hs-file-upload-preview class="hidden">
                <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <div class="mb-1 flex justify-between items-center">
                    <div class="flex items-center gap-x-3">
                      <span class="size-10 flex justify-center items-center bg-white border border-slate-200 text-slate-500 rounded-lg">
                        <img class="rounded-lg hidden" src="data:," alt="" data-dz-thumbnail />
                      </span>
                      <div>
                        <p class="text-sm font-medium text-slate-800">
                          <span class="truncate inline-block max-w-75 align-bottom" data-hs-file-upload-file-name></span>.<span data-hs-file-upload-file-ext></span>
                        </p>
                        <p class="text-xs text-slate-500" data-hs-file-upload-file-size data-hs-file-upload-file-success></p>
                      </div>
                    </div>
                    <button type="button" class="text-slate-400 hover:text-red-500 focus:outline-hidden" data-hs-file-upload-remove>
                      <svg class="shrink-0 size-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path><line x1="10" x2="10" y1="11" y2="17"></line><line x1="14" x2="14" y1="11" y2="17"></line></svg>
                    </button>
                  </div>
                  <div class="flex items-center gap-x-3 whitespace-nowrap">
                    <div class="flex w-full h-2 bg-slate-200 rounded-full overflow-hidden" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" data-hs-file-upload-progress-bar>
                      <div class="flex flex-col justify-center rounded-full overflow-hidden bg-blue-600 text-xs text-white text-center whitespace-nowrap transition-all duration-500 hs-file-upload-complete:bg-emerald-500" style="width: 0" data-hs-file-upload-progress-bar-pane></div>
                    </div>
                    <div class="w-10 text-end">
                      <span class="text-sm text-slate-700"><span data-hs-file-upload-progress-bar-value>0</span>%</span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="cursor-pointer p-6 flex justify-center bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl" data-hs-file-upload-trigger data-allow-mismatch="class">
                <div class="text-center">
                  <svg class="shrink-0 w-10 h-10 text-slate-400 mx-auto" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" x2="12" y1="3" y2="15"></line></svg>
                  <div class="mt-2 text-sm text-slate-600">
                    <span class="font-medium text-blue-600">Klik atau seret gambar</span>
                  </div>
                  <p class="mt-1 text-xs text-slate-400">atau tempel (Ctrl+V) gambar di sini</p>
                </div>
              </div>
              <div class="mt-3 space-y-2 empty:mt-0" data-hs-file-upload-previews></div>
              <p v-if="coverError" class="mt-2 text-xs text-red-500">{{ coverError }}</p>
            </div>
            <label class="mt-3 flex items-center gap-2 text-[12px] text-slate-600">
              <input type="checkbox" v-model="form.coverIsSlider" class="rounded" />
              Tampilkan di slider homepage
            </label>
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
                  <span class="text-[13px] group-hover:text-slate-900">{{ k.name }}</span>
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
                <div class="text-[12px] text-[#1a0dab] font-medium line-clamp-1">{{ form.seoTitle || form.title || 'Judul berita akan tampil di sini' }}</div>
                <div class="text-[11px] text-[#006621] mt-0.5 truncate">https://disdikbud.nttprov.go.id/berita/{{ slugPreview }}</div>
                <div class="text-[11px] text-slate-600 mt-1 line-clamp-2">{{ form.seoDescription || form.excerpt || 'Deskripsi meta akan tampil di sini.' }}</div>
              </div>
              <div>
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <label class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">SEO Title</label>
                    <span v-if="seoTitleAuto" class="text-[9px] font-semibold uppercase tracking-wide px-1 py-0.5 rounded bg-emerald-50 text-emerald-600 border border-emerald-200">auto</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <button
                      type="button"
                      @click="regenerateSeoTitle"
                      :disabled="!form.title.trim()"
                      class="text-[10.5px] text-slate-500 hover:text-slate-800 underline underline-offset-2 disabled:opacity-40 disabled:no-underline"
                    >Ambil dari judul</button>
                    <span class="text-[11px] text-slate-400">{{ form.seoTitle.length }}/60</span>
                  </div>
                </div>
                <input v-model="form.seoTitle" @input="seoTitleAuto = false" maxlength="60" placeholder="Auto dari judul" class="mt-1 w-full h-10 px-3 rounded-lg border border-slate-200 text-[13px] outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50" />
              </div>
              <div>
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <label class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Meta Description</label>
                    <span v-if="seoDescriptionAuto" class="text-[9px] font-semibold uppercase tracking-wide px-1 py-0.5 rounded bg-emerald-50 text-emerald-600 border border-emerald-200">auto</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <button
                      type="button"
                      @click="regenerateSeoDescription"
                      :disabled="!form.excerpt.trim()"
                      class="text-[10.5px] text-slate-500 hover:text-slate-800 underline underline-offset-2 disabled:opacity-40 disabled:no-underline"
                    >Ambil dari ringkasan</button>
                    <span class="text-[11px] text-slate-400">{{ form.seoDescription.length }}/160</span>
                  </div>
                </div>
                <textarea v-model="form.seoDescription" @input="seoDescriptionAuto = false" maxlength="160" rows="3" placeholder="Auto dari excerpt" class="mt-1 w-full p-3 rounded-lg border border-slate-200 text-[13px] outline-none resize-none focus:border-blue-400"></textarea>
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
              <label class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Lampiran Dokumen (PDF Edaran) &mdash; maks. 5 file, 5MB/file</label>
              <!-- lampiran yang sudah tersimpan (mode edit) -->
              <div v-if="persistedAttachments.length" class="mt-2 space-y-2">
                <div v-for="a in persistedAttachments.filter(a => !removedAttachmentIds.has(a.id ?? -1))" :key="a.id || a.fileId" class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-[12.5px]">
                  <a :href="`/api/media/${a.fileId}?download=1`" target="_blank" class="truncate text-emerald-700 hover:underline">{{ a.name }}</a>
                  <button type="button" class="text-emerald-600 hover:text-red-500 shrink-0" @click="removeAttachmentPersisted(a)">Hapus</button>
                </div>
              </div>
              <!-- uploader baru (Preline) -->
              <div id="attachment-upload" data-hs-file-upload='{ "url": "/api/upload", "paramName": "file", "acceptedFiles": "application/pdf", "maxFiles": 5, "maxFilesize": 5, "singleton": false, "autoHideTrigger": false }' class="mt-2">
                <div data-hs-file-upload-preview class="hidden">
                  <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <div class="mb-1 flex justify-between items-center">
                      <div class="flex items-center gap-x-3">
                        <span class="size-10 flex justify-center items-center bg-white border border-slate-200 text-slate-500 rounded-lg">
                          <svg class="shrink-0 size-5" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" x2="8" y1="13" y2="13"></line><line x1="16" x2="8" y1="17" y2="17"></line><line x1="10" x2="8" y1="9" y2="9"></line></svg>
                        </span>
                        <div>
                          <p class="text-sm font-medium text-slate-800">
                            <span class="truncate inline-block max-w-75 align-bottom" data-hs-file-upload-file-name></span>.<span data-hs-file-upload-file-ext></span>
                          </p>
                          <p class="text-xs text-slate-500" data-hs-file-upload-file-size data-hs-file-upload-file-success></p>
                        </div>
                      </div>
                      <button type="button" class="text-slate-400 hover:text-red-500 focus:outline-hidden" data-hs-file-upload-remove>
                        <svg class="shrink-0 size-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path><line x1="10" x2="10" y1="11" y2="17"></line><line x1="14" x2="14" y1="11" y2="17"></line></svg>
                      </button>
                    </div>
                    <div class="flex items-center gap-x-3 whitespace-nowrap">
                      <div class="flex w-full h-2 bg-slate-200 rounded-full overflow-hidden" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" data-hs-file-upload-progress-bar>
                        <div class="flex flex-col justify-center rounded-full overflow-hidden bg-blue-600 text-xs text-white text-center whitespace-nowrap transition-all duration-500 hs-file-upload-complete:bg-emerald-500" style="width: 0" data-hs-file-upload-progress-bar-pane></div>
                      </div>
                      <div class="w-10 text-end">
                        <span class="text-sm text-slate-700"><span data-hs-file-upload-progress-bar-value>0</span>%</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="cursor-pointer h-11 flex justify-center items-center bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg text-[12px] text-slate-600" data-hs-file-upload-trigger data-allow-mismatch="class">
                  Upload PDF (max 5MB)
                </div>
                <div class="mt-2 space-y-2 empty:mt-0" data-hs-file-upload-previews></div>
                <p v-if="attachmentError" class="mt-2 text-xs text-red-500">{{ attachmentError }}</p>
                <p v-if="attachments.length" class="mt-2 text-[11.5px] text-emerald-700">{{ attachments.length }} lampiran baru akan disimpan</p>
              </div>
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
              <li class="flex gap-2"><span class="text-emerald-400">?</span> Gunakan judul aktif &amp; jelas — hindari jargon birokrasi</li>
              <li class="flex gap-2"><span class="text-emerald-400">?</span> Lead 1 paragraf harus menjawab 5W+1H</li>
              <li class="flex gap-2"><span class="text-emerald-400">?</span> Sertakan data &amp; kutipan pejabat terkait</li>
              <li class="flex gap-2"><span class="text-emerald-400">?</span> Gambar harus berizin &amp; beresolusi tinggi</li>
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
          <h1 class="text-[26px] font-bold leading-tight tracking-tight">{{ form.title || 'Judul berita belum diisi' }}</h1>
          <p v-if="form.excerpt" class="mt-3 text-[14.5px] text-slate-600 leading-relaxed">{{ form.excerpt }}</p>
          <div class="mt-4 text-[12.5px] text-slate-400 border-b border-slate-100 pb-4">
            {{ authorName }} · {{ todayLabel }}
            <span v-if="tags.length" class="ml-2">
              <svg class="inline-block w-3.5 h-3.5 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10a2 2 0 0 1 2 2v12.17l7.59-7.59a1 1 0 0 1 0 1.42z" /></svg>
              <span v-for="t in tags" :key="t" class="mr-1">#{{ t }}</span></span>
          </div>
          <div class="mt-5 prose-preview" v-html="form.content || '<p class=\'text-slate-400\'>Konten belum diisi.</p>'"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Ckeditor } from '@ckeditor/ckeditor5-vue'
// CSS gabungan CKEditor 5 (dari paket resmi `ckeditor5`)
import 'ckeditor5/ckeditor5.css'
import { excerptFromHtml, seoTitleFromTitle, seoDescriptionFromExcerpt } from '#shared/utils/excerpt'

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

// Melacak apakah ada upload gambar CKEditor yang sedang berlangsung
const uploading = ref(false)
let uploadCounter = 0

function startUpload() {
  uploadCounter++
  uploading.value = true
}

function finishUpload() {
  uploadCounter--
  if (uploadCounter <= 0) {
    uploadCounter = 0
    uploading.value = false
  }
}

class CustomUploadAdapter {
  loader: any
  constructor(loader: any) { this.loader = loader }
  async upload() {
    startUpload()
    const file = await this.loader.file
    const fd = new FormData()
    fd.append('file', file)
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: fd,
        credentials: 'include',
      })
      if (!res.ok) throw new Error(`Upload gagal (${res.status})`)
      const data = await res.json()
      return { default: data.imageLink || data.thumbnail || data.driveImageLink }
    } catch (e: any) {
      console.error('[CustomUploadAdapter] Upload error:', e)
      return { error: e?.message || 'Upload gagal' }
    } finally {
      finishUpload()
    }
  }
  abort() { finishUpload() }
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
  // Satu barrel import (`ckeditor5` v49) agar Vite hanya mengoptimasi satu
  // dep graph. Impor per-paket memicu re-optimize di tengah sesi -> 504
  // "Outdated Optimize Dep" saat halaman editor dibuka.
  const ck = await import('ckeditor5')

  ClassicEditor.value = ck.ClassicEditor
  editorConfig.value = {
    licenseKey: 'GPL',
    // Plugin & toolbar standar CKEditor 5 (Classic build)
    plugins: [
      ck.Essentials, ck.Paragraph, ck.Heading,
      ck.Bold, ck.Italic, ck.Underline, ck.Strikethrough, ck.Code,
      ck.Link, ck.List, ck.BlockQuote,
      ck.Image, ck.ImageCaption, ck.ImageUpload,
      ck.Table, ck.TableToolbar, ck.Indent,
      ck.Alignment, ck.CodeBlock, ck.RemoveFormat,
      ck.SpecialCharacters, ck.Undo,
      ck.Font, ck.FontFamily, ck.FontSize,
      ck.MediaEmbed, ck.HorizontalLine,
      ck.FindAndReplace, ck.Highlight,
      ck.Autoformat, ck.WordCount,
      ck.GeneralHtmlSupport, ck.SourceEditing,
      ck.ShowBlocks,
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
        'showBlocks',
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

// Tanpa top-level await: useFetch tetap ikut SSR via Suspense, tapi setup
// tetap sinkron agar template ref menangkap public instance yang sudah
// ter-expose (defineExpose) - mencegah race ref pada async setup.
const { data: kategoriData } = useFetch('/api/kategori')
const { data: meData } = useFetch('/api/auth/me')
const { data: beritaData } = useFetch<any[]>('/api/berita?status=all&limit=500')
const kategoris = computed(() => (kategoriData.value as any[]) || [])
const authorName = computed(() => (meData.value as any)?.user?.name || 'Admin')
const isPenulis = computed(() => (meData.value as any)?.user?.role === 'penulis')
const authorBidang = computed(() => (meData.value as any)?.user?.bidang || '')
const authorInitials = computed(() => (authorName.value || 'A').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase())

const form = reactive({
  title: '', excerpt: '', content: '', categoryId: null as number | null,
  status: 'draft', coverImageId: null as string | null, coverIsSlider: false,
  visibility: 'public', password: '', allowComments: true, isHeadline: false, source: 'Humas Disdikbud NTT',
  isBreaking: false, scheduledAt: '', template: 'default',
  seoTitle: '', seoDescription: '', focusKeyword: '',
})
const selectedCategories = ref<number[]>([])
const primaryCategoryId = ref<number | null>(null)
const tags = ref<string[]>([])
const tagInput = ref('')
const coverPreview = ref('')
const coverError = ref('')
const attachments = ref<{ fileId: string; name: string; size?: number; mimeType?: string }[]>([])
const persistedAttachments = ref<{ id?: number; fileId: string; name: string; size?: number; mimeType?: string }[]>([])
const removedAttachmentIds = ref<Set<number>>(new Set())
const attachmentError = ref('')
const galleryFiles = ref<{ fileId: string; name: string; size?: number }[]>([])
const persistedGallery = ref<{ id?: number; fileId: string; name: string; size?: number }[]>([])
const removedGalleryIds = ref<Set<number>>(new Set())
const galleryError = ref('')
const galeriOpen = ref(false)
const previewOpen = ref(false)
const hasPassword = ref(false)
const lastSaved = ref<Date | null>(null)
const excerptAuto = ref(false)
const seoTitleAuto = ref(false)
const seoDescriptionAuto = ref(false)

const slugPreview = computed(() => (form.title || 'judul-berita-anda').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
const galleryCount = computed(() => persistedGallery.value.filter((g) => !removedGalleryIds.value.has(g.id ?? -1)).length + galleryFiles.value.length)
const wordCount = computed(() => (form.content.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length))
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
  const title = (form.seoTitle || form.title).trim()
  if (title && title.length <= 60) score += 25
  if (form.coverImageId) score += 25
  if (primaryCategoryId.value) score += 25
  if (form.excerpt.trim()) score += 25
  return score
})

const publishLabel = computed(() => {
  if (props.initial?.id && props.initial?.status === 'published') {
    return 'Update'
  }
  return 'Terbitkan Sekarang'
})

const CATEGORY_ICONS: Record<string, string> = {
  pendidikan: '??', kebudayaan: '??', pengumuman: '??', kegiatan: '???',
  informasi: '??', prevail: '??', opini: '??', prestasi: '??', beasiswa: '??',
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
  const key = String(k?.slug || k?.name || '').toLowerCase()
  for (const [k2, v] of Object.entries(CATEGORY_ICONS)) if (key.includes(k2)) return v
  return '??'
}
function categoryDesc(k: any) {
  const key = String(k?.slug || k?.name || '').toLowerCase()
  for (const [k2, v] of Object.entries(CATEGORY_DESCS)) if (key.includes(k2)) return v
  return k?.name || 'Kategori berita'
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
  form.title = init.title || ''
    form.excerpt = init.excerpt || ''
  form.content = init.content || ''
  form.status = init.status || 'draft'
  form.coverImageId = init.coverImageId || null
  form.visibility = init.visibility || 'public'
  form.password = ''
  hasPassword.value = !!init.hasPassword
  form.allowComments = init.allowComments === undefined ? true : !!init.allowComments
  form.isHeadline = !!init.isHeadline
  form.source = init.source || 'Humas Disdikbud NTT'
  form.isBreaking = !!init.breakingNews
  form.template = init.template || 'default'
  form.seoTitle = init.seoTitle || ''
  form.seoDescription = init.seoDescription || ''
  form.focusKeyword = init.focusKeyword || ''
  form.scheduledAt = init.scheduledAt ? toLocalInput(init.scheduledAt) : ''
  primaryCategoryId.value = init.categoryId ?? null
  tags.value = init.tags ? String(init.tags).split(',').map((t: string) => t.trim()).filter(Boolean) : []
  selectedCategories.value = Array.isArray(init.categoryIds) ? init.categoryIds : []
  if (init.coverImageId) coverPreview.value = `/api/media/${init.coverImageId}`
  persistedAttachments.value = Array.isArray(init.attachments) ? init.attachments.map((a: any) => ({
    id: a.id,
    fileId: a.fileId,
    name: a.name || a.fileId,
    size: a.size,
    mimeType: a.mimeType,
  })) : []
  persistedGallery.value = Array.isArray(init.gallery) ? init.gallery.map((g: any) => ({
    id: g.id,
    fileId: g.fileId,
    name: g.name || g.fileId,
    size: g.size,
  })) : []
  removedAttachmentIds.value = new Set()
  removedGalleryIds.value = new Set()
  lastSaved.value = new Date()
}, { immediate: true })

function toLocalInput(value: string) {
  const d = new Date(value)
  if (isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// --- Ringkasan & SEO otomatis dari isi berita ---
// Hanya mengisi field yang masih kosong; edit manual tidak pernah ditimpa.
let autoFillTimer: ReturnType<typeof setTimeout> | null = null

function runAutoFill() {
  // Isi hanya bila masih kosong ATAU masih hasil auto (badge aktif);
  // edit manual melepas badge sehingga tidak pernah ditimpa lagi.
  if (form.content && (!form.excerpt.trim() || excerptAuto.value)) {
    const ex = excerptFromHtml(form.content)
    if (ex && ex !== form.excerpt) {
      form.excerpt = ex
      excerptAuto.value = true
    }
  }
  if (form.title && (!form.seoTitle.trim() || seoTitleAuto.value)) {
    const t = seoTitleFromTitle(form.title)
    if (t && t !== form.seoTitle) {
      form.seoTitle = t
      seoTitleAuto.value = true
    }
  }
  if (form.excerpt.trim() && (!form.seoDescription.trim() || seoDescriptionAuto.value)) {
    const d = seoDescriptionFromExcerpt(form.excerpt)
    if (d && d !== form.seoDescription) {
      form.seoDescription = d
      seoDescriptionAuto.value = true
    }
  }
}

function scheduleAutoFill() {
  if (autoFillTimer) clearTimeout(autoFillTimer)
  autoFillTimer = setTimeout(runAutoFill, 1200)
}

watch(() => form.content, scheduleAutoFill)
watch(() => form.title, scheduleAutoFill)
watch(() => form.excerpt, scheduleAutoFill)

function regenerateExcerpt() {
  const ex = excerptFromHtml(form.content)
  if (!ex) return
  form.excerpt = ex
  excerptAuto.value = true
  if (!form.seoDescription.trim()) {
    const d = seoDescriptionFromExcerpt(ex)
    if (d) {
      form.seoDescription = d
      seoDescriptionAuto.value = true
    }
  }
}

function regenerateSeoTitle() {
  const t = seoTitleFromTitle(form.title)
  if (!t) return
  form.seoTitle = t
  seoTitleAuto.value = true
}

function regenerateSeoDescription() {
  const d = seoDescriptionFromExcerpt(form.excerpt)
  if (!d) return
  form.seoDescription = d
  seoDescriptionAuto.value = true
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

// --- Preview gambar utama: render lokal instan, lalu URL permanen setelah upload ---
let coverObjectUrl: string | null = null

function revokeCoverObjectUrl() {
  if (coverObjectUrl) {
    try { URL.revokeObjectURL(coverObjectUrl) } catch (e) {}
    coverObjectUrl = null
  }
}

function setCoverPreviewFromFile(file: File) {
  revokeCoverObjectUrl()
  try {
    coverObjectUrl = URL.createObjectURL(file)
    coverPreview.value = coverObjectUrl
    coverError.value = ''
  } catch (e) {}
}

const MAX_COVER_MB = 2

function parseUploadResponse(res: any) {
  try { return typeof res === 'string' ? JSON.parse(res) : res } catch (e) { return null }
}

function applyCoverResult(r: any) {
  if (!r?.id) return
  form.coverImageId = r.id
  coverPreview.value = r.imageLink || r.thumbnail || `/api/media/${r.id}`
  revokeCoverObjectUrl()
  coverError.value = ''
}

async function uploadCoverFile(file: File) {
  if (file.size > MAX_COVER_MB * 1024 * 1024) {
    coverError.value = `Gambar melebihi batas ${MAX_COVER_MB}MB`
    return
  }
  setCoverPreviewFromFile(file)
  startUpload()
  try {
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/upload', { method: 'POST', body: fd, credentials: 'include' })
    if (!res.ok) throw new Error(`Upload gagal (${res.status})`)
    applyCoverResult(await res.json())
  } catch (e: any) {
    coverError.value = e?.message || 'Upload gagal'
  } finally {
    finishUpload()
  }
}

// Tempel gambar (Ctrl+V) dari clipboard ke area Gambar Utama
function onDocumentPaste(e: ClipboardEvent) {
  const items = Array.from(e.clipboardData?.items || [])
  const imgItem = items.find((it) => it.kind === 'file' && it.type.startsWith('image/'))
  if (!imgItem) return
  const file = imgItem.getAsFile()
  if (!file) return
  e.preventDefault()
  uploadCoverFile(file)
}

function onCoverImgError() {
  if (form.coverImageId) {
    coverError.value = 'Preview gagal dimuat. Coba unggah ulang.'
  }
}

function removeCover() {
  form.coverImageId = null
  revokeCoverObjectUrl()
  coverPreview.value = ''
  coverError.value = ''
  try { getCoverInstance()?.dropzone?.removeAllFiles?.(true) } catch (e) {}
}

function getCoverInstance() {
  const col = (window as any).$hsFileUploadCollection || []
  const el = document.querySelector('#cover-upload')
  return col.find((c: any) => c?.element?.el === el)?.element
}

// Pasang listener Dropzone cover sekali saat instance tersedia:
// addedfile -> preview lokal instan; success -> simpan ID; error -> pesan.
let coverListenersBound = false
function bindCoverListeners() {
  if (coverListenersBound) return
  const cDz = getCoverInstance()?.dropzone
  if (!cDz) return
  coverListenersBound = true
  cDz.on('addedfile', (file: any) => {
    if (file) setCoverPreviewFromFile(file)
  })
  cDz.on('success', (file: any) => {
    applyCoverResult(parseUploadResponse(file?.xhr?.response))
  })
  cDz.on('error', (file: any, msg: any) => {
    coverError.value = (typeof msg === 'string' && msg) || file?.error || 'Upload gagal'
    if (!form.coverImageId) {
      revokeCoverObjectUrl()
      coverPreview.value = ''
    }
    try { cDz.removeFile(file) } catch (e) {}
  })
}

onMounted(() => {
  document.addEventListener('paste', onDocumentPaste)
  const poll = setInterval(() => {
    bindCoverListeners()
    const cInst = getCoverInstance()
    const cDz = cInst?.dropzone
    if (cDz && cDz.files.length) {
      const f = cDz.files[0]
      if (f.status === 'success' && f.xhr && f.xhr.status === 200 && !form.coverImageId) {
        applyCoverResult(parseUploadResponse(f.xhr.response))
      }
      if (f.status === 'error') {
        coverError.value = f.error || 'Upload gagal'
        try { cDz.removeFile(f) } catch (e) {}
      }
    }
    const aInst = getAttachmentInstance()
    const aDz = aInst?.dropzone
    if (aDz && aDz.files.length) {
      // sync file baru ke attachments (tanpa duplikat berdasarkan nama file)
      const newOnes: { fileId: string; name: string; size?: number; mimeType?: string }[] = []
      for (const f of aDz.files) {
        if (f.status === 'success' && f.xhr && f.xhr.status === 200) {
          let r: any = null
          try { r = typeof f.xhr.response === 'string' ? JSON.parse(f.xhr.response) : f.xhr.response } catch (e) {}
          if (r?.id) {
            const entry = { fileId: r.id, name: r.name || f.name, size: f.size, mimeType: r.mimeType || f.type }
            if (!attachments.value.some((a) => a.fileId === entry.fileId)) newOnes.push(entry)
          }
        }
        if (f.status === 'error') {
          attachmentError.value = f.error || 'Upload gagal'
          try { aDz.removeFile(f) } catch (e) {}
        }
      }
      // replace attachments dengan state terkini: file yang masih ada di dropzone
      const stillThere = attachments.value.filter((a) => aDz.files.some((f: any) => f.name === a.name))
      const add = newOnes.filter((n) => !stillThere.some((s) => s.fileId === n.fileId))
      attachments.value = [...stillThere, ...add]
    } else {
      // semua file dihapus dari dropzone ? kosongkan attachments baru
      attachments.value = []
    }

    // galeri foto
    const gInst = getGalleryInstance()
    const gDz = gInst?.dropzone
    if (gDz && gDz.files.length) {
      const newOnes: { fileId: string; name: string; size?: number }[] = []
      for (const f of gDz.files) {
        if (f.status === 'success' && f.xhr && f.xhr.status === 200) {
          let r: any = null
          try { r = typeof f.xhr.response === 'string' ? JSON.parse(f.xhr.response) : f.xhr.response } catch (e) {}
          if (r?.id) {
            const entry = { fileId: r.id, name: r.name || f.name, size: f.size }
            if (!galleryFiles.value.some((g) => g.fileId === entry.fileId)) newOnes.push(entry)
          }
        }
        if (f.status === 'error') {
          galleryError.value = f.error || 'Upload gagal'
          try { gDz.removeFile(f) } catch (e) {}
        }
      }
      const stillThere = galleryFiles.value.filter((g) => gDz.files.some((f: any) => f.name === g.name))
      const add = newOnes.filter((n) => !stillThere.some((s) => s.fileId === n.fileId))
      galleryFiles.value = [...stillThere, ...add]
    } else {
      galleryFiles.value = []
    }
  }, 300)
  setTimeout(() => clearInterval(poll), 120000)
})

// pastikan uploader galeri ter-init saat section dibuka
watch(galeriOpen, async (open) => {
  if (!open) return
  await nextTick()
  try { (window as any).HSStaticMethods?.autoInit?.(['file-upload']) } catch (e) {}
})

onUnmounted(() => {
  if (autoFillTimer) clearTimeout(autoFillTimer)
  document.removeEventListener('paste', onDocumentPaste)
  revokeCoverObjectUrl()
  try {
    getCoverInstance()?.destroy?.()
    getAttachmentInstance()?.destroy?.()
    getGalleryInstance()?.destroy?.()
  } catch (e) {}
})

function getGalleryInstance() {
  const col = (window as any).$hsFileUploadCollection || []
  const el = document.querySelector('#gallery-upload')
  return col.find((c: any) => c?.element?.el === el)?.element
}

function removePersistedGallery(g: { id?: number; fileId: string }) {
  if (g.id) removedGalleryIds.value.add(g.id)
  persistedGallery.value = persistedGallery.value.filter((x) => x.fileId !== g.fileId)
}

function getAttachmentInstance() {
  const col = (window as any).$hsFileUploadCollection || []
  const el = document.querySelector('#attachment-upload')
  return col.find((c: any) => c?.element?.el === el)?.element
}

async function removeAttachmentPersisted(a: { id?: number; fileId: string }) {
  if (a.id) removedAttachmentIds.value.add(a.id)
  persistedAttachments.value = persistedAttachments.value.filter((x) => x.fileId !== a.fileId)
}

async function removeAttachment() {
  attachmentError.value = ''
  try {
    const inst = getAttachmentInstance()
    inst?.dropzone?.removeAllFiles?.(true)
  } catch (e) {}
}

function buildPayload() {
  form.categoryId = primaryCategoryId.value
  return {
    ...form,
    tags: tags.value.join(','),
    categoryIds: selectedCategories.value,
    attachments: [
      ...persistedAttachments.value.filter((a) => !removedAttachmentIds.value.has(a.id ?? -1)).map((a) => ({
        fileId: a.fileId,
        name: a.name,
        size: a.size,
        mimeType: a.mimeType,
      })),
      ...attachments.value,
    ],
    gallery: [
      ...persistedGallery.value.filter((g) => !removedGalleryIds.value.has(g.id ?? -1)).map((g) => ({
        fileId: g.fileId,
        name: g.name,
        size: g.size,
      })),
      ...galleryFiles.value,
    ],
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

defineExpose({ submitWith, openPreview, uploading })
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


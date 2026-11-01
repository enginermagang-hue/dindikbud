<template>
  <div>
    <div class="max-w-4xl mx-auto space-y-5">
      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <textarea v-model="form.title" required rows="2" placeholder="Masukkan nama layanan..." class="w-full resize-none bg-transparent text-[24px] lg:text-[28px] font-bold leading-tight tracking-tight placeholder:text-slate-300 outline-none border-b border-slate-200 focus:border-blue-500 transition-colors"></textarea>
        <div class="mt-2 text-[11.5px] text-slate-400">Nama layanan harus jelas dan singkat, mis. "Legalisir Ijazah".</div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Slug</label>
          <div class="flex items-center gap-1.5">
            <span class="text-[12.5px] text-slate-400">/layanan/</span>
            <input v-model="form.slug" type="text" placeholder="otomatis-dari-judul" class="flex-1 h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
          </div>
          <p class="mt-1 text-[11px] text-slate-400">Terisi otomatis dari judul; bisa diubah manual.</p>
        </div>
        <div>
          <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Status</label>
          <select v-model="form.status" class="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>
        <div class="md:col-span-2">
          <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Deskripsi Singkat</label>
          <textarea v-model="form.description" rows="2" placeholder="Ringkasan layanan untuk kartu di halaman publik..." class="w-full px-3 py-2 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"></textarea>
        </div>
      </div>

      <!-- Tampilan: ikon set atau gambar upload -->
      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h3 class="font-semibold text-[14px] mb-1">Ikon / Gambar</h3>
        <p class="text-[11.5px] text-slate-400 mb-4">Pilih ikon bawaan, atau unggah gambar untuk menggantikannya.</p>

        <div class="flex flex-wrap gap-2 mb-4">
          <button
            v-for="ic in layananIcons"
            :key="ic.name"
            type="button"
            :title="ic.label"
            class="w-11 h-11 rounded-xl border flex items-center justify-center transition-colors"
            :class="!form.iconImageId && form.icon === ic.name
              ? 'border-blue-600 bg-blue-50 text-blue-600 ring-2 ring-blue-600/20'
              : 'border-slate-200 text-slate-500 hover:bg-slate-50'"
            @click="pickIcon(ic.name)"
          >
            <LayananIcon :name="ic.name" class="w-5 h-5" />
          </button>
        </div>

        <div v-if="form.iconImageId" class="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50">
          <img :src="`/api/media/${form.iconImageId}`" alt="Gambar layanan" class="w-12 h-12 rounded-lg object-cover bg-white border border-slate-200" />
          <span class="text-[12.5px] text-slate-600 flex-1 truncate">Gambar terpasang</span>
          <button type="button" class="text-[12.5px] font-medium text-red-600 hover:text-red-700" @click="clearImage">Hapus gambar</button>
        </div>
        <div v-else class="flex items-center gap-3">
          <label class="inline-flex items-center gap-2 px-3 h-9 rounded-lg border border-slate-200 bg-white text-[13px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer transition">
            <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12" /><path d="m17 8-5-5-5 5" /><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /></svg>
            {{ uploadingIcon ? 'Mengunggah...' : 'Unggah gambar' }}
            <input type="file" accept="image/*" class="hidden" :disabled="uploadingIcon" @change="onIconFile" />
          </label>
          <span v-if="iconError" class="text-[12px] text-red-600">{{ iconError }}</span>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h3 class="font-semibold text-[14px] mb-3">Konten</h3>
        <div class="min-h-[280px] ck-editor-host">
          <ClientOnly>
            <Ckeditor v-if="ClassicEditor && editorConfig" v-model="form.content" :editor="ClassicEditor" :config="editorConfig" @ready="onEditorReady" />
            <template #fallback>
              <textarea v-model="form.content" rows="12" class="w-full px-3 py-2 rounded-lg border border-slate-200 text-[13px]"></textarea>
            </template>
          </ClientOnly>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h3 class="font-semibold text-[14px] mb-1">Persyaratan</h3>
        <p class="text-[11.5px] text-slate-400 mb-2">Satu baris untuk satu poin persyaratan.</p>
        <textarea v-model="form.requirements" rows="5" placeholder="Fotokopi KTP&#10;Ijazah asli&#10;Surat permohonan" class="w-full px-3 py-2 rounded-lg border border-slate-200 text-[13px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"></textarea>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div class="flex items-center justify-between mb-3">
          <div>
            <h3 class="font-semibold text-[14px]">Prosedur / Alur Layanan</h3>
            <p class="text-[11.5px] text-slate-400">Urutkan langkah-langkah pengajuan layanan.</p>
          </div>
          <button type="button" class="h-8 px-3 rounded-lg bg-blue-50 text-blue-600 text-[12.5px] font-semibold hover:bg-blue-100 transition" @click="addStep">+ Langkah</button>
        </div>
        <div v-if="!form.procedure.length" class="text-[12.5px] text-slate-400 py-3 text-center border border-dashed border-slate-200 rounded-xl">Belum ada langkah.</div>
        <div v-for="(step, idx) in form.procedure" :key="idx" class="flex items-start gap-2 mb-2">
          <span class="w-7 h-7 shrink-0 mt-1 rounded-full bg-blue-600 text-white text-[12px] font-bold flex items-center justify-center">{{ idx + 1 }}</span>
          <div class="flex-1 space-y-1.5">
            <input v-model="step.title" type="text" placeholder="Judul langkah" class="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
            <textarea v-model="step.description" rows="2" placeholder="Penjelasan langkah (opsional)" class="w-full px-3 py-2 rounded-lg border border-slate-200 text-[12.5px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"></textarea>
          </div>
          <div class="flex flex-col gap-1 mt-1">
            <button type="button" class="w-7 h-7 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40" :disabled="idx === 0" aria-label="Naik" @click="moveStep(idx, -1)">↑</button>
            <button type="button" class="w-7 h-7 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40" :disabled="idx === form.procedure.length - 1" aria-label="Turun" @click="moveStep(idx, 1)">↓</button>
            <button type="button" class="w-7 h-7 rounded-lg border border-red-200 text-red-500 hover:bg-red-50" aria-label="Hapus" @click="removeStep(idx)">×</button>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Waktu Layanan</label>
          <input v-model="form.serviceTime" type="text" placeholder="mis. 3 hari kerja" class="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
        </div>
        <div>
          <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Biaya</label>
          <input v-model="form.cost" type="text" placeholder="mis. Gratis" class="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
        </div>
        <div>
          <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Kontak / Unit</label>
          <input v-model="form.contact" type="text" placeholder="mis. Loket Layanan" class="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
        </div>
        <div class="md:col-span-3">
          <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Urutan Tampil</label>
          <input v-model.number="form.order" type="number" min="0" class="w-32 h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
          <span class="ml-2 text-[11.5px] text-slate-400">Angka kecil tampil lebih dulu.</span>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h3 class="font-semibold text-[14px] mb-1">Lampiran / Formulir</h3>
        <p class="text-[11.5px] text-slate-400 mb-1">PDF, Word, Excel, PowerPoint, ZIP, dsb. Maks. 5 file, 10MB/file.</p>
        <div v-if="persistedAttachments.length" class="mt-2 space-y-2">
          <div v-for="a in persistedAttachments.filter(a => !removedAttachmentIds.has(a.id ?? -1))" :key="a.id || a.fileId" class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-[12.5px]">
            <a :href="`/api/media/${a.fileId}?download=1`" target="_blank" class="truncate text-emerald-700 hover:underline">{{ a.name }}</a>
            <button type="button" class="text-emerald-600 hover:text-red-500 shrink-0" @click="removeAttachmentPersisted(a)">Hapus</button>
          </div>
        </div>
        <div id="layanan-attachment-upload" data-hs-file-upload='{ "url": "/api/upload", "paramName": "file", "acceptedFiles": ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.rar", "maxFiles": 5, "maxFilesize": 10, "singleton": false, "autoHideTrigger": false }' class="mt-2">
          <div data-hs-file-upload-preview class="hidden">
            <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl">
              <div class="mb-1 flex justify-between items-center">
                <div class="flex items-center gap-x-3">
                  <span class="size-10 flex justify-center items-center bg-white border border-slate-200 text-slate-500 rounded-lg">
                    <svg class="shrink-0 size-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                  </span>
                  <div>
                    <p class="text-[12.5px] font-medium text-slate-700" data-hs-file-upload-file-name></p>
                    <p class="text-[11.5px] text-slate-500" data-hs-file-upload-file-size></p>
                  </div>
                </div>
                <button type="button" class="text-slate-400 hover:text-slate-700" data-hs-file-upload-remove><svg class="size-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button>
              </div>
              <div class="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden"><div class="h-full bg-blue-600 transition-all" data-hs-file-upload-progress-bar></div></div>
            </div>
          </div>
          <label for="layanan-attachment-input" class="mt-2 inline-flex items-center gap-2 px-3 h-9 rounded-lg border border-slate-200 bg-white text-[13px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer transition">
            <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12" /><path d="m17 8-5-5-5 5" /><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /></svg>
            Pilih file
          </label>
          <input id="layanan-attachment-input" type="file" class="hidden" data-hs-file-upload-input />
          <p v-if="attachmentError" class="mt-1 text-[12px] text-red-600">{{ attachmentError }}</p>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h3 class="font-semibold text-[14px] mb-1">Detail Publik</h3>
        <p class="text-[11.5px] text-slate-400 mb-4">Informasi yang tampil di kartu dan sidebar halaman publik layanan.</p>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Kategori</label>
            <input v-model="form.meta.category" list="layanan-kategori-options" type="text" placeholder="mis. Legalisir &amp; Dokumen" class="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
            <datalist id="layanan-kategori-options">
              <option value="Legalisir &amp; Dokumen" />
              <option value="Perizinan Sekolah" />
              <option value="Mutasi &amp; Pindah" />
              <option value="Pengaduan &amp; Informasi" />
              <option value="Beasiswa" />
            </datalist>
          </div>
          <div>
            <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Badge Kartu</label>
            <input v-model="form.meta.badge" type="text" placeholder="mis. GRATIS" class="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
          </div>
          <div>
            <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Metode</label>
            <input v-model="form.meta.method" type="text" placeholder="mis. Online &amp; Offline" class="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
          </div>
          <div>
            <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Jam Layanan</label>
            <input v-model="form.meta.hours" type="text" placeholder="mis. 07:30-15:30 WITA" class="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
          </div>
          <div>
            <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Lokasi</label>
            <input v-model="form.meta.location" type="text" placeholder="mis. Kupang &amp; Online" class="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
          </div>
          <div>
            <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">URL Pengajuan</label>
            <input v-model="form.meta.applyUrl" type="url" placeholder="https://..." class="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
          </div>
          <div>
            <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Pemohon (cadangan)</label>
            <input v-model.number="form.meta.applicants" type="number" min="0" class="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
            <p class="mt-1 text-[11px] text-slate-400">Angka nyata dihitung dari permohonan yang masuk.</p>
          </div>
          <label class="md:col-span-3 inline-flex items-center gap-2 text-[12.5px] text-slate-600">
            <input v-model="form.meta.featured" type="checkbox" class="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600/20" />
            Tandai sebagai layanan unggulan
          </label>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div>
            <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Manfaat</label>
            <textarea v-model="form.meta.benefitsText" rows="4" placeholder="Proses cepat 1-3 hari kerja&#10;Gratis tanpa pungutan liar" class="w-full px-3 py-2 rounded-lg border border-slate-200 text-[13px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"></textarea>
            <p class="mt-1 text-[11px] text-slate-400">Satu baris untuk satu manfaat.</p>
          </div>
          <div>
            <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Untuk Siapa</label>
            <textarea v-model="form.meta.audienceText" rows="4" placeholder="Alumni SMA/SMK/SLB negeri dan swasta&#10;Orang tua/wali siswa" class="w-full px-3 py-2 rounded-lg border border-slate-200 text-[13px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"></textarea>
            <p class="mt-1 text-[11px] text-slate-400">Satu baris untuk satu sasaran pengguna.</p>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div class="flex items-center justify-between mb-3">
          <div>
            <h3 class="font-semibold text-[14px]">Dasar Hukum</h3>
            <p class="text-[11.5px] text-slate-400">Tampil sebagai chip di bawah deskripsi layanan.</p>
          </div>
          <button type="button" class="h-8 px-3 rounded-lg bg-blue-50 text-blue-600 text-[12.5px] font-semibold hover:bg-blue-100 transition" @click="addLink('legalBasis')">+ Dasar hukum</button>
        </div>
        <div v-if="!form.meta.legalBasis.length" class="text-[12.5px] text-slate-400 py-3 text-center border border-dashed border-slate-200 rounded-xl">Belum ada dasar hukum.</div>
        <div v-for="(item, idx) in form.meta.legalBasis" :key="'legal-' + idx" class="flex items-center gap-2 mb-2">
          <input v-model="item.label" type="text" placeholder="mis. Permendikbud No. 29/2014" class="flex-1 h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
          <input v-model="item.url" type="url" placeholder="URL (opsional)" class="w-48 h-9 px-3 rounded-lg border border-slate-200 text-[12.5px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
          <button type="button" class="w-8 h-9 rounded-lg border border-red-200 text-red-500 hover:bg-red-50" aria-label="Hapus" @click="form.meta.legalBasis.splice(idx, 1)">×</button>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div class="flex items-center justify-between mb-3">
          <div>
            <h3 class="font-semibold text-[14px]">Dokumen Terkait</h3>
            <p class="text-[11.5px] text-slate-400">Tautan referensi tambahan di sidebar halaman publik.</p>
          </div>
          <button type="button" class="h-8 px-3 rounded-lg bg-blue-50 text-blue-600 text-[12.5px] font-semibold hover:bg-blue-100 transition" @click="addLink('documents')">+ Dokumen</button>
        </div>
        <div v-if="!form.meta.documents.length" class="text-[12.5px] text-slate-400 py-3 text-center border border-dashed border-slate-200 rounded-xl">Belum ada dokumen terkait.</div>
        <div v-for="(item, idx) in form.meta.documents" :key="'doc-' + idx" class="flex items-center gap-2 mb-2">
          <input v-model="item.label" type="text" placeholder="mis. SOP Layanan Disdikbud 2024" class="flex-1 h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
          <input v-model="item.url" type="url" placeholder="URL (opsional)" class="w-48 h-9 px-3 rounded-lg border border-slate-200 text-[12.5px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
          <button type="button" class="w-8 h-9 rounded-lg border border-red-200 text-red-500 hover:bg-red-50" aria-label="Hapus" @click="form.meta.documents.splice(idx, 1)">×</button>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h3 class="font-semibold text-[14px] mb-3">Kontak Petugas</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Nama</label>
            <input v-model="form.meta.contact.name" type="text" placeholder="mis. Anastasia B. S.Pd" class="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
          </div>
          <div>
            <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Jabatan</label>
            <input v-model="form.meta.contact.role" type="text" placeholder="mis. Verifikator Legalisir" class="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
          </div>
          <div>
            <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">WhatsApp</label>
            <input v-model="form.meta.contact.phone" type="tel" placeholder="0812xxxxxxx" class="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
          </div>
          <div>
            <label class="block text-[12px] font-semibold text-slate-600 mb-1.5">Email</label>
            <input v-model="form.meta.contact.email" type="email" placeholder="petugas@nttprov.go.id" class="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all" />
          </div>
        </div>
      </div>

      <div v-if="error" class="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-[13px] text-red-700">{{ error }}</div>

      <!-- Preview -->
      <div v-if="previewOpen" class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4" @click.self="previewOpen = false">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div class="sticky top-0 bg-white/90 backdrop-blur border-b border-slate-200 px-6 py-3 flex items-center justify-between">
            <span class="text-[13px] font-semibold text-slate-600">Pratinjau Layanan</span>
            <button type="button" class="text-slate-400 hover:text-slate-700" @click="previewOpen = false">Tutup</button>
          </div>
          <div class="p-6">
            <div class="flex items-center gap-3 mb-4">
              <div class="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center overflow-hidden">
                <img v-if="form.iconImageId" :src="`/api/media/${form.iconImageId}`" alt="" class="w-full h-full object-cover" />
                <LayananIcon v-else :name="form.icon" class="w-6 h-6" />
              </div>
              <div>
                <h1 class="text-[22px] font-bold leading-tight tracking-tight">{{ form.title || 'Judul belum diisi' }}</h1>
                <p class="text-[13px] text-slate-500">{{ form.description }}</p>
              </div>
            </div>
            <div class="flex flex-wrap gap-2 mb-4 text-[12px]">
              <span v-if="form.serviceTime" class="px-2 py-1 rounded-lg bg-slate-100 text-slate-600">Waktu: {{ form.serviceTime }}</span>
              <span v-if="form.cost" class="px-2 py-1 rounded-lg bg-slate-100 text-slate-600">Biaya: {{ form.cost }}</span>
              <span v-if="form.contact" class="px-2 py-1 rounded-lg bg-slate-100 text-slate-600">Kontak: {{ form.contact }}</span>
            </div>
            <div class="prose-content" v-html="form.content || '<p class=\'text-slate-400\'>Konten belum diisi.</p>'"></div>
            <div v-if="requirementList.length" class="mt-6">
              <h2 class="text-[14px] font-semibold mb-2">Persyaratan</h2>
              <ul class="space-y-1.5">
                <li v-for="(r, i) in requirementList" :key="i" class="flex items-start gap-2 text-[13px] text-slate-700">
                  <span class="mt-0.5 w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-[10px] font-bold shrink-0">✓</span>
                  <span>{{ r }}</span>
                </li>
              </ul>
            </div>
            <div v-if="form.procedure.length" class="mt-6">
              <h2 class="text-[14px] font-semibold mb-2">Prosedur</h2>
              <ol class="space-y-2">
                <li v-for="(s, i) in form.procedure" :key="i" class="flex items-start gap-2 text-[13px]">
                  <span class="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">{{ i + 1 }}</span>
                  <div>
                    <p class="font-medium text-slate-800">{{ s.title }}</p>
                    <p v-if="s.description" class="text-slate-500">{{ s.description }}</p>
                  </div>
                </li>
              </ol>
            </div>
            <div v-if="previewAttachments.length" class="mt-6 pt-4 border-t border-slate-200">
              <h2 class="text-[14px] font-semibold mb-2">Lampiran</h2>
              <ul class="space-y-1.5">
                <li v-for="a in previewAttachments" :key="a.fileId">
                  <span class="flex items-center gap-2 text-[13px] text-blue-600">
                    <svg class="w-4 h-4 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                    <span class="truncate">{{ a.name }}</span>
                    <span v-if="a.size" class="text-slate-400 shrink-0">{{ formatSize(a.size) }}</span>
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Ckeditor } from '@ckeditor/ckeditor5-vue'
import 'ckeditor5/ckeditor5.css'
import { layananIcons } from '#shared/utils/layanan-icons'

const props = withDefaults(defineProps<{
  initial?: any
  loading?: boolean
  error?: string
  canDelete?: boolean
}>(), { initial: () => ({}), loading: false, error: '', canDelete: false })

const emit = defineEmits<{ (e: 'submit', payload: any): void; (e: 'delete'): void }>()

const ClassicEditor = shallowRef<any>(null)
const editorConfig = shallowRef<any>(null)
let editorInstance: any = null

class CustomUploadAdapter {
  loader: any
  constructor(loader: any) { this.loader = loader }
  upload() {
    return this.loader.file.then((file: File) => this._upload(file))
  }
  async _upload(file: File) {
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
  } catch (e) { /* ignore */ }
}

onMounted(async () => {
  const ck = await import('ckeditor5')
  ClassicEditor.value = ck.ClassicEditor
  editorConfig.value = {
    licenseKey: 'GPL',
    plugins: [
      ck.Essentials, ck.Paragraph, ck.Heading,
      ck.Bold, ck.Italic, ck.Underline,
      ck.Link, ck.List, ck.BlockQuote,
      ck.Image, ck.ImageCaption, ck.ImageUpload,
      ck.Undo, ck.Autoformat, ck.GeneralHtmlSupport,
    ],
    toolbar: {
      items: ['undo', 'redo', '|', 'heading', '|', 'bold', 'italic', 'underline', '|', 'link', 'uploadImage', 'blockQuote', '|', 'bulletedList', 'numberedList'],
    },
    extraPlugins: [function (editor: any) {
      try { editor.plugins.get('FileRepository').createUploadAdapter = (loader: any) => new CustomUploadAdapter(loader) } catch (e) { /* ignore */ }
    }],
  }
})

type Step = { title: string; description: string }

const form = reactive({
  title: '',
  slug: '',
  description: '',
  content: '',
  icon: 'document' as string | null,
  iconImageId: null as string | null,
  status: 'draft',
  requirements: '',
  procedure: [] as Step[],
  serviceTime: '',
  cost: '',
  contact: '',
  order: 0,
  meta: {
    category: '',
    badge: '',
    featured: false,
    rating: null as number | null,
    reviewCount: 0,
    applicants: 0,
    method: '',
    hours: '',
    location: '',
    benefitsText: '',
    audienceText: '',
    legalBasis: [] as { label: string; url: string }[],
    documents: [] as { label: string; url: string }[],
    contact: { name: '', role: '', phone: '', email: '' },
    applyUrl: '',
  },
})

function addLink(kind: 'legalBasis' | 'documents') {
  form.meta[kind].push({ label: '', url: '' })
}

function applyMeta(raw: any) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const contact = src.contact && typeof src.contact === 'object' ? src.contact : {}
  const toLinks = (list: any) =>
    (Array.isArray(list) ? list : [])
      .map((i: any) => ({ label: String(i?.label ?? ''), url: String(i?.url ?? '') }))
      .filter((i: { label: string; url: string }) => i.label || i.url)
  const toLines = (list: any) => {
    if (Array.isArray(list)) return list.map((v) => String(v)).join('\n')
    return String(list ?? '')
  }
  const rating = Number(src.rating)

  form.meta.category = String(src.category ?? '')
  form.meta.badge = String(src.badge ?? '')
  form.meta.featured = Boolean(src.featured)
  form.meta.rating = Number.isFinite(rating) && rating > 0 ? rating : null
  form.meta.reviewCount = Number(src.reviewCount) || 0
  form.meta.applicants = Number(src.applicants) || 0
  form.meta.method = String(src.method ?? '')
  form.meta.hours = String(src.hours ?? '')
  form.meta.location = String(src.location ?? '')
  form.meta.benefitsText = toLines(src.benefits)
  form.meta.audienceText = toLines(src.audience)
  form.meta.legalBasis = toLinks(src.legalBasis)
  form.meta.documents = toLinks(src.documents)
  form.meta.contact = {
    name: String(contact.name ?? ''),
    role: String(contact.role ?? ''),
    phone: String(contact.phone ?? ''),
    email: String(contact.email ?? ''),
  }
  form.meta.applyUrl = String(src.applyUrl ?? '')
}

function buildMeta() {
  const links = (list: { label: string; url: string }[]) =>
    list
      .map((i) => ({ label: i.label.trim(), url: i.url.trim() }))
      .filter((i) => i.label || i.url)
  return {
    category: form.meta.category.trim(),
    badge: form.meta.badge.trim(),
    featured: form.meta.featured,
    rating: form.meta.rating || null,
    reviewCount: Number(form.meta.reviewCount) || 0,
    applicants: Number(form.meta.applicants) || 0,
    method: form.meta.method.trim(),
    hours: form.meta.hours.trim(),
    location: form.meta.location.trim(),
    benefits: linesToArray(form.meta.benefitsText),
    audience: linesToArray(form.meta.audienceText),
    legalBasis: links(form.meta.legalBasis),
    documents: links(form.meta.documents),
    contact: {
      name: form.meta.contact.name.trim(),
      role: form.meta.contact.role.trim(),
      phone: form.meta.contact.phone.trim(),
      email: form.meta.contact.email.trim(),
    },
    applyUrl: form.meta.applyUrl.trim(),
  }
}

function linesToArray(text: string): string[] {
  return String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

const requirementList = computed(() =>
  form.requirements.split('\n').map((r) => r.trim()).filter(Boolean),
)

function pickIcon(name: string) {
  form.icon = name
  form.iconImageId = null
}
function clearImage() {
  form.iconImageId = null
  if (!form.icon) form.icon = 'document'
}

const uploadingIcon = ref(false)
const iconError = ref('')
async function onIconFile(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (!file.type.startsWith('image/')) { iconError.value = 'File harus berupa gambar'; return }
  iconError.value = ''
  uploadingIcon.value = true
  try {
    const fd = new FormData()
    fd.append('file', file)
    const res: any = await $fetch('/api/upload', { method: 'POST', body: fd })
    if (res?.id) form.iconImageId = res.id
  } catch (err: any) {
    iconError.value = err?.data?.statusMessage || 'Gagal mengunggah gambar'
  } finally {
    uploadingIcon.value = false
  }
}

function addStep() { form.procedure.push({ title: '', description: '' }) }
function removeStep(i: number) { form.procedure.splice(i, 1) }
function moveStep(i: number, dir: number) {
  const j = i + dir
  if (j < 0 || j >= form.procedure.length) return
  const tmp = form.procedure[i]!
  form.procedure[i] = form.procedure[j]!
  form.procedure[j] = tmp
}

const previewOpen = ref(false)

type Attachment = { id?: number; fileId: string; name: string; size?: number; mimeType?: string }
const attachments = ref<Attachment[]>([])
const persistedAttachments = ref<Attachment[]>([])
const removedAttachmentIds = ref<Set<number>>(new Set())
const attachmentError = ref('')
let attachmentPoll: ReturnType<typeof setInterval> | null = null

const previewAttachments = computed(() => [
  ...persistedAttachments.value.filter((a) => !removedAttachmentIds.value.has(a.id ?? -1)),
  ...attachments.value,
])

function getAttachmentInstance() {
  const col = (window as any).$hsFileUploadCollection || []
  const el = document.querySelector('#layanan-attachment-upload')
  return col.find((c: any) => c?.element?.el === el)?.element
}

function formatSize(bytes: number) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function removeAttachmentPersisted(a: Attachment) {
  if (a.id) removedAttachmentIds.value.add(a.id)
  persistedAttachments.value = persistedAttachments.value.filter((x) => x.fileId !== a.fileId)
}

function syncAttachments() {
  const dz = getAttachmentInstance()?.dropzone
  if (!dz || !dz.files.length) {
    if (attachments.value.length) attachments.value = []
    return
  }
  const add: Attachment[] = []
  for (const f of dz.files) {
    if (f.status === 'success' && f.xhr && f.xhr.status === 200) {
      let r: any = null
      try {
        r = typeof f.xhr.response === 'string' ? JSON.parse(f.xhr.response) : f.xhr.response
      } catch (e) { continue }
      if (!r?.id) continue
      if (!attachments.value.some((a) => a.fileId === r.id)) {
        add.push({ fileId: r.id, name: r.name || f.name, size: f.size, mimeType: r.mimeType || f.type })
      }
    } else if (f.status === 'error') {
      attachmentError.value = f.error || 'Upload gagal'
    }
  }
  const stillThere = attachments.value.filter((a) => dz.files.some((f: any) => f.name === a.name))
  attachments.value = [...stillThere, ...add]
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80)
}

watch(() => form.title, (title) => {
  form.slug = slugify(title)
})

watch(() => props.initial, (v) => {
  if (v && Object.keys(v).length) {
    form.title = v.title || ''
    form.slug = v.slug || ''
    form.description = v.description || ''
    form.content = v.content || ''
    form.icon = v.icon || 'document'
    form.iconImageId = v.iconImageId || null
    form.status = v.status || 'draft'
    form.requirements = v.requirements || ''
    form.serviceTime = v.serviceTime || ''
    form.cost = v.cost || ''
    form.contact = v.contact || ''
    form.order = Number(v.order) || 0
    const steps = Array.isArray(v.procedure) ? v.procedure : []
    form.procedure = steps.map((s: any) => ({ title: String(s?.title ?? ''), description: String(s?.description ?? '') }))
    applyMeta(v.meta || {})
    persistedAttachments.value = Array.isArray(v.attachments)
      ? v.attachments.map((a: any) => ({
          id: a.id,
          fileId: a.fileId,
          name: a.name || a.fileId,
          size: a.size,
          mimeType: a.mimeType,
        }))
      : []
    removedAttachmentIds.value = new Set()
  }
}, { immediate: true })

onMounted(() => {
  attachmentPoll = setInterval(syncAttachments, 800)
})

onUnmounted(() => {
  if (attachmentPoll) clearInterval(attachmentPoll)
  attachmentPoll = null
})

function submitWith(status: string) {
  form.status = status
  syncAttachments()
  emit('submit', {
    ...form,
    meta: buildMeta(),
    procedure: form.procedure.filter((s) => s.title.trim()),
    attachments: [
      ...persistedAttachments.value
        .filter((a) => !removedAttachmentIds.value.has(a.id ?? -1))
        .map((a) => ({ fileId: a.fileId, name: a.name, size: a.size, mimeType: a.mimeType })),
      ...attachments.value,
    ],
  })
}
function openPreview() { previewOpen.value = true }

defineExpose({ submitWith, openPreview })
</script>

<style scoped>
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
</style>

<template>
  <div>
    <!-- Draft lokal ditemukan (autosave nyata, bukan klaim palsu) -->
    <div
      v-if="draft.hasDraft.value"
      class="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[12.5px] text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"
      role="status"
    >
      <svg class="h-4 w-4 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 8v4l3 3" /><circle cx="12" cy="12" r="10" />
      </svg>
      <span class="min-w-0 flex-1">
        Draft lokal ditemukan<span v-if="draft.draftSavedAt.value"> ({{ draftTime }})</span>. Pulihkan untuk melanjutkan pekerjaan terakhir.
      </span>
      <AdminFormButton variant="secondary" size="sm" @click="draft.restore()">Pulihkan</AdminFormButton>
      <AdminFormButton variant="ghost" size="sm" @click="draft.discard()">Buang</AdminFormButton>
    </div>

    <!--
      Tata letak ala WordPress (Gutenberg): kanvas datar untuk menulis,
      rail samping berisi panel meta box yang bisa dilipat dan punya scroll
      sendiri (`max-h` + `overflow-y-auto`) — jadi tidak ada lagi batasan
      "rail harus lebih pendek dari viewport".
    -->
    <div class="mx-auto grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_var(--editor-rail-w)]">
      <!-- ============ CANVAS ============ -->
      <div class="min-w-0 space-y-6">
        <!-- Judul + permalink, tanpa kartu -->
        <div class="border-b border-[var(--border)] pb-4">
          <label for="berita-judul" class="sr-only">Judul berita</label>
          <!--
            Autoheight Preline: `rows="1"` wajib, plugin mengukur ulang tiap
            event `input`. Tinggi default (~2 baris) diatur CSS `min-height`
            lewat token `--editor-title-min-h`, bukan opsi defaultHeight milik
            plugin: docs v5.1 memakai atribut terpisah, sedangkan versi
            terpasang 4.2.0 memakai JSON `{"defaultHeight":N}` - keduanya px
            tetap, tidak ikut font 28px -> 32px. `overflow-y-auto` dipakai
            sebagai jaring aman: bila JS gagal dimuat, judul panjang tetap bisa
            digulir (dengan `overflow-hidden` isinya terpotong tanpa akses).
          -->
          <textarea
            id="berita-judul"
            ref="titleRef"
            v-model="form.title"
            required
            rows="1"
            maxlength="150"
            data-hs-textarea-auto-height
            placeholder="Masukkan judul berita... Contoh: Disdikbud NTT Gelar Festival Flobamorata 2026"
            class="w-full min-h-[var(--editor-title-min-h)] resize-none overflow-y-auto bg-transparent text-[28px] font-bold leading-tight tracking-tight text-[var(--text)] outline-none transition-colors placeholder:text-[var(--text-muted)] lg:text-[32px]"
          ></textarea>

          <div class="mt-2 flex flex-wrap items-center gap-2 text-[12px] text-[var(--text-muted)]">
            <span>Permalink:</span>
            <span class="text-[var(--text-secondary)]">disdikbud.nttprov.go.id/berita/</span>
            <span class="text-blue-600 dark:text-blue-400">{{ slugPreview }}</span>
            <span class="ml-auto tabular-nums">{{ form.title.length }}/150</span>
          </div>
          <p :class="[hintClass, 'mt-1']">URL akan otomatis dibuat. Pastikan pendek, deskriptif, dan tanpa karakter khusus.</p>
        </div>

        <!-- Editor menyatu dengan kanvas -->
        <AdminFormRichText
          ref="editorRef"
          v-model="form.content"
          meta-label="Konten Berita"
          placeholder="Tulis isi berita di sini..."
          min-height="var(--editor-body-min-h)"
          :framed="false"
          @uploading="onEditorUploading"
        >
          <template #toolbar>
            <span :class="[hintClass, 'mr-1']">Tambah Blok:</span>
            <AdminFormButton variant="secondary" size="sm" @click="insertBlock('<p></p>')">Paragraf</AdminFormButton>
            <AdminFormButton variant="secondary" size="sm" @click="insertBlock('<h2></h2>')">Heading</AdminFormButton>
            <AdminFormButton variant="secondary" size="sm" @click="insertImageBlock()">Gambar</AdminFormButton>
            <AdminFormButton variant="secondary" size="sm" @click="insertBlock('<blockquote><p></p></blockquote>')">Kutipan</AdminFormButton>
            <AdminFormButton variant="secondary" size="sm" @click="insertBlock('<ul><li></li></ul>')">Daftar</AdminFormButton>
          </template>
        </AdminFormRichText>

        <p v-if="error" class="text-sm text-red-600 dark:text-red-400" role="alert">{{ error }}</p>
      </div>

      <!-- ============ SIDEBAR (meta box) ============ -->
      <aside class="admin-rail-scroll min-w-0 xl:sticky xl:top-[var(--admin-sticky-offset)] xl:max-h-[calc(100vh_-_var(--admin-sticky-offset)_-_16px)] xl:overflow-y-auto xl:overscroll-contain">
        <!-- Publikasi -->
        <AdminFormPanel title="Publikasi" :summary="publishSummary" default-open>
          <template #icon>
            <svg class="h-[14px] w-[14px] text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
              <path d="M2 12h20" />
            </svg>
          </template>

          <div class="flex items-center justify-between gap-2">
            <span class="text-[11.5px] uppercase tracking-wide text-[var(--text-muted)]">Status saat ini</span>
            <AdminStatusBadge :status="form.status" dot />
          </div>

          <AdminFormField
            label="Status"
            :hint="isPenulis ? `Bidang: ${authorBidang || '-'} — berita Anda diterbitkan oleh admin/editor.` : ''"
          >
            <AdminFormSelect v-model="form.status" :disabled="isPenulis">
              <option value="draft">Draft</option>
              <option v-if="!isPenulis" value="published">Published</option>
              <option value="pending">Menunggu review</option>
            </AdminFormSelect>
          </AdminFormField>

          <AdminFormField
            label="Visibilitas"
            :hint="form.visibility === 'private' ? 'Berita disembunyikan dari daftar publik dan hanya bisa dibaca pengelola.' : ''"
          >
            <AdminFormSelect v-model="form.visibility">
              <option value="public">Public</option>
              <option value="private">Private</option>
              <option value="password">Password Protected</option>
            </AdminFormSelect>
          </AdminFormField>

          <AdminFormField
            v-if="form.visibility === 'password'"
            label="Password"
            :hint="hasPassword ? 'Password sudah diset.' : 'Pengunjung harus memasukkan password ini untuk membaca berita.'"
          >
            <AdminFormInput
              v-model="form.password"
              autocomplete="new-password"
              :placeholder="hasPassword ? 'Kosongkan bila tidak diubah' : 'Password untuk membuka berita'"
            />
          </AdminFormField>

          <AdminFormField label="Jadwal Terbit" :hint="scheduleLabel">
            <AdminFormInput v-model="form.scheduledAt" type="datetime-local" />
          </AdminFormField>

          <div class="flex items-center gap-2 border-t border-[var(--border)] pt-3 text-[12.5px] text-[var(--text-muted)]">
            <div class="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">{{ authorInitials }}</div>
            <span class="min-w-0 flex-1 truncate text-[var(--text)]">{{ authorName }}</span>
            <span class="shrink-0">{{ isPenulis ? 'Penulis' : 'Editor' }}</span>
          </div>

          <div class="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border)] pt-3">
            <AdminFormCheckbox v-model="form.allowComments" label="Izinkan komentar" />
            <AdminFormCheckbox v-if="!isPenulis" v-model="form.isHeadline" label="Tampilkan di headline / berita utama" />
          </div>

        </AdminFormPanel>

        <!-- Kategori -->
        <AdminFormPanel title="Kategori" :summary="categorySummary">
          <template #icon>
            <svg class="h-[14px] w-[14px] text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20 10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2.5a2 2 0 0 1-.8-.4l-.9-1.2A2 2 0 0 0 15 3h-2a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2Z" />
              <path d="M20 21a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2h-2.9a2 2 0 0 0-.88-.55l-.42-.85a2 2 0 0 0-.92-.6H13a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2Z" />
              <path d="M3 5a2 2 0 0 0 2 2h3" />
              <path d="M3 3v13a2 2 0 0 0 2 2h3" />
            </svg>
          </template>

          <AdminFormOptionCards
            v-model="primaryCategoryId"
            :options="categoryOptions"
            :columns="1"
          />
          <p v-if="kategoris.length > 4" :class="hintClass">
            Pilih kategori lain ({{ kategoris.slice(4).map(k => k.name).join(', ') }})
          </p>

          <!--
            `categoryId` (utama) dan `categoryIds` (tambahan) tetap dua field
            payload berbeda. Disclosure ringan, bukan panel di dalam panel.
          -->
          <div class="border-t border-[var(--border)] pt-3">
            <button
              type="button"
              class="flex w-full items-center gap-2 rounded-lg text-left text-[12.5px] font-semibold text-[var(--text)] outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20"
              :aria-expanded="extraCategoriesOpen"
              aria-controls="kategori-tambahan-body"
              @click="extraCategoriesOpen = !extraCategoriesOpen"
            >
              Kategori Tambahan
              <span class="rounded-full bg-[var(--surface-2)] px-1.5 py-0.5 text-[11px] font-normal text-[var(--text-muted)]">
                {{ selectedCategories.length }} dipilih
              </span>
              <svg
                class="ml-auto h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform"
                :class="extraCategoriesOpen ? 'rotate-180' : ''"
                xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            <div v-show="extraCategoriesOpen" id="kategori-tambahan-body" class="mt-2 space-y-1">
              <div v-for="(k, i) in kategoris" :key="k.id" class="flex items-center justify-between gap-2 rounded-lg p-1.5 hover:bg-[var(--surface-2)]">
                <AdminFormCheckbox v-model="selectedCategories" :value="k.id" :label="k.name">
                  <template #label>
                    <span class="flex items-center gap-2.5">
                      <span class="h-2 w-2 rounded-full" :class="dotColor(i)"></span>
                      <span class="text-[13px]">{{ k.name }}</span>
                    </span>
                  </template>
                </AdminFormCheckbox>
                <span class="rounded-full bg-[var(--surface-2)] px-1.5 py-0.5 text-[11px] text-[var(--text-muted)]">{{ categoryCount(k) }}</span>
              </div>

              <NuxtLink to="/admin/kategori" class="mt-2 inline-flex items-center gap-1 text-[12.5px] text-blue-600 hover:underline dark:text-blue-400">
                <svg class="h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M5 12h14M12 5v14" />
                </svg>
                Tambah Kategori Baru
              </NuxtLink>
            </div>
          </div>
        </AdminFormPanel>

        <!-- Tag -->
        <AdminFormPanel title="Tag" :summary="tagSummary">
          <AdminFormField label="Tag Cepat" hint="Tekan Enter atau koma untuk menambah tag.">
            <AdminFormTags v-model="tags" placeholder="Tambah tag... contoh: BOS, Sumba, Tenun Ikat" />
          </AdminFormField>
        </AdminFormPanel>

        <!-- Gambar Utama -->
        <AdminFormPanel title="Gambar Utama" :summary="coverPreview ? 'Sudah dipilih' : 'Belum ada'">
          <div v-if="coverPreview" class="relative">
            <img :src="coverPreview" alt="cover" class="h-32 w-full rounded-lg border border-[var(--border)] object-cover" @error="onCoverImgError">
            <AdminFormButton variant="danger" size="sm" class="absolute top-2 right-2" @click="removeCover">
              Hapus
            </AdminFormButton>
          </div>

          <AdminFormUpload
            ref="coverUploader"
            v-model="coverUploads"
            accept="image/*"
            :max-size-mb="2"
            :show-existing="false"
            drop-label="Klik atau seret gambar"
            hint="atau tempel (Ctrl+V) gambar di sini"
            @uploaded="onCoverUploaded"
            @error="coverError = $event"
            @uploading="setUploaderActive('cover', $event)"
          />
          <p v-if="coverError" :class="errorClass" role="alert">{{ coverError }}</p>

          <AdminFormCheckbox v-model="form.coverIsSlider" label="Tampilkan di slider homepage" />
        </AdminFormPanel>

        <!-- Ringkasan -->
        <AdminFormPanel title="Ringkasan" :summary="`${form.excerpt.length}/160`">
          <p :class="hintClass">Ideal 120–160 karakter. Bila kosong, diambil otomatis dari paragraf awal berita.</p>
          <div class="flex items-center justify-between gap-2">
            <span v-if="excerptAuto" class="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-600 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">diisi otomatis</span>
            <AdminFormButton
              variant="secondary"
              size="sm"
              class="ml-auto"
              :disabled="!form.content.trim()"
              @click="regenerateExcerpt"
            >
              Ambil otomatis
            </AdminFormButton>
          </div>

          <AdminFormField
            label="Ringkasan"
            :maxlength="160"
            :length="form.excerpt.length"
          >
            <AdminFormTextarea
              v-model="form.excerpt"
              :rows="3"
              maxlength="160"
              placeholder="Ringkasan singkat (akan tampil di daftar berita dan share sosmed)"
              @input="excerptAuto = false"
            />
          </AdminFormField>
        </AdminFormPanel>

        <!-- Galeri -->
        <AdminFormPanel title="Galeri Foto" :summary="`${galleryCount} foto`">
          <!-- foto yang sudah tersimpan (mode edit) -->
          <div v-if="persistedGallery.length">
            <p class="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">Foto tersimpan</p>
            <div class="grid grid-cols-3 gap-2">
              <div v-for="g in persistedGallery.filter(g => !removedGalleryIds.has(g.id ?? -1))" :key="g.id || g.fileId" class="group relative">
                <img :src="`/api/media/${g.fileId}`" :alt="g.name" class="h-20 w-full rounded-lg border border-[var(--border)] object-cover">
                <button
                  type="button"
                  class="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-md bg-black/60 text-white opacity-0 transition group-hover:opacity-100 focus:opacity-100"
                  aria-label="Hapus foto"
                  @click="removePersistedGallery(g)"
                >
                  <svg class="h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                </button>
              </div>
            </div>
          </div>

          <AdminFormUpload
            v-model="galleryFiles"
            accept="image/*"
            :max-size-mb="5"
            multiple
            :max-files="12"
            preview-layout="grid"
            drop-label="Seret foto ke sini"
            hint="JPG/PNG maks 5MB, maksimal 12 foto"
            :show-existing="false"
            @error="galleryError = $event"
            @uploading="setUploaderActive('gallery', $event)"
          />
          <p v-if="galleryError" :class="errorClass" role="alert">{{ galleryError }}</p>
          <p v-else-if="galleryFiles.length" class="text-[11.5px] text-emerald-600 dark:text-emerald-400">
            {{ galleryFiles.length }} foto baru akan disimpan
          </p>
        </AdminFormPanel>

        <!-- SEO -->
        <AdminFormPanel title="SEO" :summary="`${seoScore}/100 ${seoScore >= 70 ? 'Bagus' : 'Cukup'}`">
          <div class="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-3">
            <div class="line-clamp-1 text-[12px] font-medium text-blue-700 dark:text-blue-400">{{ form.seoTitle || form.title || 'Judul berita akan tampil di sini' }}</div>
            <div class="mt-0.5 truncate text-[11px] text-emerald-700 dark:text-emerald-400">https://disdikbud.nttprov.go.id/berita/{{ slugPreview }}</div>
            <div class="mt-1 line-clamp-2 text-[11px] text-[var(--text-secondary)]">{{ form.seoDescription || form.excerpt || 'Deskripsi meta akan tampil di sini.' }}</div>
          </div>

          <AdminFormField
            label="SEO Title"
            :maxlength="60"
            :length="form.seoTitle.length"
          >
            <template #label>
              SEO Title
              <span v-if="seoTitleAuto" class="ml-1 rounded border border-emerald-200 bg-emerald-50 px-1 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-emerald-600 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">auto</span>
            </template>
            <AdminFormInput v-model="form.seoTitle" maxlength="60" placeholder="Auto dari judul" @input="seoTitleAuto = false" />
            <AdminFormButton
              variant="ghost"
              size="sm"
              class="mt-1 h-auto px-0 text-[10.5px] text-[var(--text-muted)] underline underline-offset-2 hover:bg-transparent"
              :disabled="!form.title.trim()"
              @click="regenerateSeoTitle"
            >
              Ambil dari judul
            </AdminFormButton>
          </AdminFormField>

          <AdminFormField
            label="Meta Description"
            :maxlength="160"
            :length="form.seoDescription.length"
          >
            <template #label>
              Meta Description
              <span v-if="seoDescriptionAuto" class="ml-1 rounded border border-emerald-200 bg-emerald-50 px-1 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-emerald-600 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">auto</span>
            </template>
            <AdminFormTextarea
              v-model="form.seoDescription"
              :rows="3"
              maxlength="160"
              placeholder="Auto dari excerpt"
              @input="seoDescriptionAuto = false"
            />
            <AdminFormButton
              variant="ghost"
              size="sm"
              class="mt-1 h-auto px-0 text-[10.5px] text-[var(--text-muted)] underline underline-offset-2 hover:bg-transparent"
              :disabled="!form.excerpt.trim()"
              @click="regenerateSeoDescription"
            >
              Ambil dari ringkasan
            </AdminFormButton>
          </AdminFormField>

          <AdminFormField label="Focus Keyword">
            <AdminFormInput v-model="form.focusKeyword" placeholder="contoh: festival flobamorata" />
          </AdminFormField>
        </AdminFormPanel>

        <!-- Lanjutan -->
        <AdminFormPanel title="Lanjutan" :summary="templateLabel">
          <template #icon>
            <svg class="h-[14px] w-[14px] text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </template>

          <AdminFormField label="Template">
            <AdminFormSelect v-model="form.template">
              <option value="default">Default</option>
              <option value="full-width">Full Width</option>
              <option value="no-sidebar">Tanpa Sidebar</option>
            </AdminFormSelect>
          </AdminFormField>

          <AdminFormField
            label="Lampiran Dokumen (PDF Edaran)"
            hint="Maks. 5 file, 5MB/file."
          >
            <div v-if="persistedAttachments.length" class="mb-2 space-y-2">
              <div
                v-for="a in persistedAttachments.filter(a => !removedAttachmentIds.has(a.id ?? -1))"
                :key="a.id || a.fileId"
                class="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12.5px] dark:border-emerald-500/20 dark:bg-emerald-500/10"
              >
                <a :href="`/api/media/${a.fileId}?download=1`" target="_blank" class="truncate text-emerald-700 hover:underline dark:text-emerald-400">{{ a.name }}</a>
                <AdminFormButton variant="ghost" size="sm" class="h-auto px-0 text-emerald-600 hover:bg-transparent hover:text-red-500 dark:text-emerald-400" @click="removeAttachmentPersisted(a)">Hapus</AdminFormButton>
              </div>
            </div>

            <AdminFormUpload
              v-model="attachments"
              accept="application/pdf"
              :max-size-mb="5"
              multiple
              :max-files="5"
              drop-label="Upload PDF"
              hint="Maks. 5 file, 5MB/file"
              :show-existing="false"
              @error="attachmentError = $event"
              @uploading="setUploaderActive('attachment', $event)"
            />
            <p v-if="attachmentError" :class="errorClass" role="alert">{{ attachmentError }}</p>
            <p v-else-if="attachments.length" class="mt-1 text-[11.5px] text-emerald-600 dark:text-emerald-400">
              {{ attachments.length }} lampiran baru akan disimpan
            </p>
          </AdminFormField>

          <AdminFormField label="Sumber Berita">
            <AdminFormInput v-model="form.source" />
          </AdminFormField>

          <AdminFormCheckbox
            v-model="form.isBreaking"
            label="Breaking News / Penting"
            description="Tampilkan badge merah di website publik dan push notif"
          />
        </AdminFormPanel>

        <!-- Tips -->
        <AdminFormPanel title="Tips Menulis" summary="Panduan singkat">
          <template #icon>
            <svg class="h-[14px] w-[14px] text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M9 18h6" />
              <path d="M10 22h4" />
              <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
            </svg>
          </template>
          <ul class="space-y-1.5 text-[12.5px] text-[var(--text-secondary)]">
            <li class="flex gap-2"><span class="text-emerald-600 dark:text-emerald-400">•</span> Gunakan judul aktif &amp; jelas — hindari jargon birokrasi</li>
            <li class="flex gap-2"><span class="text-emerald-600 dark:text-emerald-400">•</span> Lead 1 paragraf harus menjawab 5W+1H</li>
            <li class="flex gap-2"><span class="text-emerald-600 dark:text-emerald-400">•</span> Sertakan data &amp; kutipan pejabat terkait</li>
            <li class="flex gap-2"><span class="text-emerald-600 dark:text-emerald-400">•</span> Gambar harus berizin &amp; beresolusi tinggi</li>
          </ul>
        </AdminFormPanel>
      </aside>
    </div>

    <!-- Preview modal: shell `AdminModal` menangani fokus, Escape, dan scroll lock -->
    <AdminModal
      ref="previewModal"
      :title="previewOpen ? 'Pratinjau Berita' : ''"
      size="xl"
      body-class="space-y-0"
      @close="previewOpen = false"
    >
      <template v-if="previewOpen">
        <img v-if="coverPreview" :src="coverPreview" alt="cover" class="mb-5 h-56 w-full rounded-xl object-cover">
        <h1 class="text-[26px] font-bold leading-tight tracking-tight text-[var(--text)]">{{ form.title || 'Judul berita belum diisi' }}</h1>
        <p v-if="form.excerpt" class="mt-3 text-[14.5px] leading-relaxed text-[var(--text-secondary)]">{{ form.excerpt }}</p>
        <div class="mt-4 border-b border-[var(--border)] pb-4 text-[12.5px] text-[var(--text-muted)]">
          {{ authorName }} · {{ todayLabel }}
          <span v-if="tags.length" class="ml-2">
            <span v-for="t in tags" :key="t" class="mr-1">#{{ t }}</span>
          </span>
        </div>
        <div class="prose-preview mt-5 text-[var(--text)]" v-html="form.content || '<p>Konten belum diisi.</p>'"></div>
      </template>
    </AdminModal>
  </div>
</template>

<script setup lang="ts">
import { excerptFromHtml, seoTitleFromTitle, seoDescriptionFromExcerpt } from '#shared/utils/excerpt'
import { errorClass, hintClass } from '~/utils/form-styles'
import type { OptionCard, UploadedFile } from '~/utils/form-styles'

// Aksi destruktif (hapus) milik header halaman shell, bukan form: lihat
// `pages/admin/berita/[id]/edit.vue`. Form hanya berisi field.
const props = withDefaults(defineProps<{
  initial?: any
  error?: string
}>(), {
  initial: () => ({}),
  error: '',
})

const emit = defineEmits<{
  (e: 'submit', payload: any): void
  /** Status publikasi terkini, dipancarkan setiap dropdown Status berubah. */
  (e: 'update:status', status: string): void
}>()

// Editor teks kaya bersama (tiket 07). Konfigurasi CKEditor dan adaptor unggah
// kini hanya ada di `AdminFormRichText`.
const editorRef = ref<{
  insertBlock: (html: string) => void
  insertImage: (url?: string) => void
  setLink: (url?: string) => void
  command: (name: string, args?: unknown) => void
  getEditor: () => any
} | null>(null)

const coverUploader = ref<{ reset: () => void } | null>(null)
const coverUploads = ref<UploadedFile[]>([])

// Melacak apakah ada unggahan yang sedang berlangsung (gambar utama, lampiran,
// galeri, atau gambar di dalam editor). Editor melaporkan statusnya sendiri;
// `AdminFormUpload` mengirim event `uploading` untuk ketiga unggahan lainnya.
const uploading = ref(false)
const activeUploaders = reactive<Record<string, boolean>>({})
const editorUploading = ref(false)

function syncUploading() {
  uploading.value = editorUploading.value || Object.values(activeUploaders).some(Boolean)
}

function setUploaderActive(key: string, active: boolean) {
  activeUploaders[key] = active
  syncUploading()
}

function onEditorUploading(active: boolean) {
  editorUploading.value = active
  syncUploading()
}

// Tanpa top-level await: useFetch tetap ikut SSR via Suspense, tapi setup
// tetap sinkron agar template ref menangkap public instance yang sudah
// ter-expose (defineExpose) — mencegah race ref pada async setup.
const { data: kategoriData } = useFetch('/api/kategori')
const { data: meData } = useFetch('/api/auth/me')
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
const coverPreview = ref('')
const coverError = ref('')
const attachments = ref<UploadedFile[]>([])
const persistedAttachments = ref<{ id?: number; fileId: string; name: string; size?: number; mimeType?: string }[]>([])
const removedAttachmentIds = ref<Set<number>>(new Set())
const attachmentError = ref('')
const galleryFiles = ref<UploadedFile[]>([])
const persistedGallery = ref<{ id?: number; fileId: string; name: string; size?: number }[]>([])
const removedGalleryIds = ref<Set<number>>(new Set())
const galleryError = ref('')
const galeriOpen = ref(false)
const extraCategoriesOpen = ref(false)
const previewOpen = ref(false)
const hasPassword = ref(false)
const excerptAuto = ref(false)
const seoTitleAuto = ref(false)
const seoDescriptionAuto = ref(false)

const categoryOptions = computed<OptionCard[]>(() => kategoris.value.map(k => ({
  value: k.id,
  title: k.name,
  description: `${categoryCount(k)} berita · ${categoryDesc(k)}`,
  icon: categoryIcon(k),
})))

const slugPreview = computed(() => (form.title || 'judul-berita-anda').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
const galleryCount = computed(() => persistedGallery.value.filter((g) => !removedGalleryIds.value.has(g.id ?? -1)).length + galleryFiles.value.length)
const wordCount = computed(() => (form.content.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length))
const readTime = computed(() => Math.max(1, Math.ceil(wordCount.value / 200)))

/**
 * Autosave lokal. Sebelumnya label "Draft tersimpan otomatis" tidak pernah
 * disertai penyimpanan apa pun; composable ini menyimpan snapshot ke
 * `localStorage` dan menawarkan pemulihan saat form dibuka kembali.
 */
// Judul memakai textarea autoheight Preline; composable menutup dua celah
// plugin (perubahan programatik & resize viewport).
const titleRef = ref<HTMLTextAreaElement | null>(null)
useTextareaAutoHeight(titleRef, () => form.title)

const draft = useDraftAutosave({
  key: () => (props.initial?.id ? String(props.initial.id) : 'new'),
  snapshot: () => ({
    title: form.title,
    excerpt: form.excerpt,
    content: form.content,
    status: form.status,
    visibility: form.visibility,
    template: form.template,
    source: form.source,
    isBreaking: form.isBreaking,
    allowComments: form.allowComments,
    isHeadline: form.isHeadline,
    coverIsSlider: form.coverIsSlider,
    scheduledAt: form.scheduledAt,
    seoTitle: form.seoTitle,
    seoDescription: form.seoDescription,
    focusKeyword: form.focusKeyword,
    coverImageId: form.coverImageId,
    categoryId: primaryCategoryId.value,
    categoryIds: selectedCategories.value,
    tags: tags.value,
  }),
  onRestore: (data) => {
    Object.assign(form, {
      title: data.title ?? '',
      excerpt: data.excerpt ?? '',
      content: data.content ?? '',
      status: data.status ?? 'draft',
      visibility: data.visibility ?? 'public',
      template: data.template ?? 'default',
      source: data.source ?? 'Humas Disdikbud NTT',
      isBreaking: !!data.isBreaking,
      allowComments: data.allowComments !== false,
      isHeadline: !!data.isHeadline,
      coverIsSlider: !!data.coverIsSlider,
      scheduledAt: data.scheduledAt ?? '',
      seoTitle: data.seoTitle ?? '',
      seoDescription: data.seoDescription ?? '',
      focusKeyword: data.focusKeyword ?? '',
      coverImageId: data.coverImageId ?? null,
    })
    primaryCategoryId.value = data.categoryId ?? null
    selectedCategories.value = Array.isArray(data.categoryIds) ? [...data.categoryIds] : []
    tags.value = Array.isArray(data.tags) ? [...data.tags] : []
    if (data.coverImageId) coverPreview.value = `/api/media/${data.coverImageId}`
  },
})

const draftTime = computed(() => {
  const at = draft.draftSavedAt.value
  return at ? at.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : ''
})

/** Status indikator simpan yang ditampilkan di sticky bar halaman. */
const saveState = computed<{ label: string, tone: 'idle' | 'pending' | 'saved' }>(() => {
  if (draft.saving.value) return { label: 'Menyimpan…', tone: 'pending' }
  if (draft.isDirty.value) return { label: 'Belum disimpan', tone: 'idle' }
  const at = draft.savedAt.value
  if (at) {
    return {
      label: `Tersimpan lokal pukul ${at.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`,
      tone: 'saved',
    }
  }
  return { label: 'Belum disimpan', tone: 'idle' }
})

const todayLabel = computed(() => new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }))
const scheduleLabel = computed(() => {
  if (!form.scheduledAt) return 'Terbit: Segera'
  const d = new Date(form.scheduledAt)
  if (isNaN(d.getTime())) return 'Terbit: Segera'
  return 'Terbit: ' + d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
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

/**
 * Ringkasan nilai untuk panel tertutup (meta box WordPress). Dengan begitu
 * informasi penting tetap terbaca tanpa membuka panel.
 */
const publishSummary = computed(() => {
  const status = form.status === 'published' ? 'Published' : form.status === 'pending' ? 'Menunggu review' : 'Draft'
  const visibility = form.visibility === 'public' ? 'Public' : form.visibility === 'private' ? 'Private' : 'Password'
  return `${status} · ${visibility}`
})
const categorySummary = computed(() => {
  const primary = kategoris.value.find((k: any) => k.id === primaryCategoryId.value)
  const extra = selectedCategories.value.length
  if (!primary) return extra ? `${extra} kategori tambahan` : 'Belum dipilih'
  return extra ? `${primary.name} +${extra}` : primary.name
})
const tagSummary = computed(() => (tags.value.length ? `${tags.value.length} tag` : 'Belum ada tag'))
const templateLabel = computed(() => {
  if (form.template === 'full-width') return 'Full Width'
  if (form.template === 'no-sidebar') return 'Tanpa Sidebar'
  return 'Default'
})

const CATEGORY_ICONS: Record<string, string> = {
  pendidikan: '🎓', kebudayaan: '🎭', pengumuman: '📢', kegiatan: '📅',
  informasi: 'ℹ️', prev: '📰', opini: '✍️', prestasi: '🏆', beasiswa: '💰',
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
  return '📁'
}
function categoryDesc(k: any) {
  const key = String(k?.slug || k?.name || '').toLowerCase()
  for (const [k2, v] of Object.entries(CATEGORY_DESCS)) if (key.includes(k2)) return v
  return k?.name || 'Kategori berita'
}
const DOT_COLORS = ['bg-blue-500', 'bg-orange-500', 'bg-red-500', 'bg-violet-500', 'bg-green-500', 'bg-[var(--text-muted)]', 'bg-yellow-500', 'bg-cyan-500']
function dotColor(i: number) {
  return DOT_COLORS[i % DOT_COLORS.length]
}
/**
 * Jumlah berita per kategori. `/api/kategori` sudah menghitungnya lewat
 * subquery `COUNT(*)`, jadi tidak perlu lagi fetch 500 baris berita hanya
 * untuk menghitung di klien.
 */
function categoryCount(k: any) {
  const n = Number(k?.count ?? 0)
  return Number.isFinite(n) ? n : 0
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
  // Hidrasi server bukan "ketikan pengguna": jadikan kondisi ini baseline agar
  // membuka halaman edit tidak langsung menulis draft lokal palsu.
  draft.markClean()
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

function insertBlock(html: string) {
  editorRef.value?.insertBlock(html)
}
function insertImageBlock() {
  editorRef.value?.insertImage()
}

// --- Gambar utama ---
// Pratinjau lokal instan saat berkas dipilih, lalu URL permanen setelah unggah
// selesai. `AdminFormUpload` yang menangani Preline dan progresnya.
let coverObjectUrl: string | null = null

function revokeCoverObjectUrl() {
  if (coverObjectUrl) {
    try { URL.revokeObjectURL(coverObjectUrl) } catch {}
    coverObjectUrl = null
  }
}

function setCoverPreviewFromFile(file: File) {
  revokeCoverObjectUrl()
  try {
    coverObjectUrl = URL.createObjectURL(file)
    coverPreview.value = coverObjectUrl
    coverError.value = ''
  } catch {}
}

function applyCoverResult(raw: any) {
  if (!raw?.id) return
  form.coverImageId = String(raw.id)
  coverPreview.value = raw.imageLink || raw.thumbnail || raw.previewUrl || `/api/media/${raw.id}`
  revokeCoverObjectUrl()
  coverError.value = ''
}

function onCoverUploaded(files: UploadedFile[]) {
  const first = files[0]
  if (first) applyCoverResult(first)
}

const MAX_COVER_MB = 2

async function uploadCoverFile(file: File) {
  if (file.size > MAX_COVER_MB * 1024 * 1024) {
    coverError.value = `Gambar melebihi batas ${MAX_COVER_MB}MB`
    return
  }
  setCoverPreviewFromFile(file)
  setUploaderActive('cover', true)
  try {
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/upload', { method: 'POST', body: fd, credentials: 'include' })
    if (!res.ok) throw new Error(`Upload gagal (${res.status})`)
    applyCoverResult(await res.json())
  } catch (e: any) {
    coverError.value = e?.message || 'Upload gagal'
  } finally {
    setUploaderActive('cover', false)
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
  coverUploads.value = []
  coverUploader.value?.reset()
}

function removePersistedGallery(g: { id?: number; fileId: string }) {
  if (g.id) removedGalleryIds.value.add(g.id)
  persistedGallery.value = persistedGallery.value.filter((x) => x.fileId !== g.fileId)
}

async function removeAttachmentPersisted(a: { id?: number; fileId: string }) {
  if (a.id) removedAttachmentIds.value.add(a.id)
  persistedAttachments.value = persistedAttachments.value.filter((x) => x.fileId !== a.fileId)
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
      ...attachments.value.map((a) => ({
        fileId: String(a.id),
        name: a.name,
        size: a.size,
        mimeType: a.mimeType,
      })),
    ],
    gallery: [
      ...persistedGallery.value.filter((g) => !removedGalleryIds.value.has(g.id ?? -1)).map((g) => ({
        fileId: g.fileId,
        name: g.name,
        size: g.size,
      })),
      ...galleryFiles.value.map((g) => ({
        fileId: String(g.id),
        name: g.name,
        size: g.size,
      })),
    ],
    scheduledAt: form.scheduledAt ? new Date(form.scheduledAt).toISOString() : null,
  }
}

function submitWith(status: string) {
  form.status = status
  emit('submit', buildPayload())
}

const previewModal = ref<{ open: () => void } | null>(null)

function openPreview() {
  previewOpen.value = true
  previewModal.value?.open()
}

/** Dipanggil halaman setelah server menyimpan; draft lokal tidak diperlukan lagi. */
function clearDraft() {
  draft.clear()
}

// Badge status di sticky bar halaman harus mengikuti dropdown, bukan respons server.
watch(() => form.status, (status) => emit('update:status', status))

onMounted(() => {
  document.addEventListener('paste', onDocumentPaste)
})

onUnmounted(() => {
  if (autoFillTimer) clearTimeout(autoFillTimer)
  document.removeEventListener('paste', onDocumentPaste)
  revokeCoverObjectUrl()
})

defineExpose({ submitWith, openPreview, clearDraft, uploading, wordCount, readTime, saveState })
</script>

<style scoped>
.prose-preview :deep(h2) { font-size: 1.35rem; font-weight: 700; margin: 1.25rem 0 0.5rem; }
.prose-preview :deep(h3) { font-size: 1.15rem; font-weight: 600; margin: 1rem 0 0.5rem; }
.prose-preview :deep(p) { margin: 0.75rem 0; line-height: 1.75; }
.prose-preview :deep(img) { max-width: 100%; height: auto; border-radius: 0.75rem; }
.prose-preview :deep(ul), .prose-preview :deep(ol) { padding-left: 1.5rem; margin: 0.75rem 0; }
.prose-preview :deep(blockquote) { border-left: 3px solid var(--border); padding-left: 1rem; color: var(--text-secondary); margin: 0.75rem 0; }
</style>

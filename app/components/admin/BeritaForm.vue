<template>
  <div>
    <div class="mx-auto flex flex-col xl:flex-row gap-6">
      <!-- ============ LEFT COLUMN ============ -->
      <div class="flex-1 xl:w-[70%] min-w-0 space-y-5">
        <!-- Judul -->
        <AdminFormSection body-class="p-6 lg:p-8">
          <textarea
            v-model="form.title"
            required
            rows="2"
            placeholder="Masukkan judul berita... Contoh: Disdikbud NTT Gelar Festival Flobamorata 2026"
            class="w-full resize-none border-b border-[var(--border)] bg-transparent text-[28px] font-bold leading-tight tracking-tight text-[var(--text)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-blue-500 lg:text-[32px]"
          ></textarea>

          <div class="mt-3 flex flex-wrap items-center gap-2 text-[12px] text-[var(--text-muted)]">
            <span>Permalink:</span>
            <span class="text-[var(--text-secondary)]">disdikbud.nttprov.go.id/berita/</span>
            <span class="text-blue-600">{{ slugPreview }}</span>
            <AdminFormButton variant="ghost" size="sm" class="h-auto px-0 text-blue-600 hover:bg-transparent">Edit</AdminFormButton>
            <AdminFormButton variant="ghost" size="sm" class="h-auto px-0 text-[var(--text-muted)] hover:bg-transparent">Salin</AdminFormButton>
            <span class="ml-auto tabular-nums">{{ form.title.length }}/150</span>
          </div>
          <p :class="[hintClass, 'mt-2']">URL akan otomatis dibuat. Pastikan pendek, deskriptif, dan tanpa karakter khusus.</p>
        </AdminFormSection>

        <!-- Kategori Utama + Tag Cepat -->
        <AdminFormSection
          title="Kategori Utama"
          description="Pilih 1 yang paling relevan"
        >
          <template #icon>
            <svg class="h-4 w-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20 10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2.5a2 2 0 0 1-.8-.4l-.9-1.2A2 2 0 0 0 15 3h-2a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2Z" />
              <path d="M20 21a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2h-2.9a2 2 0 0 0-.88-.55l-.42-.85a2 2 0 0 0-.92-.6H13a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2Z" />
              <path d="M3 5a2 2 0 0 0 2 2h3" />
              <path d="M3 3v13a2 2 0 0 0 2 2h3" />
            </svg>
          </template>

          <AdminFormOptionCards
            v-model="primaryCategoryId"
            :options="categoryOptions"
          />
          <p v-if="kategoris.length > 4" :class="[hintClass, 'mt-3']">
            Pilih kategori lain ({{ kategoris.slice(4).map(k => k.name).join(', ') }})
          </p>

          <div class="mt-6 border-t border-[var(--border)] pt-5">
            <AdminFormField label="Tag Cepat" hint="Tekan Enter atau koma untuk menambah tag.">
              <AdminFormTags v-model="tags" placeholder="Tambah tag... contoh: BOS, Sumba, Tenun Ikat" />
            </AdminFormField>
          </div>
        </AdminFormSection>

        <!-- Editor -->
        <AdminFormRichText
          ref="editorRef"
          v-model="form.content"
          meta-label="Konten Berita"
          placeholder="Tulis isi berita di sini..."
          :min-height="320"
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

        <!-- Ringkasan -->
        <AdminFormSection
          title="Ringkasan / Excerpt"
          description="Ideal 120–160 karakter. Bila kosong, diambil otomatis dari paragraf awal berita."
        >
          <template #actions>
            <span v-if="excerptAuto" class="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-600 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">diisi otomatis</span>
            <AdminFormButton
              variant="secondary"
              size="sm"
              :disabled="!form.content.trim()"
              @click="regenerateExcerpt"
            >
              Ambil otomatis
            </AdminFormButton>
          </template>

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
        </AdminFormSection>

        <!-- Galeri (Opsional) -->
        <AdminFormSection
          title="Galeri Foto Kegiatan (Opsional)"
          :description="`${galleryCount} foto ditambahkan`"
        >
          <template #actions>
            <AdminFormButton variant="ghost" size="sm" :aria-expanded="galeriOpen" @click="galeriOpen = !galeriOpen">
              {{ galeriOpen ? 'Sembunyikan' : 'Tampilkan' }}
            </AdminFormButton>
          </template>

          <div v-show="galeriOpen" class="space-y-4">
            <!-- foto yang sudah tersimpan (mode edit) -->
            <div v-if="persistedGallery.length">
              <p class="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">Foto tersimpan</p>
              <div class="grid grid-cols-3 gap-2 sm:grid-cols-4">
                <div v-for="g in persistedGallery.filter(g => !removedGalleryIds.has(g.id ?? -1))" :key="g.id || g.fileId" class="group relative">
                  <img :src="`/api/media/${g.fileId}`" :alt="g.name" class="h-24 w-full rounded-lg border border-[var(--border)] object-cover">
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
          </div>
        </AdminFormSection>

        <!-- Action bar -->
        <AdminFormSection body-class="flex flex-wrap items-center justify-between gap-3 p-4">
          <div class="flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
            <div class="h-2 w-2 animate-pulse rounded-full bg-emerald-500"></div>
            {{ autosaveText }}
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <AdminFormButton v-if="canDelete" variant="ghost" class="text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10" @click="emit('delete')">
              Hapus Draft
            </AdminFormButton>
            <AdminFormButton variant="secondary" :disabled="loading || uploading" @click="submitWith('draft')">
              Simpan Draft
            </AdminFormButton>
            <AdminFormButton variant="secondary" @click="openPreview">
              <template #icon>
                <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </template>
              Pratinjau
            </AdminFormButton>
            <AdminFormButton
              v-if="!isPenulis"
              :loading="loading"
              :disabled="uploading"
              @click="submitWith('published')"
            >
              {{ publishLabel }}
            </AdminFormButton>
            <AdminFormButton
              v-else
              :loading="loading"
              :disabled="uploading"
              variant="warning"
              @click="submitWith('pending')"
            >
              Ajukan Review
            </AdminFormButton>
            <span v-if="uploading" class="flex items-center gap-1.5 text-[12px] text-blue-600">
              <svg class="h-3 w-3 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z" />
              </svg>
              Mengunggah gambar...
            </span>
          </div>
        </AdminFormSection>

        <p v-if="error" class="text-sm text-red-600" role="alert">{{ error }}</p>
      </div>

      <!-- ============ RIGHT COLUMN ============ -->
      <div class="xl:w-[360px] shrink-0">
        <div class="sticky top-[80px] space-y-4">

          <!-- Publikasi -->
          <AdminFormSection>
            <template #header>
              <div class="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 p-4 text-white">
                <div class="flex h-7 w-7 items-center justify-center rounded-lg bg-[rgb(255_255_255_/_0.2)]">
                  <svg class="h-[14px] w-[14px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                    <path d="M2 12h20" />
                  </svg>
                </div>
                <span class="text-[13px] font-semibold">Publikasi</span>
                <span class="ml-auto rounded-full bg-[rgb(255_255_255_/_0.2)] px-2 py-0.5 text-[11px]">Wajib isi</span>
              </div>
            </template>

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

            <AdminFormField label="Penulis">
              <div class="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2.5">
                <div class="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">{{ authorInitials }}</div>
                <span class="flex-1 truncate text-[13px] text-[var(--text)]">{{ authorName }}</span>
              </div>
            </AdminFormField>

            <div class="space-y-2 border-t border-[var(--border)] pt-2">
              <AdminFormCheckbox v-model="form.allowComments" label="Izinkan komentar" />
              <AdminFormCheckbox v-if="!isPenulis" v-model="form.isHeadline" label="Tampilkan di headline / berita utama" />
            </div>

            <AdminFormButton
              v-if="!isPenulis"
              block
              :loading="loading"
              :disabled="uploading"
              @click="submitWith('published')"
            >
              {{ publishLabel }}
            </AdminFormButton>
            <AdminFormButton
              v-else
              block
              :loading="loading"
              :disabled="uploading"
              variant="warning"
              @click="submitWith('pending')"
            >
              Ajukan Review
            </AdminFormButton>
          </AdminFormSection>

          <!-- Gambar Utama / Thumbnail -->
          <AdminFormSection title="Gambar Utama / Thumbnail">
            <template #icon>
              <svg class="h-[14px] w-[14px] text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                <circle cx="9" cy="9" r="2" />
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
              </svg>
            </template>

            <div v-if="coverPreview" class="relative">
              <img :src="coverPreview" alt="cover" class="h-40 w-full rounded-lg border border-[var(--border)] object-cover" @error="onCoverImgError">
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
          </AdminFormSection>

          <!-- Kategori Detail -->
          <AdminFormSection title="Kategori Detail">
            <template #icon>
              <svg class="h-[14px] w-[14px] text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M20 10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2.5a2 2 0 0 1-.8-.4l-.9-1.2A2 2 0 0 0 15 3h-2a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2Z" />
                <path d="M20 21a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2h-2.9a2 2 0 0 0-.88-.55l-.42-.85a2 2 0 0 0-.92-.6H13a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2Z" />
                <path d="M3 5a2 2 0 0 0 2 2h3" />
                <path d="M3 3v13a2 2 0 0 0 2 2h3" />
              </svg>
            </template>

            <div class="space-y-2">
              <div v-for="(k, i) in kategoris" :key="k.id" class="flex items-center justify-between gap-2 rounded-lg p-2 hover:bg-[var(--surface-2)]">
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
            </div>

            <NuxtLink to="/admin/kategori" class="mt-3 inline-flex items-center gap-1 text-[12.5px] text-blue-600 hover:underline">
              <svg class="h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 12h14M12 5v14" />
              </svg>
              Tambah Kategori Baru
            </NuxtLink>
          </AdminFormSection>

          <!-- SEO & Preview -->
          <AdminFormSection>
            <template #header>
              <div class="flex items-center justify-between gap-2 border-b border-[var(--border)] px-5 py-4">
                <h3 class="flex items-center gap-2 text-[14px] font-semibold text-[var(--text)]">
                  <svg class="h-[14px] w-[14px] text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                    <path d="M2 12h20" />
                  </svg>
                  SEO &amp; Preview
                </h3>
                <span
                  class="rounded-full px-2 py-1 text-[11px] font-semibold"
                  :class="seoScore >= 70
                    ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400'
                    : 'border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400'"
                >
                  {{ seoScore }}/100 {{ seoScore >= 70 ? 'Bagus' : 'Cukup' }}
                </span>
              </div>
            </template>

            <div class="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3">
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
          </AdminFormSection>

          <!-- Pengaturan Lanjutan -->
          <AdminFormSection title="Pengaturan Lanjutan">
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
                  <AdminFormButton variant="ghost" size="sm" class="h-auto px-0 text-emerald-600 hover:bg-transparent hover:text-red-500" @click="removeAttachmentPersisted(a)">Hapus</AdminFormButton>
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
          </AdminFormSection>

          <!-- Tips -->
          <AdminFormSection
            title="Tips Menulis Berita Pemerintah"
            body-class="px-5 py-4"
            class="bg-[var(--surface-2)]"
          >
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
          </AdminFormSection>
        </div>
      </div>
    </div>

    <!-- Preview modal -->
    <div v-if="previewOpen" class="fixed inset-0 z-[95] flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/60" @click="previewOpen = false"></div>
      <div class="relative max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
        <div class="sticky top-0 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-6 py-3">
          <h3 class="text-[15px] font-semibold text-[var(--text)]">Pratinjau Berita</h3>
          <button type="button" class="text-[var(--text-muted)] hover:text-[var(--text)]" aria-label="Tutup" @click="previewOpen = false">
            <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>
        <div class="p-6">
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
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { excerptFromHtml, seoTitleFromTitle, seoDescriptionFromExcerpt } from '#shared/utils/excerpt'
import { errorClass, hintClass } from '~/utils/form-styles'
import type { OptionCard, UploadedFile } from '~/utils/form-styles'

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
const previewOpen = ref(false)
const hasPassword = ref(false)
const lastSaved = ref<Date | null>(null)
const excerptAuto = ref(false)
const seoTitleAuto = ref(false)
const seoDescriptionAuto = ref(false)

const categoryOptions = computed<OptionCard[]>(() => kategoris.value.map(k => ({
  value: k.id,
  title: k.name,
  description: categoryDesc(k),
  icon: categoryIcon(k),
})))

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
  lastSaved.value = new Date()
  emit('submit', buildPayload())
}

function openPreview() {
  previewOpen.value = true
}

onMounted(() => {
  document.addEventListener('paste', onDocumentPaste)
})

onUnmounted(() => {
  if (autoFillTimer) clearTimeout(autoFillTimer)
  document.removeEventListener('paste', onDocumentPaste)
  revokeCoverObjectUrl()
})

defineExpose({ submitWith, openPreview, uploading, wordCount, readTime })
</script>

<style scoped>
.prose-preview :deep(h2) { font-size: 1.35rem; font-weight: 700; margin: 1.25rem 0 0.5rem; }
.prose-preview :deep(h3) { font-size: 1.15rem; font-weight: 600; margin: 1rem 0 0.5rem; }
.prose-preview :deep(p) { margin: 0.75rem 0; line-height: 1.75; }
.prose-preview :deep(img) { max-width: 100%; height: auto; border-radius: 0.75rem; }
.prose-preview :deep(ul), .prose-preview :deep(ol) { padding-left: 1.5rem; margin: 0.75rem 0; }
.prose-preview :deep(blockquote) { border-left: 3px solid var(--border); padding-left: 1rem; color: var(--text-secondary); margin: 0.75rem 0; }
</style>

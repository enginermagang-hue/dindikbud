<template>
  <div class="space-y-6 pb-20">
    <!-- Toast notification -->
    <div v-if="showToast" class="fixed bottom-6 right-6 z-50 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl shadow-lg text-sm flex items-center gap-2 transition-all duration-300">
      <svg class="w-4 h-4 text-emerald-600" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
      {{ toastMessage }}
    </div>

    <!-- Breadcrumb -->
    <div class="flex items-center gap-2 text-[12.5px] mb-4">
      <span class="text-[var(--text-muted)]">Admin</span>
      <svg class="w-3.5 h-3.5 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
      <span class="text-[var(--text-muted)]">Pengaturan</span>
      <svg class="w-3.5 h-3.5 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>
      <span class="font-medium text-[var(--text)]">Profil Dinas</span>
    </div>

    <!-- Header row -->
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-2">
      <div class="min-w-0">
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight leading-tight">Pengaturan Profil Dinas</h1>
        <p class="text-[13.5px] text-[var(--text-secondary)] mt-1.5">
          Kelola identitas resmi Dinas Pendidikan dan Kebudayaan Provinsi NTT yang tampil di website publik — Terakhir diupdate
          <span class="font-medium text-[var(--text)]">{{ lastUpdated }}</span> oleh
          <span class="font-medium text-[var(--text)]">{{ updatedBy }}</span>
        </p>
        <div class="flex items-center gap-3 mt-2 text-[12px] text-[var(--text-muted)]">
          <span class="inline-flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
            Autosave aktif
          </span>
          <span>•</span>
          <span>{{ lastDraftSaved }}</span>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-2 shrink-0">
        <button type="button" class="h-9 px-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[13px] font-medium flex items-center gap-2 hover:bg-[var(--surface-2)] shadow-sm" @click="openPreview">
          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>
          Pratinjau di Website
        </button>
        <button type="button" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold flex items-center gap-1.5 hover:bg-blue-700 shadow-[0_4px_12px_-4px_rgba(37,99,235,0.5)] disabled:opacity-50 disabled:cursor-not-allowed" :disabled="saving" @click="saveAll">
          <svg v-if="saving" class="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
          <svg v-else class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 0-2-2V5a2 2 0 0 0 2-2h11l5 5v11a2 2 0 0 0-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
          {{ saving ? 'Menyimpan...' : 'Simpan Semua' }}
        </button>
      </div>
    </div>

    <!-- Info banner -->
    <div class="rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 px-4 py-3 flex items-start gap-3">
      <svg class="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12.01" y1="8" y2="8"/></svg>
      <div class="text-[13px]">
        <span class="font-semibold text-blue-900 dark:text-blue-300">Info publik:</span>
        <span class="text-blue-800 dark:text-blue-200"> Perubahan di halaman ini akan langsung tampil di halaman Profil di website publik setelah disimpan. Pastikan data sudah sesuai dengan Pergub terbaru dan SK mutasi terakhir.</span>
      </div>
    </div>

    <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

    <!-- 3-column layout -->
    <div class="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
      <!-- LEFT: Navigation sidebar -->
      

      <div class="min-w-0">
        <!-- MIDDLE: Form content -->
        <!-- Section selector -->
        <div class="mb-4">
          <label class="block text-[12px] font-medium text-[var(--text-muted)] mb-1.5">Bagian Pengaturan</label>
          <select v-model="activeTab" class="w-full max-w-full h-10 px-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[13px] font-medium focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
            <option v-for="item in navItems" :key="item.key" :value="item.key">
              {{ item.number }}. {{ item.label }} — {{ item.desc }}
            </option>
          </select>
        </div>

        <main class="min-w-0">
          <!-- Section 1: Informasi Umum -->
          <div v-show="activeTab === 'umum'" class="space-y-6">
            <!-- Logo Dinas -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <h3 class="text-[14px] font-semibold">Logo Dinas</h3>
                    <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">Logo resmi akan tampil di header website, kop surat, dan favicon. Gunakan PNG transparan.</p>
                  </div>
                  <span class="inline-flex items-center gap-1.5 text-[11.5px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                    <svg class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    Terverifikasi
                  </span>
                </div>
              </div>
              <div class="p-5">
                <div class="grid grid-cols-1 md:grid-cols-[1fr_280px] gap-6">
                  <!-- Logo preview + variants -->
                  <div class="space-y-4">
                    <div class="flex items-start gap-4">
                      <div class="w-24 h-24 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center shrink-0 overflow-hidden">
                        <img v-if="umum.logo_url" :src="umum.logo_url" alt="Logo" class="w-full h-full object-contain p-2" />
                        <div v-else class="text-[20px] font-bold text-blue-600">NTT</div>
                      </div>
                      <div class="flex-1 min-w-0">
                        <div class="text-[14px] font-semibold">Logo Utama</div>
                        <p class="text-[12px] text-[var(--text-muted)] mt-0.5">PNG transparan, max 2MB, 500×500px. Background putih akan otomatis dihapus.</p>
                        <div class="flex items-center gap-2 mt-3">
                          <input ref="logoFileInput" type="file" accept="image/*" class="hidden" @change="onLogoFileSelect" />
                          <button type="button" class="h-8 px-3 rounded-lg bg-blue-600 text-white text-[12.5px] font-medium flex items-center gap-1.5 hover:bg-blue-700 disabled:opacity-50" :disabled="uploadingLogo" @click="triggerLogoUpload">
                            <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                            {{ uploadingLogo ? 'Mengupload...' : 'Upload Logo Baru' }}
                          </button>
                          <button type="button" class="h-8 px-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)]" @click="umum.logo_url = ''">Hapus</button>
                        </div>
                      </div>
                    </div>
                    <div class="grid grid-cols-3 gap-3 mt-4">
                      <div class="rounded-xl bg-[var(--surface-2)] border border-[var(--border)] p-3 text-center">
                        <div class="w-10 h-10 rounded-lg bg-[var(--surface)] border border-[var(--border)] mx-auto flex items-center justify-center text-[11px] font-bold text-[var(--text-muted)]">32</div>
                        <div class="text-[11.5px] font-medium mt-2">Favicon 32×32</div>
                      </div>
                      <div class="rounded-xl bg-[var(--surface-2)] border border-[var(--border)] p-3 text-center">
                        <div class="w-10 h-10 rounded-lg bg-slate-900 mx-auto flex items-center justify-center text-[11px] font-bold text-white">putih</div>
                        <div class="text-[11.5px] font-medium mt-2">Logo Putih (header gelap)</div>
                      </div>
                      <div class="rounded-xl bg-[var(--surface-2)] border border-[var(--border)] p-3 text-center">
                        <div class="w-10 h-10 rounded-lg bg-[var(--surface)] border border-[var(--border)] mx-auto flex items-center justify-center text-[11px] font-bold text-[var(--text-muted)]">horiz</div>
                        <div class="text-[11.5px] font-medium mt-2">Logo Horizontal (kop surat)</div>
                      </div>
                    </div>
                  </div>
                  <!-- Persyaratan Logo + Preview di Header -->
                  <div class="space-y-4">
                    <div class="rounded-xl bg-[var(--surface-2)] border border-[var(--border)] p-4">
                      <div class="flex items-center gap-2 mb-2">
                        <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12.01" y1="8" y2="8"/></svg>
                        <span class="text-[12.5px] font-semibold">Persyaratan Logo</span>
                      </div>
                      <ul class="space-y-1.5 text-[12px] text-[var(--text-secondary)]">
                        <li class="flex items-start gap-2"><span class="text-[var(--text-muted)] mt-0.5">•</span>Format PNG dengan transparansi</li>
                        <li class="flex items-start gap-2"><span class="text-[var(--text-muted)] mt-0.5">•</span>Resolusi minimal 500×500px</li>
                        <li class="flex items-start gap-2"><span class="text-[var(--text-muted)] mt-0.5">•</span>Ukuran file maksimal 2MB</li>
                        <li class="flex items-start gap-2"><span class="text-[var(--text-muted)] mt-0.5">•</span>Rasio 1:1 (kotak)</li>
                      </ul>
                    </div>
                    <div class="rounded-xl bg-[var(--surface-2)] border border-[var(--border)] p-4">
                      <div class="text-[12.5px] font-semibold mb-2">Preview di Header</div>
                      <div class="bg-[var(--surface)] rounded-lg border border-[var(--border)] px-3 py-2 flex items-center gap-2.5">
                        <div class="w-8 h-8 rounded-lg bg-transparent flex items-center justify-center text-[var(--text-muted)] text-[10px] font-bold shrink-0 overflow-hidden">
                          <img v-if="umum.logo_url" :src="umum.logo_url" class="w-full h-full object-contain" />
                          <span v-else>NTT</span>
                        </div>
                        <div class="min-w-0">
                          <div class="text-[12px] font-semibold truncate">{{ umum.singkatan || 'DISDIKBUD NTT' }}</div>
                          <div class="text-[10px] text-[var(--text-muted)] truncate">{{ umum.tagline || 'Cerdas Berbudaya' }}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Logo URL input -->
                <div class="mt-5">
                  <label class="block text-[12.5px] font-medium mb-1.5">Logo Dinas (URL gambar)</label>
                  <input v-model="umum.logo_url" type="url" placeholder="https://..."
                    class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
                </div>
              </div>
            </div>

            <!-- Identitas Resmi -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <h3 class="text-[14px] font-semibold">Identitas Resmi</h3>
              </div>
              <div class="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="sm:col-span-2">
                  <label class="block text-[12.5px] font-medium mb-1.5">Nama Resmi Dinas</label>
                  <input v-model="umum.nama_resmi" type="text" placeholder="Dinas Pendidikan dan Kebudayaan Provinsi Nusa Tenggara Timur"
                    class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
                  <p class="text-[11px] text-[var(--text-muted)] mt-1">Sesuai Pergub NTT No. 45/2023</p>
                </div>
                <div>
                  <label class="block text-[12.5px] font-medium mb-1.5">Singkatan</label>
                  <input v-model="umum.singkatan" type="text" placeholder="Disdikbud NTT"
                    class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
                </div>
                <div>
                  <label class="block text-[12.5px] font-medium mb-1.5">Tahun Berdiri</label>
                  <input v-model.number="umum.tahun_berdiri" type="number" placeholder="1958"
                    class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
                </div>
                <div class="sm:col-span-2">
                  <label class="block text-[12.5px] font-medium mb-1.5">Slogan / Tagline</label>
                  <input v-model="umum.tagline" type="text" placeholder="Cerdas Berbudaya, NTT Maju Sejahtera"
                    class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
                  <div class="text-[11px] text-[var(--text-muted)] mt-1 text-right">{{ (umum.tagline || '').length }} / 80</div>
                </div>
                <div class="sm:col-span-2">
                  <label class="block text-[12.5px] font-medium mb-1.5">Deskripsi Singkat (untuk footer website)</label>
                  <textarea v-model="umum.deskripsi_pendek" rows="3" placeholder="Deskripsi singkat dinas..."
                    class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-y"></textarea>
                  <div class="flex items-center justify-between text-[11px] mt-1">
                    <span class="text-[var(--text-muted)]">{{ (umum.deskripsi_pendek || '').length }} karakter</span>
                    <span class="text-[var(--text-muted)]">Ideal 150-200 karakter</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Section 2: Visi & Misi -->
          <div v-show="activeTab === 'visi'" class="space-y-6">
            <!-- Visi Dinas -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <h3 class="text-[14px] font-semibold">Visi Dinas</h3>
                <p class="text-[12px] text-[var(--text-muted)] mt-0.5">Rumusan visi harus selaras dengan RPJMD Provinsi NTT 2025-2030</p>
              </div>
              <div class="p-5 space-y-3">
                <AdminRichTextEditor v-model="profil.visi" />
                <div class="flex items-center justify-between text-[11.5px]">
                  <span class="text-[var(--text-muted)]">{{ stripHtml(profil.visi).length }} / 500</span>
                </div>
                <p class="text-[11.5px] text-[var(--text-muted)]">
                  <strong>Tips visi yang baik:</strong> Singkat, inspiratif, berorientasi masa depan, mencerminkan jati diri NTT (cerdas & berbudaya), mudah diingat masyarakat.
                </p>
              </div>
            </div>

            <!-- Misi Dinas -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
                <h3 class="text-[14px] font-semibold">Misi Dinas ({{ misiList.length }})</h3>
                <button type="button" class="h-8 px-3 rounded-lg bg-blue-600 text-white text-[12.5px] font-medium flex items-center gap-1.5 hover:bg-blue-700"
                  @click="misiList.push('')">
                  + Tambah Misi
                </button>
              </div>
              <div class="p-5 space-y-3" ref="misiListEl">
                <div v-for="(misi, idx) in misiList" :key="idx" class="flex items-start gap-3 misi-item">
                  <span class="misi-drag-handle w-7 h-7 rounded-full bg-blue-600 text-white text-[12px] font-bold flex items-center justify-center shrink-0 mt-1 cursor-grab active:cursor-grabbing">{{ idx + 1 }}</span>
                  <textarea v-model="misiList[idx]" rows="2" placeholder="Tulis misi..."
                    class="flex-1 px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-y"></textarea>
                  <div class="flex items-center gap-1 shrink-0 mt-1">
                    <button type="button" class="w-7 h-7 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center hover:bg-[var(--border)] text-[var(--text-muted)]" title="Naik" @click="moveMisiUp(idx)" :disabled="idx === 0">
                      <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>
                    </button>
                    <button type="button" class="w-7 h-7 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center hover:bg-[var(--border)] text-[var(--text-muted)]" title="Turun" @click="moveMisiDown(idx)" :disabled="idx === misiList.length - 1">
                      <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                    </button>
                    <button type="button" class="w-7 h-7 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100" title="Hapus" @click="misiList.splice(idx, 1)">
                      <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                    </button>
                  </div>
                </div>
                <div v-if="!misiList.length" class="text-center py-4 text-[12.5px] text-[var(--text-muted)]">
                  Belum ada misi. Klik "+ Tambah Misi" untuk menambahkan.
                </div>
              </div>
            </div>

            <!-- Tujuan Strategis -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <h3 class="text-[14px] font-semibold">Tujuan Strategis</h3>
              </div>
              <div class="p-5">
                <textarea v-model="tujuanStrategis" rows="3" placeholder="Meningkatkan kualitas SDM NTT melalui pendidikan bermutu dan kebudayaan yang lestari."
                  class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-y"></textarea>
              </div>
            </div>

            <!-- Budaya Kerja ASN -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
                <h3 class="text-[14px] font-semibold">Budaya Kerja ASN ({{ budayaKerjaList.length }})</h3>
                <button type="button" class="h-8 px-3 rounded-lg bg-blue-600 text-white text-[12.5px] font-medium flex items-center gap-1.5 hover:bg-blue-700"
                  @click="budayaKerjaList.push({ nomor: budayaKerjaList.length + 1, teks: '', deskripsi: '' })">
                  + Tambah
                </button>
              </div>
              <div class="p-5 space-y-3">
                <div v-for="(item, idx) in budayaKerjaList" :key="idx" class="border border-[var(--border)] rounded-xl p-3">
                  <div class="flex items-start gap-3">
                    <input v-model.number="item.nomor" type="number" placeholder="No" class="w-14 h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none shrink-0" />
                    <div class="flex-1 space-y-2">
                      <input v-model="item.teks" type="text" placeholder="Nama nilai (mis. Berakhlak)"
                        class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                      <textarea v-model="item.deskripsi" rows="2" placeholder="Deskripsi singkat"
                        class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none resize-y"></textarea>
                    </div>
                    <button type="button" class="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100 shrink-0 mt-1" @click="budayaKerjaList.splice(idx, 1)">
                      <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                    </button>
                  </div>
                </div>
                <div v-if="!budayaKerjaList.length" class="text-center py-4 text-[12.5px] text-[var(--text-muted)]">
                  Belum ada nilai budaya kerja. Klik "+ Tambah" untuk menambahkan.
                </div>
              </div>
            </div>

            <!-- Peta Jalan Strategi -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <h3 class="text-[14px] font-semibold">Peta Jalan Strategi</h3>
                <p class="text-[12px] text-[var(--text-muted)] mt-0.5">HTML (dapat berisi gambar/diagram). Tampil di halaman Visi & Misi publik.</p>
              </div>
              <div class="p-5">
                <textarea v-model="petaJalanStrategis" rows="6" placeholder="<p>Isi peta jalan strategi di sini, dapat berupa HTML...</p>"
                  class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-y font-mono"></textarea>
              </div>
            </div>

            <!-- URL Renstra -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <h3 class="text-[14px] font-semibold">URL Dokumen Renstra (PDF)</h3>
              </div>
              <div class="p-5">
                <input v-model="renstraUrl" type="url" placeholder="https://.../renstra-2024-2029.pdf"
                  class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
              </div>
            </div>
          </div>

          <!-- Section 3: Sejarah Dinas -->
          <div v-show="activeTab === 'sejarah'" class="space-y-6">
            <!-- Narasi Sejarah Dinas -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <h3 class="text-[14px] font-semibold">Narasi Sejarah Dinas</h3>
              </div>
              <div class="p-5">
                <AdminRichTextEditor v-model="sejarahNarasi" />
              </div>
            </div>

            <!-- Timeline Sejarah -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
                <h3 class="text-[14px] font-semibold">Timeline Sejarah</h3>
                <button type="button" class="h-8 px-3 rounded-lg bg-blue-600 text-white text-[12.5px] font-medium flex items-center gap-1.5 hover:bg-blue-700"
                  @click="sejarahList.push({ tahun: new Date().getFullYear(), periode: '', dekade: '', kategori: '', judul: '', subjudul: '', deskripsi: '', deskripsi2: '', poin: [], gambar: '', headerTeks: '', gradient: 'from-blue-600 to-indigo-700', statNilai: '', statLabel: '' })">
                  + Tambah Era
                </button>
                <input ref="sejarahGambarFileInput" type="file" accept="image/*" class="hidden" @change="onSejarahGambarFileSelect" />
              </div>
              <div class="p-5 space-y-4">
                <div v-for="(item, idx) in sejarahList" :key="idx" class="border border-[var(--border)] rounded-xl p-4 space-y-3">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input v-model.number="item.tahun" type="number" placeholder="Tahun (untuk urutan & filter dekade)"
                      class="w-full h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    <input v-model="item.periode" type="text" placeholder="Periode, cth: 1950-1958"
                      class="w-full h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    <input v-model="item.dekade" type="text" placeholder="Filter dekade, cth: 1950-an"
                      class="w-full h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    <input v-model="item.kategori" type="text" placeholder="Kategori, cth: Pondasi Awal"
                      class="w-full h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  </div>
                  <input v-model="item.judul" type="text" placeholder="Judul era/peristiwa"
                    class="w-full h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  <input v-model="item.subjudul" type="text" placeholder="Subjudul, cth: UU No 64/1958 • Embrio Disdikbud"
                    class="w-full h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  <div class="flex items-center gap-3">
                    <div class="relative w-20 h-14 flex items-center justify-center">
                      <template v-if="uploadingSejarahGambarIdx === idx">
                        <svg class="w-14 h-14 -rotate-90" viewBox="0 0 36 36">
                          <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e2e8f0" stroke-width="3"></circle>
                          <circle cx="18" cy="18" r="15.9" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round"
                            stroke-dasharray="100" :stroke-dashoffset="100 - sejarahGambarUploadProgress"></circle>
                        </svg>
                        <span class="absolute text-[10px] font-bold text-slate-700">{{ sejarahGambarUploadProgress }}%</span>
                      </template>
                      <template v-else>
                        <img v-if="item.gambar" :src="item.gambar" alt="" class="w-20 h-14 object-cover rounded-lg border border-[var(--border)]" />
                        <div v-else class="w-20 h-14 rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface-2)] flex items-center justify-center text-[10px] text-[var(--text-muted)]">No img</div>
                      </template>
                    </div>
                    <div class="flex gap-2">
                      <button type="button" class="h-8 px-3 rounded-lg bg-blue-600 text-white text-[12px] font-medium hover:bg-blue-700" @click="triggerSejarahGambarUpload(idx)">Upload</button>
                      <button v-if="item.gambar && uploadingSejarahGambarIdx !== idx" type="button" class="h-8 px-3 rounded-lg bg-red-50 text-red-600 text-[12px] font-medium hover:bg-red-100" @click="item.gambar = ''">Hapus</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input v-model="item.headerTeks" type="text" placeholder="Teks header gradient, cth: 1958"
                      class="w-full h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    <select v-model="item.gradient"
                      class="w-full h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none">
                      <option value="from-slate-700 to-slate-900">Abu (Pondasi)</option>
                      <option value="from-amber-600 to-orange-700">Amber (Ekspansi)</option>
                      <option value="from-blue-600 to-indigo-700">Biru (Pemerataan)</option>
                      <option value="from-purple-600 to-pink-600">Ungu (Budaya)</option>
                      <option value="from-emerald-600 to-teal-700">Hijau (Reformasi)</option>
                      <option value="from-cyan-600 to-blue-600">Cyan (Akses)</option>
                      <option value="from-indigo-600 to-violet-700">Indigo (Digital)</option>
                      <option value="from-rose-600 to-red-700">Merah (Krisis)</option>
                      <option value="from-blue-600 to-cyan-600">Biru-Cyan (Transformasi)</option>
                      <option value="from-orange-500 to-amber-500">Oranye (Internasional)</option>
                    </select>
                    <input v-model="item.statNilai" type="text" placeholder="Nilai statistik, cth: 50"
                      class="w-full h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    <input v-model="item.statLabel" type="text" placeholder="Label statistik, cth: Sekolah Rakyat"
                      class="w-full h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  </div>

                  <div>
                    <label class="text-[12px] font-medium text-[var(--text-muted)] mb-1 block">Deskripsi 1</label>
                    <AdminRichTextEditor v-model="item.deskripsi" />
                  </div>

                  <div>
                    <label class="text-[12px] font-medium text-[var(--text-muted)] mb-1 block">Deskripsi 2</label>
                    <AdminRichTextEditor v-model="item.deskripsi2" />
                  </div>

                  <div>
                    <div class="flex items-center justify-between mb-1.5">
                      <label class="text-[12px] font-medium text-[var(--text-muted)]">Pencapaian</label>
                      <button type="button" class="text-[11.5px] text-blue-600 hover:underline"
                        @click="(item.poin = item.poin || []).push('')">+ Tambah Poin</button>
                    </div>
                    <div class="space-y-2">
                      <div v-for="(p, pi) in (item.poin || [])" :key="pi" class="flex gap-2">
                        <input v-model="item.poin[pi]" type="text" placeholder="Poin pencapaian"
                          class="flex-1 h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                        <button type="button" class="w-8 h-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100"
                          @click="item.poin.splice(pi, 1)">
                          <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div class="flex justify-end">
                    <button type="button" class="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100" @click="sejarahList.splice(idx, 1)">
                      <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                    </button>
                  </div>
                </div>
                <div v-if="!sejarahList.length" class="text-center py-4 text-[12.5px] text-[var(--text-muted)]">
                  Belum ada timeline. Klik "+ Tambah Tahun" untuk menambahkan.
                </div>
              </div>
            </div>

            <!-- Foto Sejarah -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
                <h3 class="text-[14px] font-semibold">Foto Sejarah</h3>
                <button type="button" class="h-8 px-3 rounded-lg bg-blue-600 text-white text-[12.5px] font-medium flex items-center gap-1.5 hover:bg-blue-700"
                  @click="triggerFotoSejarahUpload">
                  Upload Foto
                </button>
              </div>
              <div class="p-5">
                <div class="grid grid-cols-3 gap-3">
                  <div v-for="(foto, idx) in fotoSejarahList" :key="idx" class="relative aspect-square rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--surface-2)]">
                    <img :src="foto" alt="Foto Sejarah" class="w-full h-full object-cover" />
                    <button type="button" class="absolute top-1.5 right-1.5 w-6 h-6 rounded-lg bg-black/60 text-white flex items-center justify-center hover:bg-black/80" @click="fotoSejarahList.splice(idx, 1)">
                      <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                    </button>
                  </div>
                  <div v-if="fotoSejarahList.length < 3" class="aspect-square rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--surface-2)] flex items-center justify-center cursor-pointer hover:border-blue-400 transition-colors"
                    @click="triggerFotoSejarahUpload">
                    <svg class="w-8 h-8 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                  </div>
                </div>
                <p v-if="!fotoSejarahList.length" class="text-[12px] text-[var(--text-muted)] mt-2 text-center">Belum ada foto. Klik "Upload Foto" untuk menambahkan.</p>
                <input ref="fotoSejarahFileInput" type="file" accept="image/*" class="hidden" @change="onFotoSejarahFileSelect" />
              </div>
            </div>
          </div>

          <!-- Section 4: Struktur Organisasi -->
          <div v-show="activeTab === 'struktur'" class="space-y-6">
            <!-- Bagan Struktur Organisasi -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <h3 class="text-[14px] font-semibold">Bagan Struktur Organisasi</h3>
                <p class="text-[12px] text-[var(--text-muted)] mt-0.5">Bagan Struktur Organisasi Disdikbud NTT</p>
              </div>
              <div class="p-5">
                <div class="flex items-center gap-2 text-[11.5px] text-[var(--text-muted)] mb-3">
                  <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                  PNG/JPG 2000×1200px • Max 5MB
                </div>
                <div :id="baganUploaderId" :data-hs-file-upload="baganUploaderConfig" class="mb-4">
                  <!-- Preview (hidden by default) -->
                  <div data-hs-file-upload-preview class="hidden">
                    <div class="relative p-2 bg-[var(--surface-2)] border border-[var(--border)] rounded-xl mb-2">
                      <img class="w-full h-48 object-cover rounded-lg" src="data:," alt="" data-dz-thumbnail />
                      <div class="flex items-center justify-between mt-1">
                        <span class="text-xs text-[var(--text-muted)] truncate"><span data-hs-file-upload-file-name></span></span>
                        <button type="button" class="text-[var(--text-muted)] hover:text-red-500" data-hs-file-upload-remove aria-label="Hapus">
                          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                        </button>
                      </div>
                      <!-- Progress bar -->
                      <div class="flex w-full h-1.5 bg-[var(--surface-2)] rounded-full overflow-hidden mt-2" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" data-hs-file-upload-progress-bar>
                        <div class="flex flex-col justify-center rounded-full overflow-hidden bg-blue-600 text-xs text-white text-center whitespace-nowrap transition-all duration-500 hs-file-upload-complete:bg-emerald-500" style="width: 0" data-hs-file-upload-progress-bar-pane></div>
                      </div>
                    </div>
                  </div>
                  <!-- Trigger area -->
                  <div class="cursor-pointer p-6 flex justify-center bg-[var(--surface-2)] border-2 border-dashed border-[var(--border)] rounded-xl" data-hs-file-upload-trigger data-allow-mismatch="class">
                    <div class="text-center text-sm text-[var(--text-secondary)]">
                      <svg class="w-8 h-8 mx-auto text-[var(--text-muted)] mb-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                      <span class="font-medium text-blue-600">Pilih file bagan</span> atau drag & drop
                      <p class="text-[11px] text-[var(--text-muted)] mt-1">PNG/JPG, max 5MB, 2000×1200px</p>
                    </div>
                  </div>
                  <div class="mt-2 empty:mt-0" data-hs-file-upload-previews></div>
                </div>
                <div class="flex items-center gap-2 mb-4">
                  <button v-if="baganUrl" type="button" class="h-8 px-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium flex items-center gap-1.5 hover:bg-[var(--border)]" @click="zoomBagan = true">
                    🔍 Zoom
                  </button>
                  <button v-if="baganUrl" type="button" class="h-8 px-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium flex items-center gap-1.5 hover:bg-[var(--border)]" @click="resetBagan">
                    ✏️ Ganti Gambar
                  </button>
                </div>
                <div v-if="baganUrl" class="rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--surface-2)]">
                  <img :src="baganUrl" alt="Bagan Struktur Organisasi" class="w-full h-auto object-contain max-h-[400px]" />
                </div>
                <div v-else class="rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--surface-2)] p-8 text-center">
                  <svg class="w-10 h-10 mx-auto text-[var(--text-muted)] mb-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L7 21"/></svg>
                  <p class="text-[12.5px] text-[var(--text-muted)]">Belum ada bagan. Klik "Upload Bagan Baru" untuk menambahkan.</p>
                </div>
              </div>
            </div>

            <!-- Daftar Pejabat -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
                <div>
                  <h3 class="text-[14px] font-semibold">Daftar Pejabat ({{ strukturList.length }})</h3>
                  <p class="text-[11px] text-[var(--text-muted)] mt-0.5">Tarik handle untuk mengubah urutan tampil di website.</p>
                </div>
                <button type="button" class="h-8 px-3 rounded-lg bg-blue-600 text-white text-[12.5px] font-medium flex items-center gap-1.5 hover:bg-blue-700"
                  @click="openAddPejabat">
                  + Tambah Pejabat
                </button>
              </div>
              <div ref="strukturListEl" class="p-5 space-y-3">
                <div v-for="(item, idx) in strukturList" :key="pejabatKey(item, idx)" class="border border-[var(--border)] rounded-xl p-4">
                  <div class="flex items-start gap-3">
                    <span class="pejabat-drag-handle cursor-grab active:cursor-grabbing text-[var(--text-muted)] font-bold mt-1 shrink-0" title="Tarik untuk mengubah urutan">::</span>
                    <!-- Avatar -->
                    <div class="w-12 h-12 rounded-full bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center shrink-0 overflow-hidden">
                      <img v-if="item.foto_url" :src="item.foto_url" :alt="item.nama" class="w-full h-full object-cover" />
                      <span v-else class="text-[14px] font-bold text-[var(--text-muted)]">{{ getInitials(item.nama) }}</span>
                    </div>
                    <div class="flex-1 min-w-0 space-y-1">
                      <div class="flex items-center gap-2 flex-wrap">
                        <span class="text-[13px] font-semibold text-[var(--text)]">{{ item.nama || 'Nama belum diisi' }}</span>
                        <span class="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                          {{ item.status || 'Aktif' }}
                        </span>
                        <span class="text-[11px] text-[var(--text-muted)]">Tampil di web</span>
                      </div>
                      <div class="text-[12px] text-[var(--text-secondary)]">{{ item.jabatan || 'Jabatan belum diisi' }}</div>
                      <div class="flex items-center gap-3 text-[11.5px] text-[var(--text-muted)] flex-wrap">
                        <span v-if="item.eselon" class="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold">Eselon {{ item.eselon }}</span>
                        <span v-if="item.unit" class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{{ item.unit }}</span>
                        <span v-if="item.nip">NIP: {{ item.nip }}</span>
                        <span v-if="item.periode">{{ item.periode }}</span>
                        <span v-if="item.email">{{ item.email }}</span>
                        <span v-if="item.telepon">{{ item.telepon }}</span>
                      </div>
                      <label class="flex items-center gap-2 text-[12px] font-medium cursor-pointer">
                        <input v-model="item.tampil" type="checkbox" class="w-3.5 h-3.5 rounded border-[var(--border)] text-blue-600 focus:ring-blue-600/20" />
                        Tampil
                      </label>
                    </div>
                    <div class="flex items-center gap-1 shrink-0">
                      <button type="button" class="w-8 h-8 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center hover:bg-[var(--border)] text-[var(--text-muted)]" title="Edit" @click="openEditPejabat(item, idx)">
                        <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                      </button>
                      <button type="button" class="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100" title="Hapus" @click="strukturList.splice(idx, 1)">
                        <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                      </button>
                    </div>
                  </div>
                </div>
                <div v-if="!strukturList.length" class="text-center py-6 text-[12.5px] text-[var(--text-muted)]">
                  Belum ada pejabat. Klik "+ Tambah Pejabat" untuk menambahkan.
                </div>
              </div>
            </div>


            <!-- Bidang -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
                <h3 class="text-[14px] font-semibold">Bidang ({{ bidangList.length }})</h3>
                <button type="button" class="h-8 px-3 rounded-lg bg-blue-600 text-white text-[12.5px] font-medium" @click="openBidangModal()">+ Tambah</button>
              </div>
              <div class="p-5 space-y-2">
                <div ref="bidangListEl" class="space-y-2">
                  <div v-for="(b, idx) in bidangList" :key="idx" class="border border-[var(--border)] rounded-xl p-3 flex items-start gap-3">
                    <span class="bidang-drag-handle cursor-grab">::</span>
                    <div class="flex-1 min-w-0">
                      <div class="text-[13px] font-semibold">{{ b.nama }}</div>
                      <div class="text-[11px] text-[var(--text-muted)]">{{ b.staf }} staf - {{ (b.seksi||[]).length }} seksi</div>
                      <div v-if="b.peg || b.kontak" class="text-[11px] text-[var(--text-muted)]">
                        <span v-if="b.peg">{{ b.peg }}</span>
                        <span v-if="b.peg && b.kontak"> • </span>
                        <span v-if="b.kontak">{{ b.kontak }}</span>
                      </div>
                    </div>
                    <div class="flex gap-1">
                      <button type="button" class="w-7 h-7 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center hover:bg-[var(--border)] text-[var(--text-muted)]" title="Edit" @click="openBidangModal(b, idx)">
                        <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                      </button>
                      <button type="button" class="w-7 h-7 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100" title="Hapus" @click="bidangList.splice(idx,1)">
                        <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Cabang Dinas -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
                <h3 class="text-[14px] font-semibold">Cabang Dinas ({{ cabangList.length }})</h3>
                <button type="button" class="h-8 px-3 rounded-lg bg-blue-600 text-white text-[12.5px] font-medium" @click="openCabangModal()">+ Tambah</button>
              </div>
              <div class="p-5 space-y-2">
                <div ref="cabangListEl" class="space-y-2">
                  <div v-for="(c, idx) in cabangList" :key="idx" class="border border-[var(--border)] rounded-xl p-3 flex items-start gap-3">
                    <span class="cabang-drag-handle cursor-grab">::</span>
                    <div class="flex-1 min-w-0">
                      <div class="text-[13px] font-semibold">{{ c.wilayah }} - {{ c.nama }}</div>
                      <div class="text-[11px] text-[var(--text-muted)]">{{ c.sekolah }} sekolah</div>
                    </div>
                    <div class="flex gap-1">
                      <button type="button" class="w-7 h-7 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center hover:bg-[var(--border)] text-[var(--text-muted)]" title="Edit" @click="openCabangModal(c, idx)">
                        <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                      </button>
                      <button type="button" class="w-7 h-7 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100" title="Hapus" @click="cabangList.splice(idx,1)">
                        <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- UPTD -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
                <h3 class="text-[14px] font-semibold">UPTD ({{ uptdList.length }})</h3>
                <button type="button" class="h-8 px-3 rounded-lg bg-blue-600 text-white text-[12.5px] font-medium flex items-center gap-1.5 hover:bg-blue-700"
                  @click="uptdList.push('')">
                  + Tambah UPTD
                </button>
              </div>
              <div class="p-5 space-y-2">
                <div v-for="(item, idx) in uptdList" :key="'uptd'+idx" class="flex gap-2">
                  <input v-model="uptdList[idx]" type="text" placeholder="Nama UPTD"
                    class="flex-1 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  <button type="button" class="w-8 h-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100 shrink-0" @click="uptdList.splice(idx, 1)">
                    <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                  </button>
                </div>
                <div v-if="!uptdList.length" class="text-center py-3 text-[12px] text-[var(--text-muted)]">Belum ada UPTD.</div>
              </div>
            </div>

            <!-- Stats -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]"><h3 class="text-[14px] font-semibold">Statistik Struktur</h3></div>
              <div class="p-5 grid grid-cols-2 gap-3">
                <input v-model.number="strukturStats.total_asn" type="number" placeholder="Total ASN" class="h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
                <input v-model.number="strukturStats.unit_kerja" type="number" placeholder="Unit Kerja" class="h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
                <input v-model="strukturStats.periode" type="text" placeholder="Periode" class="h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
                <input v-model="strukturStats.perda" type="text" placeholder="Perda" class="h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
              </div>
            </div>

            <AdminBidangModal ref="bidangModal" @saved="onBidangSaved" />
            <AdminCabangModal ref="cabangModal" @saved="onCabangSaved" />

            <!-- Modal -->
            <AdminStrukturPejabatModal ref="pejabatModal" @saved="onPejabatSaved" />

            <!-- Zoom modal for bagan -->
            <div v-if="zoomBagan" class="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" @click="zoomBagan = false">
              <img :src="baganUrl" alt="Bagan Struktur Organisasi" class="max-w-full max-h-full object-contain" />
            </div>
          </div>


          <!-- Section 5: Tugas & Fungsi -->
          <div v-show="activeTab === 'tugas'" class="space-y-6">
            <!-- Hero & Meta Tupoksi -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <h3 class="text-[14px] font-semibold">Hero &amp; Meta Tupoksi</h3>
                <p class="text-[12px] text-[var(--text-muted)] mt-0.5">Tampil di hero halaman publik dan caption fungsi.</p>
              </div>
              <div class="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-[12.5px] font-medium mb-1.5">Nomor Pergub</label>
                  <input v-model="tupoksiMeta.pergub_nomor" type="text" placeholder="cth: 60/2022"
                    class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                </div>
                <div>
                  <label class="block text-[12.5px] font-medium mb-1.5">Berlaku Sejak</label>
                  <input v-model="tupoksiMeta.pergub_mulai" type="text" placeholder="cth: 12 Agustus 2022"
                    class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                </div>
                <div class="sm:col-span-2">
                  <label class="block text-[12.5px] font-medium mb-1.5">Catatan Fungsi (caption kanan)</label>
                  <input v-model="tupoksiMeta.fungsi_catatan" type="text" placeholder="cth: Pergub No 60/2022 Pasal 4"
                    class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                </div>
              </div>
            </div>

            <!-- Tugas Pokok -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <h3 class="text-[14px] font-semibold">Tugas Pokok</h3>
              </div>
              <div class="p-5">
                <textarea v-model="tugasPokok" rows="4" placeholder="Melaksanakan urusan pemerintahan daerah di bidang pendidikan..."
                  class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-y"></textarea>
              </div>
            </div>

            <!-- Pilar Tugas Pokok -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
                <h3 class="text-[14px] font-semibold">Pilar Tugas Pokok ({{ pilarList.length }})</h3>
                <button type="button" class="h-8 px-3 rounded-lg bg-blue-600 text-white text-[12.5px] font-medium flex items-center gap-1.5 hover:bg-blue-700"
                  @click="pilarList.push({ judul: '', deskripsi: '', icon: 'pendidikan' })">
                  + Tambah Pilar
                </button>
              </div>
              <div class="p-5 space-y-3">
                <div v-for="(pilar, idx) in pilarList" :key="idx" class="border border-[var(--border)] rounded-xl p-3 space-y-2">
                  <div class="grid grid-cols-1 sm:grid-cols-[1fr_180px] gap-2">
                    <input v-model="pilar.judul" type="text" placeholder="Judul pilar, cth: Pendidikan"
                      class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    <select v-model="pilar.icon" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none">
                      <option value="pendidikan">Ikon Pendidikan</option>
                      <option value="kebudayaan">Ikon Kebudayaan</option>
                      <option value="tata-kelola">Ikon Tata Kelola</option>
                    </select>
                  </div>
                  <div class="flex items-start gap-2">
                    <input v-model="pilar.deskripsi" type="text" placeholder="Deskripsi, cth: PAUD s.d. Dikmen 200 Sekolah"
                      class="flex-1 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    <button type="button" class="w-8 h-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100 shrink-0" @click="pilarList.splice(idx, 1)">
                      <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                    </button>
                  </div>
                </div>
                <div v-if="!pilarList.length" class="text-center py-4 text-[12.5px] text-[var(--text-muted)]">
                  Belum ada pilar. Klik "+ Tambah Pilar" untuk menambahkan.
                </div>
              </div>
            </div>

            <!-- Fungsi Dinas -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
                <h3 class="text-[14px] font-semibold">Fungsi Dinas ({{ fungsiList.length }})</h3>
                <button type="button" class="h-8 px-3 rounded-lg bg-blue-600 text-white text-[12.5px] font-medium flex items-center gap-1.5 hover:bg-blue-700"
                  @click="fungsiList.push({ judul: '', deskripsi: '' })">
                  + Tambah Fungsi
                </button>
              </div>
              <div class="p-5 space-y-3">
                <div v-for="(fungsi, idx) in fungsiList" :key="idx" class="flex items-start gap-3">
                  <span class="w-7 h-7 rounded-full bg-blue-600 text-white text-[12px] font-bold flex items-center justify-center shrink-0 mt-1">{{ idx + 1 }}</span>
                  <div class="flex-1 min-w-0 space-y-2">
                    <input v-model="fungsi.judul" type="text" placeholder="Judul fungsi"
                      class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
                    <textarea v-model="fungsi.deskripsi" rows="2" placeholder="Deskripsi fungsi (opsional)"
                      class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-y"></textarea>
                  </div>
                  <button type="button" class="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100 shrink-0 mt-1" @click="fungsiList.splice(idx, 1)">
                    <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                  </button>
                </div>
                <div v-if="!fungsiList.length" class="text-center py-4 text-[12.5px] text-[var(--text-muted)]">
                  Belum ada fungsi. Klik "+ Tambah Fungsi" untuk menambahkan.
                </div>
              </div>
            </div>

            <!-- Dasar Hukum -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
                <h3 class="text-[14px] font-semibold">Dasar Hukum</h3>
                <button type="button" class="h-8 px-3 rounded-lg bg-blue-600 text-white text-[12.5px] font-medium flex items-center gap-1.5 hover:bg-blue-700"
                  @click="openAddDasarHukum">
                  + Tambah Peraturan
                </button>
              </div>
              <div class="p-5 space-y-3">
                <div v-for="(item, idx) in dasarHukumList" :key="idx" class="border border-[var(--border)] rounded-xl p-4">
                  <div class="flex items-start justify-between gap-3">
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center gap-2 flex-wrap">
                        <span class="text-[13px] font-semibold text-[var(--text)]">{{ item.nama }}</span>
                        <span v-if="item.jenis" class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">{{ item.jenis }}</span>
                        <span class="text-[12px] text-[var(--text-muted)]">/</span>
                        <span class="text-[12px] text-[var(--text-muted)]">{{ item.tahun }}</span>
                      </div>
                      <p class="text-[12px] text-[var(--text-secondary)] mt-1">{{ item.deskripsi }}</p>
                      <div v-if="item.ukuran || item.file_url" class="mt-1.5 flex items-center gap-2 text-[11px]">
                        <span v-if="item.ukuran" class="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">PDF • {{ item.ukuran }}</span>
                        <a v-if="item.file_url" :href="item.file_url" target="_blank" rel="noopener" :title="item.file_name || 'Lihat file'" class="text-blue-600 hover:underline truncate max-w-[220px] inline-block align-bottom">{{ item.file_name || 'Lihat file' }}</a>
                      </div>
                    </div>
                    <div class="flex items-center gap-1 shrink-0">
                      <button type="button" class="w-8 h-8 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center hover:bg-[var(--border)] text-[var(--text-muted)]" title="Edit" @click="openEditDasarHukum(item, idx)">
                        <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                      </button>
                      <button type="button" class="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100" title="Hapus" @click="dasarHukumList.splice(idx, 1)">
                        <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                      </button>
                    </div>
                  </div>
                </div>
                <div v-if="!dasarHukumList.length" class="text-center py-4 text-[12.5px] text-[var(--text-muted)]">
                  Belum ada peraturan. Klik "+ Tambah Peraturan" untuk menambahkan.
                </div>
              </div>
            </div>

            <!-- Wewenang & Kewenangan -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <h3 class="text-[14px] font-semibold">Wewenang &amp; Kewenangan</h3>
                <p class="text-[12px] text-[var(--text-muted)] mt-0.5">Dua daftar ini tampil berdampingan di halaman publik.</p>
              </div>
              <div class="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <div class="flex items-center justify-between mb-2">
                    <label class="text-[12.5px] font-semibold text-emerald-700">Wewenang Provinsi</label>
                    <button type="button" class="text-[11.5px] text-blue-600 hover:underline" @click="wewenangProvinsi.push('')">+ Tambah</button>
                  </div>
                  <div class="space-y-2">
                    <div v-for="(item, idx) in wewenangProvinsi" :key="'wp'+idx" class="flex gap-2">
                      <input v-model="wewenangProvinsi[idx]" type="text" placeholder="Uraian wewenang"
                        class="flex-1 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                      <button type="button" class="w-8 h-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100 shrink-0" @click="wewenangProvinsi.splice(idx, 1)">
                        <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                      </button>
                    </div>
                    <div v-if="!wewenangProvinsi.length" class="text-center py-3 text-[12px] text-[var(--text-muted)]">Belum ada item.</div>
                  </div>
                </div>
                <div>
                  <div class="flex items-center justify-between mb-2">
                    <label class="text-[12.5px] font-semibold text-slate-600">Bukan Wewenang Provinsi</label>
                    <button type="button" class="text-[11.5px] text-blue-600 hover:underline" @click="wewenangBukan.push('')">+ Tambah</button>
                  </div>
                  <div class="space-y-2">
                    <div v-for="(item, idx) in wewenangBukan" :key="'wb'+idx" class="flex gap-2">
                      <input v-model="wewenangBukan[idx]" type="text" placeholder="Uraian bukan wewenang"
                        class="flex-1 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                      <button type="button" class="w-8 h-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100 shrink-0" @click="wewenangBukan.splice(idx, 1)">
                        <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                      </button>
                    </div>
                    <div v-if="!wewenangBukan.length" class="text-center py-3 text-[12px] text-[var(--text-muted)]">Belum ada item.</div>
                  </div>
                </div>
                <div class="md:col-span-2">
                  <label class="block text-[12.5px] font-medium mb-1.5">Catatan Tambahan</label>
                  <textarea v-model="wewenangCatatan" rows="2" placeholder="Catatan pada kartu bukan wewenang"
                    class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none resize-y"></textarea>
                </div>
              </div>
            </div>

            <!-- CTA Download -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <h3 class="text-[14px] font-semibold">CTA Download Tupoksi</h3>
                <p class="text-[12px] text-[var(--text-muted)] mt-0.5">Kosongkan URL untuk memakai dokumen tupoksi pertama / bagan struktur.</p>
              </div>
              <div class="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="sm:col-span-2">
                  <label class="block text-[12.5px] font-medium mb-1.5">Judul</label>
                  <input v-model="tupoksiCta.judul" type="text" placeholder="Download Dokumen Resmi Tupoksi"
                    class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                </div>
                <div class="sm:col-span-2">
                  <label class="block text-[12.5px] font-medium mb-1.5">Deskripsi</label>
                  <textarea v-model="tupoksiCta.deskripsi" rows="2" placeholder="Deskripsi CTA"
                    class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none resize-y"></textarea>
                </div>
                <div>
                  <label class="block text-[12.5px] font-medium mb-1.5">Badge</label>
                  <input v-model="tupoksiCta.badge" type="text" placeholder="PDF Resmi • 12 halaman"
                    class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                </div>
                <div>
                  <label class="block text-[12.5px] font-medium mb-1.5">Update</label>
                  <input v-model="tupoksiCta.update" type="text" placeholder="Update Agustus 2022"
                    class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                </div>
                <div>
                  <label class="block text-[12.5px] font-medium mb-1.5">Label Tombol Utama</label>
                  <input v-model="tupoksiCta.primaryLabel" type="text" placeholder="Pergub 60/2022"
                    class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                </div>
                <div>
                  <label class="block text-[12.5px] font-medium mb-1.5">URL Tombol Utama</label>
                  <input v-model="tupoksiCta.primaryUrl" type="url" placeholder="https://..."
                    class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                </div>
                <div>
                  <label class="block text-[12.5px] font-medium mb-1.5">Label Tombol Kedua</label>
                  <input v-model="tupoksiCta.secondaryLabel" type="text" placeholder="Bagan SOTK"
                    class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                </div>
                <div>
                  <label class="block text-[12.5px] font-medium mb-1.5">URL Tombol Kedua</label>
                  <input v-model="tupoksiCta.secondaryUrl" type="url" placeholder="https://..."
                    class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                </div>
              </div>
            </div>

            <!-- Upload Dokumen Tupoksi -->
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <h3 class="text-[14px] font-semibold">Upload Dokumen Tupoksi (PDF Pergub)</h3>
              </div>
              <div class="p-5 space-y-3">
                <!-- Upload area -->
                <div :id="tupoksiUploaderId" :data-hs-file-upload="tupoksiUploaderConfig">
                  <div data-hs-file-upload-preview class="hidden">
                    <div class="relative p-2 bg-[var(--surface-2)] border border-[var(--border)] rounded-xl mb-2">
                      <div class="flex items-center gap-2">
                        <div class="w-8 h-8 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-red-600 shrink-0">
                          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 1-2 2v16a2 2 0 0 1 2 2h12a2 2 0 0 1 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                        </div>
                        <div class="flex-1 min-w-0">
                          <span class="text-[12px] font-medium truncate block"><span data-hs-file-upload-file-name></span></span>
                        </div>
                        <button type="button" class="text-[var(--text-muted)] hover:text-red-500" data-hs-file-upload-remove aria-label="Hapus">
                          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                        </button>
                      </div>
                      <!-- Progress bar -->
                      <div class="flex w-full h-1.5 bg-[var(--surface-2)] rounded-full overflow-hidden mt-2" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" data-hs-file-upload-progress-bar>
                        <div class="flex flex-col justify-center rounded-full overflow-hidden bg-blue-600 text-xs text-white text-center whitespace-nowrap transition-all duration-500 hs-file-upload-complete:bg-emerald-500" style="width: 0" data-hs-file-upload-progress-bar-pane></div>
                      </div>
                    </div>
                  </div>
                  <!-- Trigger area -->
                  <div class="border-2 border-dashed border-[var(--border)] rounded-xl p-4 flex items-center justify-center gap-2 text-[13px] text-[var(--text-muted)] cursor-pointer hover:border-blue-400 hover:text-blue-600 transition-colors" data-hs-file-upload-trigger data-allow-mismatch="class">
                    <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                    Upload Dokumen Tupoksi (PDF Pergub)
                  </div>
                  <div class="mt-2 empty:mt-0" data-hs-file-upload-previews></div>
                </div>

                <!-- List of uploaded documents -->
                <div v-if="dokumenTupoksiList.length" class="space-y-2">
                  <div v-for="(doc, idx) in dokumenTupoksiList" :key="idx" class="flex items-center gap-3 p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)]">
                    <div class="w-9 h-9 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-red-600 shrink-0">
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 1-2 2v16a2 2 0 0 1 2 2h12a2 2 0 0 1 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="text-[12.5px] font-medium truncate">{{ doc.name || 'Dokumen Tupoksi' }}</div>
                      <a v-if="doc.url" :href="doc.url" target="_blank" class="text-[11px] text-blue-600 hover:underline truncate block">{{ doc.url }}</a>
                    </div>
                    <button type="button" class="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100 shrink-0" @click="dokumenTupoksiList.splice(idx, 1)">
                      <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Modal -->
            <AdminDasarHukumModal ref="dasarHukumModal" @saved="onDasarHukumSaved" />
          </div>

          <!-- Section 6: Kontak & Alamat -->
          <div v-show="activeTab === 'kontak'" class="space-y-6">
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <h3 class="text-[14px] font-semibold">Kontak & Alamat</h3>
              </div>
              <div class="p-5 space-y-4">
                <!-- Alamat & Koordinat -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div class="sm:col-span-2">
                    <label class="block text-[12.5px] font-medium mb-1.5">Alamat Lengkap</label>
                    <textarea v-model="kontak.alamat" rows="2" placeholder="Jl. Contoh No. 1, Kota"
                      class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-y"></textarea>
                  </div>
                  <div>
                    <label class="block text-[12.5px] font-medium mb-1.5">Latitude</label>
                    <input v-model="kontak.koordinat_lat" type="text" placeholder="-7.7975"
                      class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  </div>
                  <div>
                    <label class="block text-[12.5px] font-medium mb-1.5">Longitude</label>
                    <input v-model="kontak.koordinat_lng" type="text" placeholder="110.3733"
                      class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  </div>
                  <div class="sm:col-span-2">
                    <label class="block text-[12.5px] font-medium mb-1.5">Google Maps Embed URL</label>
                    <input v-model="kontak.maps_embed_url" type="url" placeholder="<iframe src=... />"
                      class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  </div>
                  <div v-if="kontak.maps_embed_url" class="sm:col-span-2">
                    <div class="rounded-xl overflow-hidden border border-[var(--border)] h-48" v-html="kontak.maps_embed_url"></div>
                  </div>
                </div>

                <!-- Kontak Resmi -->
                <div class="pt-4 border-t border-[var(--border)]">
                  <h4 class="text-[13px] font-semibold mb-3">Kontak Resmi</h4>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-[12.5px] font-medium mb-1.5">Telepon</label>
                      <input v-model="kontak.telepon" type="tel" placeholder="0274-XXXXXXX"
                        class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    </div>
                    <div>
                      <label class="block text-[12.5px] font-medium mb-1.5">HP / WhatsApp</label>
                      <input v-model="kontak.whatsapp" type="tel" placeholder="628XXXXXXXXXXX"
                        class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    </div>
                    <div>
                      <label class="block text-[12.5px] font-medium mb-1.5">Email</label>
                      <input v-model="kontak.email" type="email" placeholder="disdikbud@nttprov.go.id"
                        class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    </div>
                    <div>
                      <label class="block text-[12.5px] font-medium mb-1.5">Fax</label>
                      <input v-model="kontak.fax" type="tel" placeholder="0274-XXXXXXX"
                        class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    </div>
                    <div class="sm:col-span-2">
                      <label class="block text-[12.5px] font-medium mb-1.5">Hotline Darurat</label>
                      <input v-model="kontak.hotline" type="tel" placeholder="0811-XXXX-XXXX"
                        class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    </div>
                  </div>
                </div>

                <!-- Jam Operasional -->
                <div class="pt-4 border-t border-[var(--border)]">
                  <h4 class="text-[13px] font-semibold mb-3">Jam Operasional</h4>
                  <div class="space-y-2">
                    <div v-for="jam in jamOperasional" :key="jam.hari" class="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)]">
                      <span class="text-[13px] font-medium w-20 shrink-0">{{ jam.hari }}</span>
                      <button type="button" @click="jam.aktif = !jam.aktif"
                        class="relative w-10 h-5 rounded-full transition-colors shrink-0"
                        :class="jam.aktif ? 'bg-blue-600' : 'bg-[var(--border)]'">
                        <span class="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform"
                          :class="jam.aktif ? 'translate-x-5' : 'translate-x-0'"></span>
                      </button>
                      <template v-if="jam.aktif">
                        <input v-model="jam.mulai" type="time"
                          class="h-8 px-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[12.5px] focus:outline-none" />
                        <span class="text-[12px] text-[var(--text-muted)]">-</span>
                        <input v-model="jam.selesai" type="time"
                          class="h-8 px-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[12.5px] focus:outline-none" />
                      </template>
                      <span v-else class="text-[12px] text-[var(--text-muted)]">Tutup</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Section 7: Info Website & Branding -->
          <div v-show="activeTab === 'branding'" class="space-y-6">
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <h3 class="text-[14px] font-semibold">Info Website & Branding</h3>
              </div>
              <div class="p-5 space-y-4">
                <div>
                  <label class="block text-[12.5px] font-medium mb-1.5">Domain Website</label>
                  <input v-model="branding.domain" type="url" placeholder="https://disdikbud.nttprov.go.id"
                    class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label class="block text-[12.5px] font-medium mb-1.5">Warna Primary</label>
                    <div class="flex items-center gap-2">
                      <input v-model="branding.warna_primary" type="color" class="w-9 h-9 rounded-lg border border-[var(--border)] cursor-pointer" />
                      <input v-model="branding.warna_primary" type="text" placeholder="#2563eb"
                        class="flex-1 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    </div>
                  </div>
                  <div>
                    <label class="block text-[12.5px] font-medium mb-1.5">Warna Secondary</label>
                    <div class="flex items-center gap-2">
                      <input v-model="branding.warna_secondary" type="color" class="w-9 h-9 rounded-lg border border-[var(--border)] cursor-pointer" />
                      <input v-model="branding.warna_secondary" type="text" placeholder="#1e40af"
                        class="flex-1 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    </div>
                  </div>
                  <div>
                    <label class="block text-[12.5px] font-medium mb-1.5">Warna Accent</label>
                    <div class="flex items-center gap-2">
                      <input v-model="branding.warna_accent" type="color" class="w-9 h-9 rounded-lg border border-[var(--border)] cursor-pointer" />
                      <input v-model="branding.warna_accent" type="text" placeholder="#dc2626"
                        class="flex-1 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    </div>
                  </div>
                </div>
                <div>
                  <label class="block text-[12.5px] font-medium mb-1.5">SEO Title</label>
                  <input v-model="branding.seo_title" type="text" placeholder="Dinas Pendidikan dan Kebudayaan Provinsi NTT"
                    class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                </div>
                <div>
                  <label class="block text-[12.5px] font-medium mb-1.5">SEO Description</label>
                  <textarea v-model="branding.seo_description" rows="3" placeholder="Deskripsi SEO website..."
                    class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-y"></textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- Section 8: Media Sosial -->
          <div v-show="activeTab === 'sosmed'" class="space-y-6">
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <h3 class="text-[14px] font-semibold">Media Sosial</h3>
              </div>
              <div class="p-5 space-y-3">
                <div v-for="(sosmed, idx) in socialMedia" :key="idx" class="flex items-center gap-3">
                  <div class="w-9 h-9 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center shrink-0">
                    <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                  </div>
                  <input v-model="sosmed.platform" type="text" placeholder="Platform (Instagram, Facebook, ...)"
                    class="w-32 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  <input v-model="sosmed.url" type="url" placeholder="https://..."
                    class="flex-1 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  <button type="button" class="w-9 h-9 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center shrink-0" @click="socialMedia.splice(idx, 1)">
                    <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                  </button>
                </div>
                <button type="button" class="text-[12.5px] font-medium text-blue-600 hover:text-blue-700"
                  @click="socialMedia.push({ platform: '', url: '' })">
                  + Tambah Media Sosial
                </button>
              </div>
            </div>
          </div>

          <!-- Section 9: Beranda -->
          <div v-show="activeTab === 'beranda'" class="space-y-6">
            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <h3 class="text-[14px] font-semibold">Statistik Beranda</h3>
                <p class="text-[11.5px] text-[var(--text-muted)] mt-1">Ditampilkan di bawah hero. Maksimal 4 item.</p>
              </div>
              <div class="p-5 space-y-3">
                <div v-for="(stat, idx) in beranda.stats" :key="idx" class="flex items-center gap-2">
                  <select v-model="stat.icon" class="w-32 h-9 px-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] focus:outline-none">
                    <option value="school">Sekolah</option>
                    <option value="students">Siswa</option>
                    <option value="teacher">Guru</option>
                    <option value="map">Wilayah</option>
                    <option value="building">Gedung</option>
                    <option value="chart">Lainnya</option>
                  </select>
                  <input v-model="stat.value" type="text" placeholder="5.842" class="w-28 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  <input v-model="stat.label" type="text" placeholder="Satuan Pendidikan" class="flex-1 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  <button type="button" class="w-9 h-9 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center shrink-0" @click="beranda.stats.splice(idx, 1)">
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  </button>
                </div>
                <button v-if="beranda.stats.length < 4" type="button" class="text-[12.5px] font-medium text-blue-600 hover:text-blue-700" @click="beranda.stats.push({ icon: 'school', value: '', label: '' })">
                  + Tambah Statistik
                </button>
              </div>
            </div>

            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <h3 class="text-[14px] font-semibold">Sambutan Kepala Dinas</h3>
                <p class="text-[11.5px] text-[var(--text-muted)] mt-1">Kosongkan untuk menyembunyikan bagian sambutan.</p>
              </div>
              <div class="p-5 space-y-4">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-[12.5px] font-medium mb-1.5">Nama</label>
                    <input v-model="beranda.sambutan.nama" type="text" placeholder="Nama kepala dinas" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  </div>
                  <div>
                    <label class="block text-[12.5px] font-medium mb-1.5">Jabatan</label>
                    <input v-model="beranda.sambutan.jabatan" type="text" placeholder="Kepala Dinas" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  </div>
                  <div>
                    <label class="block text-[12.5px] font-medium mb-1.5">Foto (URL atau ID media)</label>
                    <input v-model="beranda.sambutan.foto_url" type="text" placeholder="https://... atau 12345" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  </div>
                  <div>
                    <label class="block text-[12.5px] font-medium mb-1.5">Badge</label>
                    <input v-model="beranda.sambutan.badge" type="text" placeholder="Kepala Dinas" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  </div>
                </div>
                <div>
                  <label class="block text-[12.5px] font-medium mb-1.5">Judul Sambutan</label>
                  <input v-model="beranda.sambutan.judul" type="text" placeholder="Membangun Pendidikan yang Berkarakter" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                </div>
                <div v-for="n in 3" :key="n">
                  <label class="block text-[12.5px] font-medium mb-1.5">Paragraf {{ n }}</label>
                  <textarea v-model="beranda.sambutan[`paragraf_${n}`]" rows="3" :placeholder="`Paragraf ${n}`" class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none resize-y"></textarea>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-[12.5px] font-medium mb-1.5">Kota Tanda Tangan</label>
                    <input v-model="beranda.sambutan.ttd_kota" type="text" placeholder="Kupang" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  </div>
                  <div>
                    <label class="block text-[12.5px] font-medium mb-1.5">Tanggal Tanda Tangan</label>
                    <input v-model="beranda.sambutan.ttd_tanggal" type="text" placeholder="1 Januari 2026" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  </div>
                </div>
              </div>
            </div>

            <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="p-5 border-b border-[var(--border)]">
                <h3 class="text-[14px] font-semibold">Mitra & Logo</h3>
              </div>
              <div class="p-5 space-y-3">
                <div v-for="(m, idx) in beranda.mitra" :key="idx" class="flex items-center gap-2">
                  <input v-model="m.name" type="text" placeholder="Nama mitra" class="w-40 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  <input v-model="m.url" type="url" placeholder="https://..." class="flex-1 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                  <div class="flex items-center gap-2 shrink-0">
                    <div class="w-9 h-9 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] overflow-hidden flex items-center justify-center">
                      <img v-if="m.logo_url" :src="m.logo_url" alt="Logo" class="w-full h-full object-contain p-1" />
                      <span v-else class="text-[10px] text-[var(--text-muted)]">Logo</span>
                    </div>
                    <button type="button" class="h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)] disabled:opacity-50" :disabled="uploadingMitraIndex === idx" @click="triggerMitraLogoUpload(idx)">
                      {{ uploadingMitraIndex === idx ? '...' : 'Upload Logo' }}
                    </button>
                    <button v-if="m.logo_url" type="button" class="w-9 h-9 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center shrink-0" @click="m.logo_url = ''" title="Hapus logo">
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                  </div>
                  <button type="button" class="w-9 h-9 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center shrink-0" @click="beranda.mitra.splice(idx, 1)">
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  </button>
                </div>
                <button type="button" class="text-[12.5px] font-medium text-blue-600 hover:text-blue-700" @click="beranda.mitra.push({ name: '', url: '', logo_url: '' })">
                  + Tambah Mitra
                </button>
                <input ref="mitraLogoFileInput" type="file" accept="image/*" class="hidden" @change="onMitraLogoFileSelect" />
              </div>
            </div>

          </div>

          <!-- Section 10: Profil Pimpinan -->
          <div v-show="activeTab === 'pimpinan'" class="space-y-6">
              <!-- Biodata -->
              <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
                <div class="p-5 border-b border-[var(--border)]">
                  <h3 class="text-[14px] font-semibold">Biodata Pimpinan</h3>
                </div>
                <div class="p-5 space-y-4">
                  <div class="flex flex-wrap items-center gap-3 sm:gap-5">
                    <div class="relative w-20 h-24 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] overflow-hidden flex items-center justify-center shrink-0">
                      <img v-if="pimpinan.foto_url" :src="pimpinan.foto_url" alt="Foto" class="w-full h-full object-cover" />
                      <svg v-else class="w-6 h-6 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                      <div :id="pimpinanUploaderId" :data-hs-file-upload="pimpinanUploaderConfig" class="absolute bottom-1 right-1">
                        <div data-hs-file-upload-preview class="hidden"></div>
                        <button type="button" class="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md hover:bg-blue-700" data-hs-file-upload-trigger data-allow-mismatch="class" aria-label="Upload foto">
                          <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                        </button>
                        <div class="hidden" data-hs-file-upload-previews></div>
                      </div>
                    </div>
                    <div class="grow">
                      <div class="flex items-center gap-x-2">
                        <button type="button" class="py-2 px-3 inline-flex items-center gap-x-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700" @click="triggerPimpinanUpload">
                          <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                          Upload photo
                        </button>
                        <button type="button" class="py-2 px-3 inline-flex items-center gap-x-2 text-xs rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-red-500 hover:bg-[var(--border)]" @click="removePimpinanFoto">Delete</button>
                      </div>
                      <p class="text-[11px] text-[var(--text-muted)] mt-1">PNG/JPG, maks 5MB.</p>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><label class="block text-[12.5px] font-medium mb-1.5">Nama</label><input v-model="pimpinan.nama" type="text" placeholder="Nama lengkap + gelar" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" /></div>
                    <div><label class="block text-[12.5px] font-medium mb-1.5">Jabatan</label><input v-model="pimpinan.jabatan" type="text" placeholder="Kepala Dinas" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" /></div>
                    <div><label class="block text-[12.5px] font-medium mb-1.5">NIP</label><input v-model="pimpinan.nip" type="text" placeholder="NIP" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" /></div>
                    <div><label class="block text-[12.5px] font-medium mb-1.5">Badge</label><input v-model="pimpinan.badge" type="text" placeholder="Kepala Dinas" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" /></div>
                    <div><label class="block text-[12.5px] font-medium mb-1.5">Tempat Lahir</label><input v-model="pimpinan.tempat_lahir" type="text" placeholder="Kupang" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" /></div>
                    <div><label class="block text-[12.5px] font-medium mb-1.5">Tanggal Lahir</label><input v-model="pimpinan.tanggal_lahir" type="text" placeholder="12 Mei 1970" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" /></div>
                    <div><label class="block text-[12.5px] font-medium mb-1.5">Pangkat</label><input v-model="pimpinan.pangkat" type="text" placeholder="Pembina Utama Muda" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" /></div>
                    <div><label class="block text-[12.5px] font-medium mb-1.5">Golongan</label><input v-model="pimpinan.golongan" type="text" placeholder="IV/c" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" /></div>
                    <div><label class="block text-[12.5px] font-medium mb-1.5">Periode</label><input v-model="pimpinan.periode" type="text" placeholder="2023 - Sekarang" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" /></div>
                    <div><label class="block text-[12.5px] font-medium mb-1.5">Status</label><input v-model="pimpinan.status" type="text" placeholder="Aktif" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" /></div>
                  </div>
                </div>
              </div>

              <!-- Sambutan -->
              <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
                <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
                  <h3 class="text-[14px] font-semibold">Sambutan</h3>
                  <button type="button" class="text-[12px] text-blue-600 hover:underline" @click="pimpinan.sambutan.push('')">+ Tambah Paragraf</button>
                </div>
                <div class="p-5 space-y-4">
                  <div><label class="block text-[12.5px] font-medium mb-1.5">Judul Sambutan</label><input v-model="pimpinan.sambutan_judul" type="text" placeholder="Sambutan Kepala Dinas" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" /></div>
                  <div v-for="(p, i) in pimpinan.sambutan" :key="i" class="flex gap-2">
                    <textarea v-model="pimpinan.sambutan[i]" rows="3" :placeholder="`Paragraf ${i + 1}`" class="flex-1 px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none resize-y"></textarea>
                    <button type="button" class="w-8 h-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100 shrink-0" @click="pimpinan.sambutan.splice(i, 1)">×</button>
                  </div>
                  <div class="grid grid-cols-2 gap-4">
                    <div><label class="block text-[12.5px] font-medium mb-1.5">Kota TTD</label><input v-model="pimpinan.ttd_kota" type="text" placeholder="Kupang" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" /></div>
                    <div><label class="block text-[12.5px] font-medium mb-1.5">Tanggal TTD</label><input v-model="pimpinan.ttd_tanggal" type="text" placeholder="1 Januari 2026" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" /></div>
                  </div>
                </div>
              </div>

              <!-- Visi & Misi -->
              <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
                <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
                  <h3 class="text-[14px] font-semibold">Visi & Misi Pimpinan</h3>
                  <button type="button" class="text-[12px] text-blue-600 hover:underline" @click="pimpinan.misi_list.push('')">+ Tambah Misi</button>
                </div>
                <div class="p-5 space-y-4">
                  <div><label class="block text-[12.5px] font-medium mb-1.5">Visi Singkat</label><AdminRichTextEditor v-model="pimpinan.visi_singkat" /></div>
                  <div v-for="(m, i) in pimpinan.misi_list" :key="i" class="flex gap-2">
                    <input v-model="pimpinan.misi_list[i]" type="text" :placeholder="`Misi ${i + 1}`" class="flex-1 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    <button type="button" class="w-8 h-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100 shrink-0" @click="pimpinan.misi_list.splice(i, 1)">×</button>
                  </div>
                </div>
              </div>

              <!-- Karier -->
              <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
                <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
                  <h3 class="text-[14px] font-semibold">Riwayat Karier</h3>
                  <button type="button" class="text-[12px] text-blue-600 hover:underline" @click="pimpinan.karier.push({ periode: '', jabatan: '', unit: '', deskripsi: '' })">+ Tambah Karier</button>
                </div>
                <div class="p-5 space-y-3">
                  <div v-for="(k, i) in pimpinan.karier" :key="i" class="border border-[var(--border)] rounded-xl p-3 space-y-2">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input v-model="k.periode" type="text" placeholder="Periode, cth: 2020-2023" class="h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                      <input v-model="k.unit" type="text" placeholder="Unit kerja" class="h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    </div>
                    <input v-model="k.jabatan" type="text" placeholder="Jabatan" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    <div class="flex gap-2">
                      <input v-model="k.deskripsi" type="text" placeholder="Deskripsi singkat" class="flex-1 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                      <button type="button" class="w-8 h-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100 shrink-0" @click="pimpinan.karier.splice(i, 1)">×</button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Pendidikan -->
              <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
                <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
                  <h3 class="text-[14px] font-semibold">Riwayat Pendidikan</h3>
                  <button type="button" class="text-[12px] text-blue-600 hover:underline" @click="pimpinan.pendidikan.push({ jenjang: '', institusi: '', gelar: '', tahun: '' })">+ Tambah Pendidikan</button>
                </div>
                <div class="p-5 space-y-3">
                  <div v-for="(e, i) in pimpinan.pendidikan" :key="i" class="border border-[var(--border)] rounded-xl p-3 space-y-2">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input v-model="e.jenjang" type="text" placeholder="Jenjang, cth: S2" class="h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                      <input v-model="e.institusi" type="text" placeholder="Institusi" class="h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                      <input v-model="e.gelar" type="text" placeholder="Gelar" class="h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                      <input v-model="e.tahun" type="text" placeholder="Tahun lulus" class="h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    </div>
                    <div class="flex justify-end"><button type="button" class="text-[12px] text-red-600 hover:underline" @click="pimpinan.pendidikan.splice(i, 1)">Hapus</button></div>
                  </div>
                </div>
              </div>

              <!-- Penghargaan -->
              <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
                <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
                  <h3 class="text-[14px] font-semibold">Penghargaan</h3>
                  <button type="button" class="text-[12px] text-blue-600 hover:underline" @click="pimpinan.penghargaan.push({ nama: '', tahun: '', pemberi: '' })">+ Tambah Penghargaan</button>
                </div>
                <div class="p-5 space-y-3">
                  <div v-for="(a, i) in pimpinan.penghargaan" :key="i" class="flex gap-2">
                    <input v-model="a.nama" type="text" placeholder="Nama penghargaan" class="flex-1 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    <input v-model="a.tahun" type="text" placeholder="Tahun" class="w-24 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    <input v-model="a.pemberi" type="text" placeholder="Pemberi" class="w-32 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    <button type="button" class="w-8 h-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100 shrink-0" @click="pimpinan.penghargaan.splice(i, 1)">×</button>
                  </div>
                </div>
              </div>

              <!-- Program -->
              <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
                <div class="p-5 border-b border-[var(--border)] flex items-center justify-between">
                  <h3 class="text-[14px] font-semibold">Program Unggulan</h3>
                  <button type="button" class="text-[12px] text-blue-600 hover:underline" @click="pimpinan.program.push({ nama: '', target: '', capaian: '' })">+ Tambah Program</button>
                </div>
                <div class="p-5 space-y-3">
                  <div v-for="(p, i) in pimpinan.program" :key="i" class="flex gap-2">
                    <input v-model="p.nama" type="text" placeholder="Nama program" class="flex-1 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    <input v-model="p.target" type="text" placeholder="Target" class="w-24 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    <input v-model="p.capaian" type="text" placeholder="Capaian" class="w-32 h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" />
                    <button type="button" class="w-8 h-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100 shrink-0" @click="pimpinan.program.splice(i, 1)">×</button>
                  </div>
                </div>
              </div>

              <!-- Kontak -->
              <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
                <div class="p-5 border-b border-[var(--border)]">
                  <h3 class="text-[14px] font-semibold">Kontak Pimpinan</h3>
                </div>
                <div class="p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div><label class="block text-[12.5px] font-medium mb-1.5">Telepon</label><input v-model="pimpinan.kontak.telepon" type="text" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" /></div>
                  <div><label class="block text-[12.5px] font-medium mb-1.5">Email</label><input v-model="pimpinan.kontak.email" type="text" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" /></div>
                  <div><label class="block text-[12.5px] font-medium mb-1.5">Alamat</label><input v-model="pimpinan.kontak.alamat" type="text" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px] focus:outline-none" /></div>
                </div>
              </div>
          </div>
        </main>
      </div>

      <!-- RIGHT: Sidebar widgets -->
      <aside class="lg:sticky lg:top-[88px] lg:self-start space-y-4">
        <!-- Preview Publik -->
        <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
          <div class="p-4 border-b border-[var(--border)] flex items-center justify-between">
            <span class="text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Preview Publik</span>
            <span class="inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Live
            </span>
          </div>
          <div class="p-4">
            <div class="bg-[var(--surface-2)] rounded-xl p-4 border border-[var(--border)]">
              <div class="flex items-center gap-2.5 mb-2">
                <div class="w-10 h-10 rounded-lg bg-transparent flex items-center justify-center text-[var(--text-muted)] text-[11px] font-bold shrink-0 overflow-hidden">
                  <img v-if="umum.logo_url" :src="umum.logo_url" class="w-full h-full object-contain" />
                  <span v-else>NTT</span>
                </div>
                <div class="min-w-0">
                  <div class="text-[13px] font-semibold truncate">{{ umum.singkatan || 'DISDIKBUD NTT' }}</div>
                  <div class="text-[10.5px] text-[var(--text-muted)] truncate">{{ umum.tagline || 'Cerdas Berbudaya' }}</div>
                </div>
              </div>
              <p class="text-[11px] text-[var(--text-secondary)] line-clamp-2 mt-2">{{ (profil.visi || '').replace(/<[^>]*>/g, '').slice(0, 120) || 'Terwujudnya Masyarakat Nusa Tenggara Timur yang Cerdas, Berbudaya, dan Berdaya Saing...' }}</p>
              <div class="flex items-center gap-4 mt-3 text-[11px] text-[var(--text-muted)]">
                <span><span class="font-semibold text-[var(--text)]">{{ misiList.length }}</span> Misi</span>
                <span><span class="font-semibold text-[var(--text)]">{{ strukturList.length }}</span> Pejabat</span>
              </div>
            </div>
            <button type="button" class="mt-3 w-full h-8 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)] flex items-center justify-center gap-1.5" @click="openPreview">
              Buka Halaman Profil Publik
              <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>
            </button>
          </div>
        </div>

        <!-- Status Kelengkapan -->
        <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
          <div class="p-4 border-b border-[var(--border)]">
            <h4 class="text-[14px] font-semibold">Status Kelengkapan</h4>
          </div>
          <div class="p-4 space-y-3">
            <div class="flex items-center justify-between text-[12px]">
              <span class="text-[var(--text-secondary)]">Progress</span>
              <span class="font-semibold text-[var(--text)]">{{ completenessPercent }}% Lengkap</span>
            </div>
            <div class="w-full h-2 rounded-full bg-[var(--surface-2)] overflow-hidden">
              <div class="h-full rounded-full bg-blue-600 transition-all" :style="{ width: completenessPercent + '%' }"></div>
            </div>
            <div class="space-y-2 pt-1">
              <div v-for="item in completenessItems" :key="item.label" class="flex items-center justify-between text-[12px]">
                <div class="flex items-center gap-2">
                  <svg v-if="item.done" class="w-4 h-4 text-emerald-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  <svg v-else class="w-4 h-4 text-amber-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                  <span class="text-[var(--text)]">{{ item.label }}</span>
                </div>
                <span v-if="item.note" class="text-[10.5px] text-amber-600">{{ item.note }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Tips Pengelolaan -->
        <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
          <div class="p-4 border-b border-[var(--border)] flex items-center gap-2">
            <svg class="w-4 h-4 text-[var(--text-muted)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>
            <h4 class="text-[14px] font-semibold">Tips Pengelolaan</h4>
          </div>
          <ul class="p-4 space-y-2 text-[12px] text-[var(--text-secondary)]">
            <li class="flex items-start gap-2"><span class="text-[var(--text-muted)] mt-0.5">•</span>Visi misi harus sesuai RPJMD Provinsi NTT terbaru.</li>
            <li class="flex items-start gap-2"><span class="text-[var(--text-muted)] mt-0.5">•</span>Update struktur organisasi setiap ada mutasi/pejabat baru.</li>
            <li class="flex items-start gap-2"><span class="text-[var(--text-muted)] mt-0.5">•</span>Foto pejabat formal background merah/biru, 500×500px.</li>
            <li class="flex items-start gap-2"><span class="text-[var(--text-muted)] mt-0.5">•</span>Alamat & kontak diverifikasi setiap 6 bulan.</li>
          </ul>
        </div>

        <!-- Riwayat Perubahan -->
        <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
          <div class="p-4 border-b border-[var(--border)]">
            <h4 class="text-[14px] font-semibold">Riwayat Perubahan</h4>
          </div>
          <div class="p-4 space-y-4">
            <div v-for="entry in historyData" :key="entry.id" class="flex gap-3">
              <div class="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-[11px] font-semibold shrink-0">{{ entry.initials }}</div>
              <div class="flex-1 min-w-0">
                <div class="text-[12.5px] font-medium text-[var(--text)]">{{ entry.name }}</div>
                <div class="text-[11.5px] text-[var(--text-secondary)]">{{ entry.action }}</div>
                <div class="flex items-center gap-1 mt-1 text-[10.5px] text-[var(--text-muted)]">
                  <svg class="w-3 h-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  {{ entry.date }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>

    <!-- Footer save bar -->
    <div class="fixed bottom-0 left-0 right-0 lg:left-[280px] z-20 bg-[var(--surface)]/95 backdrop-blur border-t border-[var(--border)] px-4 lg:px-8 py-3 flex items-center justify-between gap-3">
      <div class="flex items-center gap-3 text-[12.5px] text-[var(--text-muted)]">
        <span class="inline-flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
          Semua perubahan tersimpan
        </span>
        <span class="hidden sm:inline">•</span>
        <span class="hidden sm:inline">Draft otomatis disimpan • {{ lastDraftSaved }}</span>
      </div>
      <div class="flex items-center gap-2">
        <button type="button" class="h-8 px-3.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)]" @click="resetChanges">Batal</button>
        <button type="button" class="h-8 px-3.5 rounded-lg bg-blue-600 text-white text-[12.5px] font-semibold flex items-center gap-1.5 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed" :disabled="saving" @click="saveAll">
          <svg v-if="saving" class="w-3.5 h-3.5 animate-spin" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
          <svg v-else class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 0-2-2V5a2 2 0 0 0 2-2h11l5 5v11a2 2 0 0 0-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
          {{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}
        </button>
        <button type="button" class="h-8 px-3.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[12.5px] font-medium flex items-center gap-1.5 hover:bg-[var(--surface-2)] disabled:opacity-50 disabled:cursor-not-allowed" :disabled="saving" @click="saveAndPreview">
          <svg class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>
          Simpan & Pratinjau
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { cloneTupoksiDefaults, normalizeBidang, normalizeFungsi } from '~/utils/profil-data'
import type { FungsiItem, PilarItem } from '~/utils/profil-data'

definePageMeta({ layout: 'admin', middleware: 'auth' })

// --- Data models ---
const activeTab = ref('umum')

watch(activeTab, (tab) => {
  if (tab === 'pimpinan') {
    setTimeout(() => {
      try {
        ;(window as any).HSStaticMethods?.autoInit?.()
        getPimpinanUploader()?.dropzone?.removeAllFiles(true)
      } catch {}
    }, 100)
  }
})
const saving = ref(false)
const error = ref('')
const uploadingLogo = ref(false)
const logoFileInput = ref<HTMLInputElement | null>(null)
const uploadingMitraIndex = ref<number | null>(null)
const mitraLogoFileInput = ref<HTMLInputElement | null>(null)

// Foto Sejarah upload
const fotoSejarahFileInput = ref<HTMLInputElement | null>(null)

function triggerFotoSejarahUpload() {
  fotoSejarahFileInput.value?.click()
}

async function onFotoSejarahFileSelect(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (file.size > 5 * 1024 * 1024) {
    error.value = 'File melebihi 5MB'
    input.value = ''
    return
  }
  error.value = ''
  try {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('maxMB', '5')
    const r: any = await $fetch('/api/upload', { method: 'POST', body: fd })
    const url = r.imageLink || r.thumbnail || r.viewLink || r.contentLink || ''
    if (url && fotoSejarahList.value.length < 3) {
      fotoSejarahList.value.push(url)
    }
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Upload gagal'
  } finally {
    input.value = ''
  }
}

// Gambar timeline sejarah upload
const sejarahGambarFileInput = ref<HTMLInputElement | null>(null)
const uploadingSejarahGambarIdx = ref<number | null>(null)
const sejarahGambarUploadProgress = ref(0)

function triggerSejarahGambarUpload(idx: number) {
  uploadingSejarahGambarIdx.value = idx
  sejarahGambarFileInput.value?.click()
}

async function onSejarahGambarFileSelect(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  const idx = uploadingSejarahGambarIdx.value
  if (!file || idx === null) { input.value = ''; return }
  if (file.size > 5 * 1024 * 1024) {
    error.value = 'File melebihi 5MB'
    input.value = ''
    return
  }
  error.value = ''
  sejarahGambarUploadProgress.value = 0
  try {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('maxMB', '5')
    const url = await new Promise<string>((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable) {
          sejarahGambarUploadProgress.value = Math.round((ev.loaded / ev.total) * 100)
        } else {
          if (sejarahGambarUploadProgress.value < 90) {
            sejarahGambarUploadProgress.value = Math.min(90, sejarahGambarUploadProgress.value + 10)
          }
        }
      }
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const r = JSON.parse(xhr.responseText)
            resolve(r.imageLink || r.thumbnail || r.viewLink || r.contentLink || '')
          } catch {
            resolve('')
          }
        } else {
          reject(new Error('Upload gagal'))
        }
      }
      xhr.onerror = () => reject(new Error('Upload gagal'))
      xhr.open('POST', '/api/upload')
      xhr.send(fd)
    })
    sejarahGambarUploadProgress.value = 100
    if (url && idx !== null) {
      sejarahList.value[idx]!.gambar = url
    }
    await new Promise((r) => setTimeout(r, 500))
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Upload gagal'
  } finally {
    input.value = ''
    uploadingSejarahGambarIdx.value = null
    sejarahGambarUploadProgress.value = 0
  }
}

// Bagan struktur
const baganUrl = ref('')
const zoomBagan = ref(false)
const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
const baganUploaderId = `bagan-upload-${uid}`
const baganUploaderConfig = JSON.stringify({
  url: '/api/upload',
  paramName: 'file',
  acceptedFiles: 'image/*',
  maxFiles: 1,
  maxFilesize: 5,
  singleton: true,
  autoHideTrigger: false,
})
let baganPollTimer: ReturnType<typeof setInterval> | null = null

// Pejabat modal
const pejabatModal = ref<any>(null)
const editingPejabatIndex = ref<number | null>(null)

// Dasar Hukum modal
const dasarHukumModal = ref<any>(null)
const editingDasarHukumIndex = ref<number | null>(null)

function openAddDasarHukum() {
  editingDasarHukumIndex.value = null
  dasarHukumModal.value?.open()
}

function openEditDasarHukum(item: any, idx: number) {
  editingDasarHukumIndex.value = idx
  dasarHukumModal.value?.open(item, idx)
}

function onDasarHukumSaved(peraturan: any) {
  if (editingDasarHukumIndex.value !== null) {
    dasarHukumList.value[editingDasarHukumIndex.value] = peraturan
  } else {
    dasarHukumList.value.push(peraturan)
  }
  editingDasarHukumIndex.value = null
}

// Tupoksi upload (Preline multi-file)
const tupoksiUid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
const tupoksiUploaderId = `tupoksi-upload-${tupoksiUid}`
const tupoksiUploaderConfig = JSON.stringify({
  url: '/api/upload',
  paramName: 'file',
  acceptedFiles: '.pdf',
  maxFiles: 10,
  maxFilesize: 5,
  singleton: false,
  autoHideTrigger: false,
})
let tupoksiPollTimer: ReturnType<typeof setInterval> | null = null

function getTupoksiInstance() {
  const col = (window as any).$hsFileUploadCollection || []
  const el = document.getElementById(tupoksiUploaderId)
  return col.find((c: any) => c?.element?.el === el)?.element
}

function syncTupoksi() {
  const dz = getTupoksiInstance()?.dropzone
  if (!dz) return
  for (const f of dz.files) {
    if (f.status === 'success' && f.xhr && f.xhr.status === 200) {
      try {
        const res = f.xhr.response
        const r = typeof res === 'string' ? JSON.parse(res) : res
        if (r?.id) {
          const url = r.contentLink || r.viewLink || r.imageLink || r.thumbnail || `/api/media/${r.id}`
          const name = r.name || f.name || 'Dokumen Tupoksi'
          // Avoid duplicates
          if (!dokumenTupoksiList.value.some(d => d.url === url)) {
            dokumenTupoksiList.value.push({ url, name })
          }
        }
      } catch {}
    }
    if (f.status === 'error') error.value = f.error || 'Upload gagal'
  }
}

function openAddPejabat() {
  editingPejabatIndex.value = null
  pejabatModal.value?.open()
}

function openEditPejabat(item: any, idx: number) {
  editingPejabatIndex.value = idx
  pejabatModal.value?.open(item, idx)
}

function onPejabatSaved(pejabat: any) {
  if (editingPejabatIndex.value !== null) {
    strukturList.value[editingPejabatIndex.value] = pejabat
  } else {
    strukturList.value.push(pejabat)
  }
  editingPejabatIndex.value = null
}
const showToast = ref(false)
const toastMessage = ref('')

const umum = reactive({
  nama_dinas: '',
  nama_resmi: '',
  singkatan: '',
  tahun_berdiri: null as number | null,
  tagline: '',
  deskripsi_pendek: '',
  logo_url: '',
})

const profil = reactive({
  visi: '',
})

const misiList = ref<string[]>([])
const tujuanStrategis = ref('')
const budayaKerjaList = ref<{ nomor: number; teks: string; deskripsi: string }[]>([])
const petaJalanStrategis = ref('')
const renstraUrl = ref('')
const sejarahList = ref<{ tahun: number; periode: string; dekade: string; kategori: string; judul: string; subjudul: string; deskripsi: string; deskripsi2: string; poin: string[]; gambar: string; headerTeks: string; gradient: string; statNilai: string; statLabel: string }[]>([])
const sejarahNarasi = ref('')
const fotoSejarahList = ref<string[]>([])
const strukturList = ref<{ nama: string; jabatan: string; foto_url: string; nip: string; eselon: string; unit: string; email: string; telepon: string; periode: string; status: string; tampil: boolean }[]>([])
const bidangModal = ref<any>(null)
const cabangModal = ref<any>(null)
const editingBidangIdx = ref<number | null>(null)
const editingCabangIdx = ref<number | null>(null)

function openBidangModal(item?: any, idx?: number) {
  editingBidangIdx.value = (idx !== undefined && idx !== null) ? idx : null
  bidangModal.value?.open(item, idx)
}
function onBidangSaved(item: any) {
  if (editingBidangIdx.value === null) bidangList.value.push(item)
  else bidangList.value[editingBidangIdx.value] = item
  editingBidangIdx.value = null
}
function openCabangModal(item?: any, idx?: number) {
  editingCabangIdx.value = (idx !== undefined && idx !== null) ? idx : null
  cabangModal.value?.open(item, idx)
}
function onCabangSaved(item: any) {
  if (editingCabangIdx.value === null) cabangList.value.push(item)
  else cabangList.value[editingCabangIdx.value] = item
  editingCabangIdx.value = null
}
const strukturStats = ref<{ total_asn: number; unit_kerja: number; periode: string; perda: string }>({ total_asn: 412, unit_kerja: 23, periode: '2024-2029', perda: 'Perda No. 4 Tahun 2023' })
const bidangForm = ref<any>({ nama: '', staf: 0, email: '', seksiText: '', deskripsi: '', programText: '' })
const cabangForm = ref<any>({ wilayah: '', nama: '', kabupaten: '', koordinator: '', alamat: '', sekolah: 0 })
const bidangList = ref<any[]>([])
const bidangListEl = ref<HTMLElement | null>(null)
const cabangList = ref<any[]>([])
const cabangListEl = ref<HTMLElement | null>(null)

function resetBidangForm() { bidangForm.value = { nama: '', staf: 0, email: '', seksiText: '', deskripsi: '', programText: '' }; editingBidangIdx.value = null }
function saveBidang() {
  if (!bidangForm.value.nama) return
  const item = {
    nama: bidangForm.value.nama,
    staf: Number(bidangForm.value.staf) || 0,
    email: bidangForm.value.email,
    deskripsi: bidangForm.value.deskripsi,
    seksi: String(bidangForm.value.seksiText).split(',').map((s: string) => s.trim()).filter(Boolean),
    program: String(bidangForm.value.programText).split(',').map((s: string) => s.trim()).filter(Boolean),
  }
  if (editingBidangIdx.value === null) bidangList.value.push(item)
  else bidangList.value[editingBidangIdx.value] = item
  resetBidangForm()
}
function editBidang(idx: number) {
  const b = bidangList.value[idx]
  bidangForm.value = { nama: b.nama, staf: b.staf, email: b.email, seksiText: (b.seksi || []).join(', '), deskripsi: b.deskripsi, programText: (b.program || []).join(', ') }
  editingBidangIdx.value = idx
}
function resetCabangForm() { cabangForm.value = { wilayah: '', nama: '', kabupaten: '', koordinator: '', alamat: '', sekolah: 0 }; editingCabangIdx.value = null }
function saveCabang() {
  if (!cabangForm.value.nama) return
  const item = { ...cabangForm.value, sekolah: Number(cabangForm.value.sekolah) || 0 }
  if (editingCabangIdx.value === null) cabangList.value.push(item)
  else cabangList.value[editingCabangIdx.value] = item
  resetCabangForm()
}
function editCabang(idx: number) {
  cabangForm.value = { ...cabangList.value[idx] }
  editingCabangIdx.value = idx
}
const tugasPokok = ref('')
const fungsiList = ref<FungsiItem[]>([])
const dasarHukumList = ref<{ nama: string; tahun: string; deskripsi: string; jenis: string; file_url: string; file_name: string; ukuran: string }[]>([])
const dokumenTupoksiList = ref<{ url: string; name: string }[]>([])

const tupoksiMeta = reactive({
  pergub_nomor: '60/2022',
  pergub_mulai: '12 Agustus 2022',
  fungsi_catatan: 'Pergub No 60/2022 Pasal 4',
})
const pilarList = ref<PilarItem[]>([])
const wewenangProvinsi = ref<string[]>([])
const wewenangBukan = ref<string[]>([])
const wewenangCatatan = ref('')
const uptdList = ref<string[]>([])
const tupoksiCta = reactive({
  judul: '',
  deskripsi: '',
  badge: '',
  update: '',
  primaryLabel: '',
  primaryUrl: '',
  secondaryLabel: '',
  secondaryUrl: '',
})

const kontak = reactive({
  alamat: '',
  koordinat_lat: '',
  koordinat_lng: '',
  maps_embed_url: '',
  telepon: '',
  whatsapp: '',
  email: '',
  fax: '',
  hotline: '',
  jam_operasional: '',
})

const jamOperasional = ref<{ hari: string; aktif: boolean; mulai: string; selesai: string }[]>([
  { hari: 'Senin', aktif: true, mulai: '07:30', selesai: '15:30' },
  { hari: 'Selasa', aktif: true, mulai: '07:30', selesai: '15:30' },
  { hari: 'Rabu', aktif: true, mulai: '07:30', selesai: '15:30' },
  { hari: 'Kamis', aktif: true, mulai: '07:30', selesai: '15:30' },
  { hari: 'Jumat', aktif: true, mulai: '07:30', selesai: '11:30' },
  { hari: 'Sabtu', aktif: false, mulai: '', selesai: '' },
  { hari: 'Minggu', aktif: false, mulai: '', selesai: '' },
])

const branding = reactive({
  domain: '',
  warna_primary: '#2563eb',
  warna_secondary: '#1e40af',
  warna_accent: '#dc2626',
  seo_title: '',
  seo_description: '',
})

const socialMedia = ref<{ platform: string; url: string }[]>([])

const pimpinan = reactive({
  nama: '',
  jabatan: '',
  nip: '',
  foto_url: '',
  tempat_lahir: '',
  tanggal_lahir: '',
  pangkat: '',
  golongan: '',
  periode: '',
  status: '',
  badge: '',
  sambutan_judul: '',
  sambutan: [] as string[],
  ttd_kota: '',
  ttd_tanggal: '',
  visi_singkat: '',
  misi_list: [] as string[],
  karier: [] as { periode: string; jabatan: string; unit: string; deskripsi: string }[],
  pendidikan: [] as { jenjang: string; institusi: string; gelar: string; tahun: string }[],
  penghargaan: [] as { nama: string; tahun: string; pemberi: string }[],
  program: [] as { nama: string; target: string; capaian: string }[],
  kontak: { telepon: '', email: '', alamat: '' },
})
const pimpinanUploaderId = 'pimpinan-foto-upload'
const pimpinanUploaderConfig = JSON.stringify({
  url: '/api/upload',
  paramName: 'file',
  acceptedFiles: 'image/*',
  maxFiles: 1,
  maxFilesize: 5,
  singleton: true,
  autoHideTrigger: false,
})

function getPimpinanUploader() {
  const col = (window as any).$hsFileUploadCollection || []
  const el = document.getElementById(pimpinanUploaderId)
  return col.find((c: any) => c?.element?.el === el)?.element
}

function syncPimpinanFoto() {
  const dz = getPimpinanUploader()?.dropzone
  if (!dz) return
  for (const f of dz.files) {
    if (f.status === 'success' && f.xhr && f.xhr.status === 200) {
      try {
        const res = f.xhr.response
        const r = typeof res === 'string' ? JSON.parse(res) : res
        if (r?.id) {
          pimpinan.foto_url = r.imageLink || r.thumbnail || r.viewLink || `/api/media/${r.id}`
          try {
            dz.removeAllFiles(true)
          } catch {}
        }
      } catch {}
    }
    if (f.status === 'error') error.value = f.error || 'Upload gagal'
  }
}

function triggerPimpinanUpload() {
  const el = document.querySelector(`#${pimpinanUploaderId} [data-hs-file-upload-trigger]`) as HTMLElement | null
  el?.click()
}

function removePimpinanFoto() {
  pimpinan.foto_url = ''
  try {
    getPimpinanUploader()?.dropzone?.removeAllFiles(true)
  } catch {}
}

let pimpinanFotoPoll: ReturnType<typeof setInterval> | null = null
onMounted(() => {
  pimpinanFotoPoll = setInterval(syncPimpinanFoto, 700)
})
onBeforeUnmount(() => {
  if (pimpinanFotoPoll) clearInterval(pimpinanFotoPoll)
})

const beranda = reactive<{
  stats: { icon: string; value: string; label: string }[]
  sambutan: Record<string, any>
  mitra: { name: string; url: string; logo_url: string }[]
  ppid_url: string
  lapor_url: string
  newsletter_enabled: boolean
  newsletter_title: string
}>({
  stats: [],
  sambutan: {
    nama: '',
    jabatan: '',
    badge: '',
    foto_url: '',
    judul: '',
    paragraf_1: '',
    paragraf_2: '',
    paragraf_3: '',
    ttd_kota: '',
    ttd_tanggal: '',
  },
  mitra: [],
  ppid_url: '',
  lapor_url: '',
  newsletter_enabled: true,
  newsletter_title: '',
})

// --- Navigation ---
const navItems = [
  { key: 'umum', number: 1, label: 'Informasi Umum', desc: 'Logo, nama & deskripsi' },
  { key: 'visi', number: 2, label: 'Visi & Misi', desc: 'Visi, misi & sasaran' },
  { key: 'sejarah', number: 3, label: 'Sejarah Dinas', desc: 'Narasi & timeline' },
  { key: 'struktur', number: 4, label: 'Struktur Organisasi', desc: 'Bagan & pejabat' },
  { key: 'tugas', number: 5, label: 'Tugas & Fungsi', desc: 'Tupoksi & dasar hukum' },
  { key: 'kontak', number: 6, label: 'Kontak & Alamat', desc: 'Alamat, peta & jam' },
  { key: 'branding', number: 7, label: 'Info Website & Branding', desc: 'Domain, warna & SEO' },
  { key: 'sosmed', number: 8, label: 'Media Sosial', desc: 'Sosmed & link penting' },
  { key: 'beranda', number: 9, label: 'Beranda', desc: 'Statistik, sambutan & mitra' },
  { key: 'pimpinan', number: 10, label: 'Profil Pimpinan', desc: 'Biodata & sambutan' },
]

// --- Status ---
const lastUpdated = ref('15 Okt 2026')
const updatedBy = ref('Obeth Maga')
const lastDraftSaved = ref('15 Okt 2026 14:32')

// --- History entries (dynamic) ---
const { data: historyRaw, refresh: refreshHistory } = await useFetch<any[]>('/api/profil/history')
const historyData = computed(() => historyRaw.value || [])

// --- Original state snapshot for change detection ---
const originalState = ref<any>(null)

function takeSnapshot() {
  return JSON.stringify({
    visi: profil.visi,
    umum: { ...umum },
    misi: [...misiList.value],
    sejarah: JSON.stringify(sejarahList.value),
    struktur: JSON.stringify(strukturList.value),
    fungsi: [...fungsiList.value],
    tugasPokok: tugasPokok.value,
    tupoksiMeta: { ...tupoksiMeta },
    pilar: JSON.stringify(pilarList.value),
    wewenangProvinsi: JSON.stringify(wewenangProvinsi.value),
    wewenangBukan: JSON.stringify(wewenangBukan.value),
    wewenangCatatan: wewenangCatatan.value,
    uptd: JSON.stringify(uptdList.value),
    tupoksiCta: JSON.stringify(tupoksiCta),
    tujuanStrategis: tujuanStrategis.value,
    budayaKerja: JSON.stringify(budayaKerjaList.value),
    petaJalan: petaJalanStrategis.value,
    renstraUrl: renstraUrl.value,
    kontak: { ...kontak },
    jamOperasional: JSON.stringify(jamOperasional.value),
    branding: { ...branding },
    socialMedia: JSON.stringify(socialMedia.value),
    beranda: JSON.stringify(beranda),
    sejarahNarasi: sejarahNarasi.value,
    fotoSejarah: JSON.stringify(fotoSejarahList.value),
    baganUrl: baganUrl.value,
    dasarHukum: JSON.stringify(dasarHukumList.value),
    dokumenTupoksi: JSON.stringify(dokumenTupoksiList.value),
  })
}

// --- Completeness ---
const completenessPercent = computed(() => {
  let score = 0
  let total = 7
  if (umum.logo_url) score++
  if (profil.visi && misiList.value.length) score++
  if (sejarahList.value.length) score++
  if (strukturList.value.length) score++
  if (fungsiList.value.length || tugasPokok.value) score++
  if (kontak.alamat && kontak.telepon) score++
  if (branding.domain || branding.seo_title) score++
  return Math.round((score / total) * 100)
})

const completenessItems = computed(() => [
  { label: 'Logo & Identitas', done: !!umum.logo_url, note: '' },
  { label: 'Visi & Misi', done: !!(profil.visi && misiList.value.length), note: '' },
  { label: 'Sejarah Dinas', done: sejarahList.value.length > 0, note: '' },
  { label: 'Struktur Organisasi', done: strukturList.value.length > 0, note: strukturList.value.some(s => !s.foto_url) ? 'Kurang foto 2 pejabat' : '' },
  { label: 'Tupoksi', done: fungsiList.value.length > 0 || !!tugasPokok.value, note: '' },
  { label: 'Kontak & Alamat', done: !!(kontak.alamat && kontak.telepon), note: '' },
  { label: 'Branding Website', done: !!(branding.domain || branding.seo_title), note: '' },
])

// --- Load existing data ---
const { data: profilData, refresh: refreshProfil } = await useFetch<any>('/api/profil')
watch(profilData, (v) => {
  if (!v) return
  if (v.visi != null) profil.visi = v.visi
}, { immediate: true })

const { data: settingsData } = await useFetch<any>('/api/settings')

// Save original state snapshot when data loads (for change detection)
watch(settingsData, (v) => {
  if (!v) return
  setTimeout(() => {
    originalState.value = takeSnapshot()
  }, 500)
}, { once: true })

watch(settingsData, (v) => {
  if (!v) return
  umum.nama_dinas = v.nama_dinas ?? ''
  umum.nama_resmi = v.nama_resmi ?? ''
  umum.singkatan = v.singkatan ?? ''
  umum.tahun_berdiri = v.tahun_berdiri ? Number(v.tahun_berdiri) : null
  umum.tagline = v.tagline ?? ''
  umum.deskripsi_pendek = v.deskripsi_pendek ?? ''
  umum.logo_url = v.logo_url ?? ''

  if (v.misi_json) {
    try { misiList.value = JSON.parse(v.misi_json) } catch { misiList.value = [] }
  }
  if (v.sejarah_json) {
    try {
      const parsed = JSON.parse(v.sejarah_json)
      sejarahList.value = (Array.isArray(parsed) ? parsed : []).map((item: any) => ({
        tahun: item?.tahun ?? new Date().getFullYear(),
        periode: item?.periode ?? (item?.tahun ? String(item.tahun) : ''),
        dekade: item?.dekade ?? '',
        kategori: item?.kategori ?? '',
        judul: item?.judul ?? '',
        subjudul: item?.subjudul ?? '',
        deskripsi: item?.deskripsi ?? '',
        deskripsi2: item?.deskripsi2 ?? '',
        poin: Array.isArray(item?.poin) ? item.poin : [],
        gambar: item?.gambar ?? '',
        headerTeks: item?.headerTeks ?? '',
        gradient: item?.gradient ?? 'from-blue-600 to-indigo-700',
        statNilai: item?.statNilai ?? '',
        statLabel: item?.statLabel ?? '',
      }))
    } catch { sejarahList.value = [] }
  }
  if (v.sejarah_narasi != null) sejarahNarasi.value = v.sejarah_narasi
  if (v.foto_sejarah_json) {
    try {
      const parsed = JSON.parse(v.foto_sejarah_json)
      fotoSejarahList.value = Array.isArray(parsed) ? parsed : []
    } catch { fotoSejarahList.value = [] }
  }
  if (v.struktur_json) {
    try {
      const parsed = JSON.parse(v.struktur_json)
      strukturList.value = (Array.isArray(parsed) ? parsed : []).map((item: any) => ({
        nama: item.nama ?? '',
        jabatan: item.jabatan ?? '',
        foto_url: item.foto_url ?? '',
        nip: item.nip ?? '',
        eselon: item.eselon ?? '',
        unit: item.unit ?? item.bidang ?? '',
        email: item.email ?? '',
        telepon: item.telepon ?? '',
        periode: item.periode ?? '',
        status: item.status ?? 'Aktif',
        tampil: item.tampil ?? true,
      }))
    } catch { strukturList.value = [] }
  }
  if (v.bagan_struktur_url) baganUrl.value = v.bagan_struktur_url
  if (v.bidang_json) {
    try {
      const parsed = JSON.parse(v.bidang_json)
      bidangList.value = (Array.isArray(parsed) ? parsed : []).map(normalizeBidang)
    } catch { bidangList.value = [] }
  }
  if (v.cabang_dinas_json) { try { cabangList.value = JSON.parse(v.cabang_dinas_json) } catch { cabangList.value = [] } }
  if (v.struktur_stats_json) { try { Object.assign(strukturStats.value, JSON.parse(v.struktur_stats_json)) } catch {} }
  const tupoksiDefaults = cloneTupoksiDefaults()

  tugasPokok.value = v.tugas_pokok || tupoksiDefaults.tugasPokok
  if (v.fungsi_list_json) {
    const parsedFungsi = normalizeFungsi(v.fungsi_list_json)
    fungsiList.value = parsedFungsi.length ? parsedFungsi : tupoksiDefaults.fungsi
  } else {
    fungsiList.value = tupoksiDefaults.fungsi
  }

  tupoksiMeta.pergub_nomor = v.tupoksi_pergub_nomor ?? tupoksiDefaults.meta.nomor
  tupoksiMeta.pergub_mulai = v.tupoksi_pergub_mulai ?? tupoksiDefaults.meta.mulai
  tupoksiMeta.fungsi_catatan = v.fungsi_catatan ?? tupoksiDefaults.meta.fungsiCatatan

  if (v.tupoksi_pilar_json) {
    try {
      const parsed = JSON.parse(v.tupoksi_pilar_json)
      pilarList.value = Array.isArray(parsed) ? parsed : []
    } catch { pilarList.value = [] }
  } else {
    pilarList.value = tupoksiDefaults.pilar
  }

  if (v.wewenang_provinsi_json) {
    try {
      const parsed = JSON.parse(v.wewenang_provinsi_json)
      wewenangProvinsi.value = Array.isArray(parsed) ? parsed : []
    } catch { wewenangProvinsi.value = [] }
  } else {
    wewenangProvinsi.value = tupoksiDefaults.wewenangProvinsi
  }

  if (v.wewenang_bukan_json) {
    try {
      const parsed = JSON.parse(v.wewenang_bukan_json)
      wewenangBukan.value = Array.isArray(parsed) ? parsed : []
    } catch { wewenangBukan.value = [] }
  } else {
    wewenangBukan.value = tupoksiDefaults.wewenangBukan
  }

  wewenangCatatan.value = v.wewenang_catatan ?? tupoksiDefaults.wewenangCatatan

  if (v.uptd_json) {
    try {
      const parsed = JSON.parse(v.uptd_json)
      uptdList.value = Array.isArray(parsed) ? parsed : []
    } catch { uptdList.value = [] }
  } else {
    uptdList.value = tupoksiDefaults.uptd
  }

  Object.assign(tupoksiCta, tupoksiDefaults.cta)
  if (v.tupoksi_cta_json) {
    try {
      const parsed = JSON.parse(v.tupoksi_cta_json)
      if (parsed && typeof parsed === 'object') Object.assign(tupoksiCta, parsed)
    } catch {}
  }
  if (v.tujuan_strategis != null) tujuanStrategis.value = v.tujuan_strategis
  if (v.budaya_kerja_json) { try { budayaKerjaList.value = JSON.parse(v.budaya_kerja_json) } catch { budayaKerjaList.value = [] } }
  if (v.peta_jalan_strategis != null) petaJalanStrategis.value = v.peta_jalan_strategis
  if (v.renstra_url != null) renstraUrl.value = v.renstra_url
  if (v.dasar_hukum_json) {
    try {
      const parsed = JSON.parse(v.dasar_hukum_json)
      dasarHukumList.value = (Array.isArray(parsed) ? parsed : []).map((item: any) => ({
        nama: item.nama ?? '',
        tahun: item.tahun ?? '',
        deskripsi: item.deskripsi ?? '',
        jenis: item.jenis ?? '',
        file_url: item.file_url ?? '',
        file_name: item.file_name ?? '',
        ukuran: item.ukuran ?? '',
      }))
      if (!dasarHukumList.value.length) dasarHukumList.value = tupoksiDefaults.dasarHukum
    } catch { dasarHukumList.value = tupoksiDefaults.dasarHukum }
  } else {
    dasarHukumList.value = tupoksiDefaults.dasarHukum
  }
  if (v.dokumen_tupoksi_json) {
    try {
      const parsed = JSON.parse(v.dokumen_tupoksi_json)
      dokumenTupoksiList.value = Array.isArray(parsed) ? parsed : []
    } catch { dokumenTupoksiList.value = [] }
  }

  kontak.alamat = v.alamat ?? ''
  kontak.koordinat_lat = v.koordinat_lat ?? ''
  kontak.koordinat_lng = v.koordinat_lng ?? ''
  kontak.maps_embed_url = v.maps_embed_url ?? ''
  kontak.telepon = v.telepon ?? ''
  kontak.whatsapp = v.whatsapp ?? ''
  kontak.email = v.email_kontak ?? ''
  kontak.fax = v.fax ?? ''
  kontak.hotline = v.hotline ?? ''

  if (v.jam_operasional_json) {
    try { jamOperasional.value = JSON.parse(v.jam_operasional_json) } catch {}
  }

  branding.domain = v.domain_website ?? ''
  branding.warna_primary = v.warna_primary ?? '#2563eb'
  branding.warna_secondary = v.warna_secondary ?? '#1e40af'
  branding.warna_accent = v.warna_accent ?? '#dc2626'
  branding.seo_title = v.seo_title ?? ''
  branding.seo_description = v.seo_description ?? ''

  if (v.social_media_json) {
    try { socialMedia.value = JSON.parse(v.social_media_json) } catch { socialMedia.value = [] }
  }

  if (v.home_stats_json) {
    try {
      const parsed = JSON.parse(v.home_stats_json)
      beranda.stats = Array.isArray(parsed) ? parsed : []
    } catch { beranda.stats = [] }
  }
  if (v.home_sambutan_json) {
    try {
      const parsed = JSON.parse(v.home_sambutan_json)
      if (parsed && typeof parsed === 'object') Object.assign(beranda.sambutan, parsed)
    } catch {}
  }
  if (v.pimpinan_json) {
    try {
      const parsed = JSON.parse(v.pimpinan_json)
      if (parsed && typeof parsed === 'object') {
        Object.assign(pimpinan, {
          nama: parsed.nama ?? '',
          jabatan: parsed.jabatan ?? '',
          nip: parsed.nip ?? '',
          foto_url: parsed.foto_url ?? '',
          tempat_lahir: parsed.tempat_lahir ?? '',
          tanggal_lahir: parsed.tanggal_lahir ?? '',
          pangkat: parsed.pangkat ?? '',
          golongan: parsed.golongan ?? '',
          periode: parsed.periode ?? '',
          status: parsed.status ?? '',
          badge: parsed.badge ?? '',
          sambutan_judul: parsed.sambutan_judul ?? '',
          sambutan: Array.isArray(parsed.sambutan) ? parsed.sambutan : [],
          ttd_kota: parsed.ttd_kota ?? '',
          ttd_tanggal: parsed.ttd_tanggal ?? '',
          visi_singkat: parsed.visi_singkat ?? '',
          misi_list: Array.isArray(parsed.misi_list) ? parsed.misi_list : [],
          karier: Array.isArray(parsed.karier) ? parsed.karier : [],
          pendidikan: Array.isArray(parsed.pendidikan) ? parsed.pendidikan : [],
          penghargaan: Array.isArray(parsed.penghargaan) ? parsed.penghargaan : [],
          program: Array.isArray(parsed.program) ? parsed.program : [],
          kontak: { telepon: parsed.kontak?.telepon ?? '', email: parsed.kontak?.email ?? '', alamat: parsed.kontak?.alamat ?? '' },
        })
      }
    } catch {}
  }
  if (v.home_mitra_json) {
    try {
      const parsed = JSON.parse(v.home_mitra_json)
      beranda.mitra = Array.isArray(parsed) ? parsed : []
    } catch { beranda.mitra = [] }
  }
  beranda.ppid_url = v.ppid_url ?? ''
  beranda.lapor_url = v.lapor_url ?? ''
  beranda.newsletter_title = v.newsletter_title ?? ''
  beranda.newsletter_enabled = (v.newsletter_enabled ?? 'true') !== 'false'

  if (v.last_updated != null) lastUpdated.value = v.last_updated
  if (v.updated_by != null) updatedBy.value = v.updated_by
}, { immediate: true })

// --- Bagan Upload (Preline) ---
function getBaganInstance() {
  const col = (window as any).$hsFileUploadCollection || []
  const el = document.getElementById(baganUploaderId)
  return col.find((c: any) => c?.element?.el === el)?.element
}

function syncBagan() {
  const dz = getBaganInstance()?.dropzone
  if (!dz) return
  for (const f of dz.files) {
    if (f.status === 'success' && f.xhr && f.xhr.status === 200) {
      try {
        const res = f.xhr.response
        const r = typeof res === 'string' ? JSON.parse(res) : res
        if (r?.id) {
          baganUrl.value = r.imageLink || r.thumbnail || r.viewLink || `/api/media/${r.id}`
        }
      } catch {}
    }
    if (f.status === 'error') error.value = f.error || 'Upload gagal'
  }
}

function resetBagan() {
  baganUrl.value = ''
  try {
    getBaganInstance()?.dropzone?.removeAllFiles(true)
  } catch {}
}

function stripHtml(html: string): string {
  if (!html) return ''
  return html.replace(/<[^>]*>/g, '').trim()
}

function moveMisiUp(idx: number) {
  if (idx <= 0) return
  const item = misiList.value.splice(idx, 1)[0]
  if (item !== undefined) misiList.value.splice(idx - 1, 0, item)
}

function moveMisiDown(idx: number) {
  if (idx >= misiList.value.length - 1) return
  const item = misiList.value.splice(idx, 1)[0]
  if (item !== undefined) misiList.value.splice(idx + 1, 0, item)
}

function getInitials(name: string): string {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0]?.charAt(0).toUpperCase() || '?'
  return ((parts[0]?.charAt(0) || '') + (parts[parts.length - 1]?.charAt(0) || '')).toUpperCase()
}

function pejabatKey(item: any, idx: number): string {
  const base = [item?.nama, item?.nip, item?.email].filter(Boolean).join('|')
  return base || `pejabat-${idx}`
}

// --- Logo Upload ---
function triggerLogoUpload() {
  logoFileInput.value?.click()
}

async function onLogoFileSelect(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (file.size > 2 * 1024 * 1024) {
    error.value = 'File melebihi 2MB'
    input.value = ''
    return
  }
  uploadingLogo.value = true
  error.value = ''
  try {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('maxMB', '2')
    const r: any = await $fetch('/api/upload', { method: 'POST', body: fd })
    umum.logo_url = r.imageLink || r.thumbnail || r.driveImageLink || r.contentLink || ''
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Upload gagal'
  } finally {
    uploadingLogo.value = false
    input.value = ''
  }
}

// --- Mitra Logo Upload ---
function triggerMitraLogoUpload(idx: number) {
  uploadingMitraIndex.value = idx
  mitraLogoFileInput.value?.click()
}

async function onMitraLogoFileSelect(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  const idx = uploadingMitraIndex.value
  if (!file || idx === null) {
    input.value = ''
    uploadingMitraIndex.value = null
    return
  }
  if (file.size > 2 * 1024 * 1024) {
    error.value = 'File melebihi 2MB'
    input.value = ''
    uploadingMitraIndex.value = null
    return
  }
  error.value = ''
  try {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('maxMB', '2')
    const r: any = await $fetch('/api/upload', { method: 'POST', body: fd })
    const target = beranda.mitra[idx]
    if (target) {
      target.logo_url = r.imageLink || r.thumbnail || r.driveImageLink || r.contentLink || ''
    }
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Upload gagal'
  } finally {
    input.value = ''
    uploadingMitraIndex.value = null
  }
}

// --- Save ---
async function saveAll() {
  saving.value = true
  error.value = ''
  try {
    await $fetch('/api/profil', {
      method: 'PUT',
      body: { visi: profil.visi },
    })

    const settingsBody: Record<string, any> = {
      nama_dinas: umum.nama_dinas,
      nama_resmi: umum.nama_resmi,
      singkatan: umum.singkatan,
      tahun_berdiri: umum.tahun_berdiri != null ? String(umum.tahun_berdiri) : '',
      tagline: umum.tagline,
      deskripsi_pendek: umum.deskripsi_pendek,
      logo_url: umum.logo_url,

      misi_json: JSON.stringify(misiList.value),
      sejarah_json: JSON.stringify(sejarahList.value),
      sejarah_narasi: sejarahNarasi.value,
      foto_sejarah_json: JSON.stringify(fotoSejarahList.value),
      struktur_json: JSON.stringify(strukturList.value),
      bagan_struktur_url: baganUrl.value,
      bidang_json: JSON.stringify(bidangList.value),
      cabang_dinas_json: JSON.stringify(cabangList.value),
      struktur_stats_json: JSON.stringify(strukturStats.value),
      tugas_pokok: tugasPokok.value,
      tupoksi_pergub_nomor: tupoksiMeta.pergub_nomor,
      tupoksi_pergub_mulai: tupoksiMeta.pergub_mulai,
      fungsi_catatan: tupoksiMeta.fungsi_catatan,
      tupoksi_pilar_json: JSON.stringify(pilarList.value),
      fungsi_list_json: JSON.stringify(fungsiList.value),
      tujuan_strategis: tujuanStrategis.value,
      budaya_kerja_json: JSON.stringify(budayaKerjaList.value),
      peta_jalan_strategis: petaJalanStrategis.value,
      renstra_url: renstraUrl.value,
      dasar_hukum_json: JSON.stringify(dasarHukumList.value),
      dokumen_tupoksi_json: JSON.stringify(dokumenTupoksiList.value),
      wewenang_provinsi_json: JSON.stringify(wewenangProvinsi.value),
      wewenang_bukan_json: JSON.stringify(wewenangBukan.value),
      wewenang_catatan: wewenangCatatan.value,
      uptd_json: JSON.stringify(uptdList.value),
      tupoksi_cta_json: JSON.stringify(tupoksiCta),

      alamat: kontak.alamat,
      koordinat_lat: kontak.koordinat_lat,
      koordinat_lng: kontak.koordinat_lng,
      maps_embed_url: kontak.maps_embed_url,
      telepon: kontak.telepon,
      whatsapp: kontak.whatsapp,
      email_kontak: kontak.email,
      fax: kontak.fax,
      hotline: kontak.hotline,
      jam_operasional_json: JSON.stringify(jamOperasional.value),

      domain_website: branding.domain,
      warna_primary: branding.warna_primary,
      warna_secondary: branding.warna_secondary,
      warna_accent: branding.warna_accent,
      seo_title: branding.seo_title,
      seo_description: branding.seo_description,

      social_media_json: JSON.stringify(socialMedia.value),

      home_stats_json: JSON.stringify(beranda.stats),
      home_sambutan_json: JSON.stringify(beranda.sambutan),
      pimpinan_json: JSON.stringify(pimpinan),
      home_mitra_json: JSON.stringify(beranda.mitra),
      ppid_url: beranda.ppid_url,
      lapor_url: beranda.lapor_url,
      newsletter_title: beranda.newsletter_title,
      newsletter_enabled: beranda.newsletter_enabled ? 'true' : 'false',

      last_updated: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
    }
    await $fetch('/api/settings', { method: 'PUT', body: settingsBody })

    await refreshProfil()
    lastUpdated.value = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
    lastDraftSaved.value = new Date().toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    console.log('✅ Semua data profil tersimpan.')

    // Detect changes
    const before = originalState.value ? JSON.parse(originalState.value) : null
    const changes: string[] = []

    if (before) {
      if (before.visi !== profil.visi) changes.push('Ubah Visi')
      if (JSON.stringify(before.misi) !== JSON.stringify(misiList.value)) {
        const diff = misiList.value.length - before.misi.length
        if (diff > 0) changes.push(`Tambah ${diff} misi`)
        else if (diff < 0) changes.push(`Hapus ${Math.abs(diff)} misi`)
        else changes.push('Ubah Misi')
      }
      if (before.sejarah !== JSON.stringify(sejarahList.value)) changes.push('Update sejarah')
      if (before.struktur !== JSON.stringify(strukturList.value)) changes.push('Update struktur organisasi')
      if (JSON.stringify(before.fungsi) !== JSON.stringify(fungsiList.value)) changes.push('Ubah fungsi dinas')
      if (before.tugasPokok !== tugasPokok.value) changes.push('Ubah tugas pokok')
      if (before.tujuanStrategis !== tujuanStrategis.value) changes.push('Ubah tujuan strategis')
      if (before.sejarahNarasi !== sejarahNarasi.value) changes.push('Ubah narasi sejarah')
      if (before.fotoSejarah !== JSON.stringify(fotoSejarahList.value)) changes.push('Update foto sejarah')
      if (before.baganUrl !== baganUrl.value) changes.push('Update bagan struktur')
      if (before.dasarHukum !== JSON.stringify(dasarHukumList.value)) changes.push('Update dasar hukum')
      if (before.dokumenTupoksi !== JSON.stringify(dokumenTupoksiList.value)) changes.push('Update dokumen tupoksi')
      if (before.pilar !== JSON.stringify(pilarList.value)) changes.push('Update pilar tupoksi')
      if (
        before.wewenangProvinsi !== JSON.stringify(wewenangProvinsi.value) ||
        before.wewenangBukan !== JSON.stringify(wewenangBukan.value) ||
        before.wewenangCatatan !== wewenangCatatan.value
      ) changes.push('Update wewenang')
      if (before.uptd !== JSON.stringify(uptdList.value)) changes.push('Update UPTD')
      if (
        JSON.stringify(before.tupoksiCta) !== JSON.stringify(tupoksiCta) ||
        JSON.stringify(before.tupoksiMeta) !== JSON.stringify(tupoksiMeta)
      ) changes.push('Update CTA & meta tupoksi')

      // Check umum fields
      const umumChanged = before.umum && (
        before.umum.nama_dinas !== umum.nama_dinas ||
        before.umum.nama_resmi !== umum.nama_resmi ||
        before.umum.singkatan !== umum.singkatan ||
        before.umum.tagline !== umum.tagline ||
        before.umum.deskripsi_pendek !== umum.deskripsi_pendek ||
        before.umum.logo_url !== umum.logo_url ||
        before.umum.tahun_berdiri !== umum.tahun_berdiri
      )
      if (umumChanged) changes.push('Update identitas dinas')

      // Check kontak
      const kontakChanged = before.kontak && (
        before.kontak.alamat !== kontak.alamat ||
        before.kontak.telepon !== kontak.telepon ||
        before.kontak.whatsapp !== kontak.whatsapp ||
        before.kontak.email !== kontak.email ||
        before.kontak.fax !== kontak.fax ||
        before.kontak.hotline !== kontak.hotline ||
        before.kontak.maps_embed_url !== kontak.maps_embed_url ||
        before.kontak.koordinat_lat !== kontak.koordinat_lat ||
        before.kontak.koordinat_lng !== kontak.koordinat_lng ||
        before.kontak.jam_operasional !== kontak.jam_operasional
      )
      if (kontakChanged) changes.push('Update kontak & alamat')

      // Check branding
      const brandingChanged = before.branding && (
        before.branding.domain !== branding.domain ||
        before.branding.warna_primary !== branding.warna_primary ||
        before.branding.warna_secondary !== branding.warna_secondary ||
        before.branding.warna_accent !== branding.warna_accent ||
        before.branding.seo_title !== branding.seo_title ||
        before.branding.seo_description !== branding.seo_description
      )
      if (brandingChanged) changes.push('Update branding & SEO')

      // Check social media
      if (before.socialMedia !== JSON.stringify(socialMedia.value)) changes.push('Update media sosial')

      // Check beranda
      if (before.beranda !== JSON.stringify(beranda)) changes.push('Update konten beranda')

      // Check jam operasional
      if (before.jamOperasional !== JSON.stringify(jamOperasional.value)) changes.push('Update jam operasional')
    }

    // Log history entry only if changes detected
    if (changes.length > 0) {
      const action = changes.join(', ')
      try {
        await $fetch('/api/profil/history', { method: 'POST', body: { action } })
        await refreshHistory()
      } catch (e) {
        console.warn('Gagal menyimpan riwayat:', e)
      }
    }

    // Update original state snapshot
    originalState.value = takeSnapshot()

    toastMessage.value = 'Profil berhasil disimpan'
    showToast.value = true
    setTimeout(() => { showToast.value = false }, 3000)
    toastMessage.value = 'Profil berhasil disimpan'
    showToast.value = true
    setTimeout(() => { showToast.value = false }, 3000)
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}

function openPreview() {
  window.open(activeTab.value === 'tugas' ? '/tugas-fungsi' : '/visi-misi', '_blank')
}

function resetChanges() {
  // Reload data
  window.location.reload()
}

async function saveAndPreview() {
  await saveAll()
  openPreview()
}

const misiListEl = ref<HTMLElement | null>(null)
let misiSortable: any = null
const strukturListEl = ref<HTMLElement | null>(null)
let strukturSortable: any = null

onMounted(async () => {
  baganPollTimer = setInterval(syncBagan, 700)
  tupoksiPollTimer = setInterval(syncTupoksi, 700)
  // Auto-init Preline file upload
  try { (window as any).HSStaticMethods?.autoInit?.(['file-upload']) } catch (e) {}

  // Init Sortable for misi list
  try {
    const Sortable = (await import('sortablejs')).default
    if (misiListEl.value) {
      misiSortable = Sortable.create(misiListEl.value, {
        animation: 150,
        handle: '.misi-drag-handle',
        onEnd: (evt: any) => {
          if (evt.oldIndex === undefined || evt.newIndex === undefined || evt.oldIndex === evt.newIndex) return
          const item = misiList.value.splice(evt.oldIndex, 1)[0]
          if (item !== undefined) misiList.value.splice(evt.newIndex, 0, item)
        },
      })
    }
  } catch (e) {
    console.warn('Sortable.js not available', e)
  }
  // Init Sortable for bidang list
  try {
    const Sortable = (await import('sortablejs')).default
    if (bidangListEl.value) {
      Sortable.create(bidangListEl.value, {
        animation: 150,
        handle: '.bidang-drag-handle',
        onEnd: (evt: any) => {
          if (evt.oldIndex === undefined || evt.newIndex === undefined || evt.oldIndex === evt.newIndex) return
          const item = bidangList.value.splice(evt.oldIndex, 1)[0]
          if (item !== undefined) bidangList.value.splice(evt.newIndex, 0, item)
        },
      })
    }
  } catch (e) {
    console.warn('Sortable bidang not available', e)
  }

  // Init Sortable for cabang list
  try {
    const Sortable = (await import('sortablejs')).default
    if (cabangListEl.value) {
      Sortable.create(cabangListEl.value, {
        animation: 150,
        handle: '.cabang-drag-handle',
        onEnd: (evt: any) => {
          if (evt.oldIndex === undefined || evt.newIndex === undefined || evt.oldIndex === evt.newIndex) return
          const item = cabangList.value.splice(evt.oldIndex, 1)[0]
          if (item !== undefined) cabangList.value.splice(evt.newIndex, 0, item)
        },
      })
    }
  } catch (e) {
    console.warn('Sortable cabang not available', e)
  }

  // Init Sortable for pejabat list
  try {
    const Sortable = (await import('sortablejs')).default
    if (strukturListEl.value) {
      strukturSortable = Sortable.create(strukturListEl.value, {
        animation: 150,
        handle: '.pejabat-drag-handle',
        onEnd: (evt: any) => {
          if (evt.oldIndex === undefined || evt.newIndex === undefined || evt.oldIndex === evt.newIndex) return
          const item = strukturList.value.splice(evt.oldIndex, 1)[0]
          if (item !== undefined) strukturList.value.splice(evt.newIndex, 0, item)
        },
      })
    }
  } catch (e) {
    console.warn('Sortable pejabat not available', e)
  }

})

onBeforeUnmount(() => {
  if (baganPollTimer) clearInterval(baganPollTimer)
  if (tupoksiPollTimer) clearInterval(tupoksiPollTimer)
  if (misiSortable) misiSortable.destroy()
  if (strukturSortable) strukturSortable.destroy()
})
</script>

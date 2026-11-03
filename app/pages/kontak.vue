<template>
  <div class="min-h-screen bg-[#F8FAFC] text-slate-800 selection:bg-[#2563EB]/20">
    <!-- Hero -->
    <section class="relative min-h-[480px] overflow-hidden bg-gradient-to-br flex items-center justify-center from-[#0F4C75] via-[#144d7a] to-[#1E3A8A] text-white">
      <div class="absolute inset-0 tenun-pattern"></div>
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(37,99,235,0.35),transparent_60%)]"></div>
      <div class="absolute -right-24 -bottom-24 w-[520px] h-[520px] rounded-full bg-white/[0.06]"></div>
      <div class="absolute -left-20 -top-12 w-72 h-72 rounded-full border border-white/10"></div>

      <div class="relative w-full max-w-[1280px] px-4 md:px-6 py-7">
        <div class="flex items-center gap-2 text-[12px] font-medium text-blue-200/90">
          <NuxtLink :to="localePath('/')" class="hover:text-white">Beranda</NuxtLink>
          <span class="opacity-50">/</span>
          <span class="text-white font-semibold">{{ $t('nav.contact') }}</span>
          <span class="ml-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/40 text-[10px] font-bold tracking-widest uppercase text-emerald-100">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Respon 1x24 jam
          </span>
        </div>

        <div class="max-w-[620px]">
          <div class="mt-4 flex flex-wrap items-center gap-2.5 text-[11.5px]">
            <span
              class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/90 font-medium">Humas
              — Informasi Umum & Media</span>
            <span
              class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-[#0F4C75] font-bold shadow-sm">📍
              Kupang — Peta & arah tersedia di bawah</span>
          </div>
          <h1 class="mt-3 font-display font-black text-white text-[28px] md:text-[38px] leading-[1.1] tracking-tight">
            Hubungi Kami
          </h1>
          <p class="mt-3 text-[13.5px] md:text-[14.5px] leading-6 text-blue-100/90 font-medium">
            Kontak umum Humas Disdikbud NTT — alamat Jl. Polisi Militer No.2 Oebobo Kupang 85111 — respon 1x24 jam
            kerja. Untuk layanan pendidikan silakan kunjungi Layanan Publik.
          </p>
        </div>
      </div>
    </section>

    <main class="max-w-7xl mx-auto px-6 py-8 grid grid-cols-12 gap-8">
      <!-- Two column: info + form -->

      <!-- Left Info -->
      <section class="col-span-12 lg:col-span-5 space-y-8">
        <!-- Info -->
        <div class="bg-white rounded-[20px] p-5 border border-slate-200/70 shadow-[0_8px_32px_rgba(15,23,42,0.04)]">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-[18px] font-bold tracking-tight text-[#0F172A] flex items-center gap-2.5">
              <span class="w-8 h-8 rounded-[10px] bg-[#0F4C75] grid place-items-center text-white"><svg width="16"
                  height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path
                    d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.68A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.05 12.05 0 0 0 .57 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.03 12.03 0 0 0 2.81.57A2 2 0 0 1 22 16.92z">
                  </path>
                </svg></span>
              Informasi Kontak
            </h2>
            <span
              class="text-[11px] font-semibold bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-full text-slate-600">Respon
              1x24 jam</span>
          </div>

          <div class="space-y-5">

            <div class="flex gap-4">
              <div class="w-12 h-12 shrink-0 rounded-full bg-blue-50 grid place-items-center text-[#2563EB]"><svg
                  width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg></div>
              <div class="flex-1">
                <div class="text-[13px] font-semibold text-slate-900">Alamat Kantor</div>
                <div class="text-[13px] leading-5 text-slate-600 mt-1">Jl. Polisi Militer No.2, Oebobo, Kec. Oebobo,
                  Kota Kupang, NTT 85111</div>
                <div class="mt-2 flex gap-2"><button
                    class="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-900 text-white hover:bg-black">Lihat
                    di Google Maps</button><button
                    class="text-[11px] font-semibold px-2.5 py-1 rounded-full border border-slate-200 hover:bg-slate-50">Petunjuk
                    Arah</button></div>
              </div>
            </div>

            <div class="flex gap-4">
              <div class="w-12 h-12 shrink-0 rounded-full bg-blue-50 grid place-items-center text-[#2563EB]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path
                    d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.68A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.05 12.05 0 0 0 .57 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.03 12.03 0 0 0 2.81.57A2 2 0 0 1 22 16.92z">
                  </path>
                </svg>
              </div>
              <div class="flex-1">
                <div class="text-[13px] font-semibold text-slate-900">Telepon &amp; Fax</div>
                <div class="text-[13px] leading-5 text-slate-600 mt-1">
                  <div>{{ info.telepon || '-' }} - Kantor</div>
                  <div v-if="info.fax">{{ info.fax }} - Fax</div>
                </div>
                <button
                  class="mt-2 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-blue-600 text-white hover:bg-blue-700">Telepon
                  Sekarang</button>
              </div>
            </div>

            <div class="flex gap-4">
              <div class="w-12 h-12 shrink-0 rounded-full bg-orange-50 grid place-items-center text-orange-600">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
              </div>
              <div class="flex-1">
                <div class="text-[13px] font-semibold text-slate-900">Email Humas Umum</div>
                <div class="text-[13px] leading-5 text-slate-600 mt-1">
                  {{ info.email || '-' }}<br>
                  <span class="text-[11px] text-slate-500">Hanya untuk informasi umum, bukan pengajuan layanan</span>
                </div>
                <button
                  class="mt-2 text-[11px] font-semibold px-2.5 py-1 rounded-full border border-slate-200 hover:bg-slate-50">Kirim
                  Email</button>
              </div>
            </div>

            <div class="flex gap-4">
              <div class="w-12 h-12 shrink-0 rounded-full bg-slate-50 grid place-items-center text-slate-700">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
              </div>
              <div class="flex-1">
                <div class="flex items-center gap-2">
                  <div class="text-[13px] font-semibold text-slate-900">Jam Operasional</div>
                  <span
                    class="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                    <span class="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                    Tutup
                  </span>
                </div>
                <div class="text-[13px] leading-5 text-slate-600 mt-1">
                  <p class="text-[13px] text-slate-700" v-for="jam in jamList" :key="jam.hari">{{ jam.hari }} {{
                    jam.aktif ? jam.mulai + '-' + jam.selesai : 'Tutup' }}</p>
                  <p v-if="!jamList.length" class="text-[12px] text-slate-400">Senin-Kamis 07:30-15:30 · Jumat
                    07:30-11:00 · Sabtu-Minggu Tutup</p>
                </div>
              </div>
            </div>

            <div v-if="info.whatsapp" class="flex gap-4">
              <div class="w-12 h-12 shrink-0 rounded-full bg-emerald-50 grid place-items-center text-emerald-600"><svg
                  width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path
                    d="M12 2a10 10 0 0 0-8.66 15l-1.33 4.86L7 20.6A10 10 0 1 0 12 2Zm5.5 14.3c-.2.6-1.2 1.1-1.7 1.2-.4 0-.9.1-2.9-.6-2.5-1-4.1-3.6-4.2-3.8-.1-.2-1-1.3-1-2.5s.6-1.8.8-2c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5.2.5.7 1.7.8 1.8.1.2.1.3 0 .5s-.2.4-.3.5c-.1.2-.3.3-.4.5-.1.1-.3.3-.1.6.2.3 1 1.6 2.1 2.2 1.4.8 2.6 1 3 .8.1 0 .4-.2.5-.4.1-.2.1-.5 0-.7-.1-.1-.2-.2-.4-.3Z">
                  </path>
                </svg></div>
              <div class="flex-1">
                <div class="text-[13px] font-semibold text-slate-900">WhatsApp Humas</div>
                <div class="text-[13px] leading-5 text-slate-600 mt-1">{{ info.whatsapp }} (Humas Umum)<br><span
                    class="text-[11px] text-slate-500">Chat umum, bukan untuk ajukan layanan</span></div><button
                  class="mt-2 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-600 text-white hover:bg-emerald-700">Chat
                  WA</button>
              </div>
            </div>

            <div v-if="socialList.length">
              <div class="text-[12px] font-semibold text-slate-500 mb-2">Media Sosial Resmi</div>
              <div class="flex flex-wrap gap-2">
                <a v-for="(s, idx) in socialList" :key="idx" :href="s.url" target="_blank" rel="noopener"
                  class="group flex items-center gap-2 px-3 py-2 rounded-full bg-slate-50 border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition shrink-0">
                  <span v-if="s.platform === 'Facebook'"
                    class="w-8 h-8 rounded-full bg-white border border-slate-100 grid place-items-center text-slate-700 group-hover:text-[#2563EB] text-[11px] font-bold">F</span>
                  <span v-if="s.platform === 'Instagram'"
                    class="w-8 h-8 rounded-full bg-white border border-slate-100 grid place-items-center text-slate-700 group-hover:text-[#2563EB] text-[11px] font-bold">IG</span>
                  <span class="text-[11px] font-semibold text-slate-700">{{ s.platform }}</span>
                </a>
              </div>
            </div>
            <div class="mt-6 pt-6 border-t border-slate-100">
              <div
                class="mt-4 flex items-center gap-2 text-[11px] text-slate-500 bg-[#F8FAFC] border border-slate-100 rounded-xl px-3 py-2">
                <span class="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 grid place-items-center">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                  </svg>
                </span>Rata-rata respon <b class="text-slate-700">2.3 jam kerja</b>, <b class="text-slate-700">98%</b>
                tepat waktu
              </div>
            </div>
          </div>
        </div>

        <!-- Map -->
        <div
          class="bg-white rounded-[24px] p-5 md:p-8 border border-slate-200/70 shadow-[0_8px_32px_rgba(15,23,42,0.04)]">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-display text-[20px] md:text-[24px] font-bold text-[#0F172A] tracking-tight">Lokasi Kantor
            </h2>
            <button class="text-[12px] text-blue-600 hover:underline">Petunjuk Arah</button>
          </div>
          <div class="">
            <div>
              <div v-if="info.maps_embed_url" class="rounded-xl overflow-hidden border border-slate-200 h-[320px]"
                v-html="info.maps_embed_url"></div>
              <div v-else class="h-[320px] bg-slate-100 rounded-xl flex items-center justify-center text-slate-400">PETA
                KANTOR DISDIKBUD NTT</div>
              <p class="text-[12.5px] text-slate-600 mt-3">{{ info.alamat || '' }}</p>
              <div class="flex flex-wrap gap-2 mt-3">
                <button
                  class="h-9 px-4 rounded-xl border border-slate-200 bg-white text-[12.5px] font-semibold hover:bg-slate-50">Buka
                  Google Maps</button>
                <button
                  class="h-9 px-4 rounded-xl border border-slate-200 bg-white text-[12.5px] font-semibold hover:bg-slate-50">Buka
                  Waze</button>
                <button
                  class="h-9 px-4 rounded-xl border border-slate-200 bg-white text-[12.5px] font-semibold hover:bg-slate-50">Street
                  View</button>
              </div>
            </div>
            <div class="space-y-3">
              <div class="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <div class="text-[12px] font-semibold text-slate-500 mb-1">Koordinat</div>
                <p class="text-[13px] text-slate-700">{{ info.koordinat_lat || '-10.1772' }}, {{ info.koordinat_lng ||
                  '123.6073' }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section class="col-span-12 lg:col-span-7 space-y-8">
        <!-- Right form -->
        <div class="space-y-6">
          <div class="bg-blue-50 border border-blue-200 rounded-[20px] p-5 flex items-start gap-3">
            <span class="w-9 h-9 rounded-full bg-blue-600 text-white grid place-items-center shrink-0">!</span>
            <div>
              <div class="text-[13px] font-semibold text-blue-900">Butuh Layanan Pendidikan?</div>
              <p class="text-[12px] text-blue-800 mt-1">Butuh layanan seperti Legalisir Ijazah, Mutasi Siswa, Pendirian
                Sekolah, Beasiswa PIP? Silakan kunjungi halaman Layanan Publik untuk ajukan permohonan online. Halaman
                ini hanya untuk kontak umum humas.</p>
              <NuxtLink :to="localePath('/layanan')"
                class="inline-flex items-center gap-1.5 mt-2 text-[12px] font-semibold text-blue-700 hover:underline">
                Lihat Layanan Publik →</NuxtLink>
            </div>
          </div>

          <div
            class="bg-white rounded-[24px] p-6 md:p-8 border border-slate-200/70 shadow-[0_8px_32px_rgba(15,23,42,0.04)]">
            <div class="flex items-center justify-between mb-2">
              <h2 class="font-display text-[20px] md:text-[24px] font-bold text-[#0F172A] tracking-tight">Kirim Pesan ke
                Humas</h2>
              <span
                class="text-[11px] font-semibold px-2 py-0.5 rounded-full border border-emerald-200 text-emerald-700">Keamanan
                SSL Terjamin</span>
            </div>
            <p class="text-[13px] text-slate-500 mb-6">Form ini hanya untuk pertanyaan umum, kritik saran, kerjasama,
              dan media — bukan untuk ajukan layanan</p>

            <div v-if="ticket"
              class="mb-6 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-[13px] text-emerald-800">
              Pesan terkirim. Nomor tiket Anda: <span class="font-bold">{{ ticket }}</span>
            </div>

            <form class="grid grid-cols-1 md:grid-cols-2 gap-4" @submit.prevent="submit">
              <div>
                <label class="block text-[12.5px] font-medium mb-1.5 text-slate-700">Nama Lengkap *</label>
                <input v-model="form.name" type="text" required placeholder="Nama Anda"
                  class="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
              </div>
              <div>
                <label class="block text-[12.5px] font-medium mb-1.5 text-slate-700">Email *</label>
                <input v-model="form.email" type="email" required placeholder="email@contoh.com"
                  class="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
              </div>
              <div>
                <label class="block text-[12.5px] font-medium mb-1.5 text-slate-700">No HP / WA <span
                    class="text-slate-400">(opsional)</span></label>
                <input v-model="form.phone" type="tel" placeholder="08xx-xxxx-xxxx"
                  class="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
              </div>
              <div>
                <label class="block text-[12.5px] font-medium mb-1.5 text-slate-700">Kategori *</label>
                <select v-model="form.category" required
                  class="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                  <option value="">Pilih kategori umum</option>
                  <option value="Pertanyaan Umum">Pertanyaan Umum</option>
                  <option value="Kritik & Saran">Kritik & Saran</option>
                  <option value="Kerjasama & Kemitraan">Kerjasama & Kemitraan</option>
                  <option value="Media & Publikasi">Media & Publikasi</option>
                  <option value="Pengaduan Umum">Pengaduan Umum</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>
              <div class="md:col-span-2">
                <label class="block text-[12.5px] font-medium mb-1.5 text-slate-700">Subjek *</label>
                <input v-model="form.subject" type="text" required
                  placeholder="Contoh: Permohonan Informasi Kerjasama Media"
                  class="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
              </div>
              <div class="md:col-span-2">
                <label class="block text-[12.5px] font-medium mb-1.5 text-slate-700">Pesan *</label>
                <textarea v-model="form.message" rows="4" required
                  placeholder="Tulis pesan Anda secara rinci... untuk pertanyaan umum, kritik saran, kerjasama, atau media"
                  class="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-y"></textarea>
                <div class="text-[11px] text-slate-400 mt-1 text-right">{{ (form.message || '').length }} / 1000
                  karakter</div>
              </div>
              <div class="md:col-span-2 flex items-center gap-3">
                <label class="flex items-center gap-2 text-[12px] text-slate-600">
                  <input v-model="agree" type="checkbox" required class="w-4 h-4 rounded border-slate-300" />
                  Saya setuju dengan <a href="#" class="text-blue-600 hover:underline">kebijakan privasi</a> Disdikbud
                  NTT
                </label>
              </div>
              <div class="md:col-span-2">
                <label class="block text-[12.5px] font-medium mb-1.5 text-slate-700">Captcha: 3 + 4 = ? *</label>
                <input type="text" placeholder="Jawaban angka"
                  class="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
              </div>
              <div class="md:col-span-2 flex items-center justify-end gap-3">
                <button type="submit" :disabled="sending"
                  class="h-10 px-6 rounded-xl bg-[#0F4C75] text-white text-[13px] font-semibold hover:bg-[#164B8A] disabled:opacity-50 disabled:cursor-not-allowed">
                  {{ sending ? 'Mengirim...' : 'Kirim Pesan' }}
                </button>
                <button type="button" @click="resetForm"
                  class="h-10 px-5 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold text-slate-700 hover:bg-slate-50">Reset</button>
              </div>
              <p v-if="error" class="md:col-span-2 text-[12.5px] text-red-600">{{ error }}</p>
            </form>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="bg-white rounded-[20px] border border-slate-100 shadow-sm p-5 flex flex-col">
              <div class="w-10 h-10 rounded-full grid place-items-center bg-emerald-50 text-emerald-600"><svg width="20"
                  height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2a10 10 0 0 0-8.66 15l-1.33 4.86L7 20.6A10 10 0 1 0 12 2Z"></path>
                </svg></div>
              <div class="mt-3 text-[13px] font-bold text-slate-800">Chat WhatsApp</div>
              <div class="text-[12px] text-slate-500 mt-1 truncate">Humas Umum</div><button
                class="mt-4 h-9 rounded-full text-white text-[12px] font-semibold bg-emerald-600 hover:bg-emerald-700 transition">Chat
                Sekarang</button>
            </div>
            <div class="bg-white rounded-[20px] border border-slate-100 shadow-sm p-5 flex flex-col">
              <div class="w-10 h-10 rounded-full grid place-items-center bg-blue-50 text-[#2563EB]"><svg width="20"
                  height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path
                    d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.68A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.05 12.05 0 0 0 .57 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.03 12.03 0 0 0 2.81.57A2 2 0 0 1 22 16.92z">
                  </path>
                </svg></div>
              <div class="mt-3 text-[13px] font-bold text-slate-800">Telepon Kantor</div>
              <div class="text-[12px] text-slate-500 mt-1 truncate">{{ info.telepon || '-' }}</div>
              <button
                class="mt-4 h-9 rounded-full text-white text-[12px] font-semibold bg-[#2563EB] hover:bg-blue-700 transition">Telepon</button>
            </div>
            <div class="bg-white rounded-[20px] border border-slate-100 shadow-sm p-5 flex flex-col">
              <div class="w-10 h-10 rounded-full grid place-items-center bg-orange-50 text-orange-600"><svg width="20"
                  height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg></div>
              <div class="mt-3 text-[13px] font-bold text-slate-800">Email Humas</div>
              <div class="text-[12px] text-slate-500 mt-1 truncate">{{ info.email || '-' }}</div>
              <button
                class="mt-4 h-9 rounded-full text-white text-[12px] font-semibold bg-orange-500 hover:bg-orange-600 transition">Kirim
                Email</button>
            </div>
          </div>

          <!-- Cabang Dinas Wilayah -->
          <div v-if="cabangList.length" class="space-y-4">
            <div class="flex items-center justify-between">
              <h2 class="font-display text-[22px] md:text-[26px] font-bold text-[#0F172A] tracking-tight">Kantor Cabang
                Dinas Wilayah</h2>
              <span class="text-[12px] text-slate-500">{{ cabangList.length }} wilayah se-NTT • layanan dekat
                masyarakat</span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div v-for="(c, idx) in cabangList" :key="idx"
                class="rounded-2xl bg-white border border-slate-200 p-4 hover:shadow-[0_8px_24px_rgba(15,23,42,0.06)] hover:border-[#2563EB]/20 transition">
                <div class="flex items-center gap-2 mb-2">
                  <span class="w-8 h-8 rounded-lg bg-[#0F4C75] text-white text-[11px] font-bold grid place-items-center">{{
                    (c.wilayah || '').slice(0, 2).toUpperCase() }}</span>
                  <div class="min-w-0">
                    <div class="text-[11px] font-bold tracking-widest uppercase text-[#0F4C75]">{{ c.wilayah }}</div>
                    <div class="text-[13px] font-semibold text-[#0F172A] truncate">{{ c.nama }}</div>
                  </div>
                </div>
                <p class="text-[11.5px] text-slate-500 mb-2 line-clamp-2">{{ c.alamat || '' }}</p>
                <p v-if="c.telepon || c.kontak" class="text-[11.5px] text-slate-600">📞 {{ c.telepon || c.kontak }}</p>
                <p v-if="c.email" class="text-[11.5px] text-slate-600 truncate">✉ {{ c.email }}</p>
                <div class="flex gap-2 mt-3">
                  <button class="flex-1 h-8 rounded-lg bg-[#0F172A] text-white text-[11.5px] font-semibold">Lihat
                    Detail</button>
                  <button
                    class="h-8 px-3 rounded-lg border border-slate-200 bg-white text-[11.5px] font-semibold text-slate-700">Peta</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { parseJsonArray, normalizeBidang } from '~/utils/profil-data'

const localePath = useLocalePath()
const { data: settingsData } = await useFetch<any>('/api/settings')
const info = computed(() => settingsData.value || {})

const bidangList = computed(() => parseJsonArray<any>(info.value.bidang_json).map((b: any) => normalizeBidang(b)))
const cabangList = computed(() => parseJsonArray<any>(info.value.cabang_dinas_json))
const jamList = computed(() => parseJsonArray<any>(info.value.jam_operasional_json))
const socialList = computed(() => parseJsonArray<any>(info.value.social_media_json))

const sekretariat = computed(() => bidangList.value.find((b: any) => /sekretariat/i.test(b.nama)))
const bidangUtama = computed(() => bidangList.value.filter((b: any) => !/sekretariat/i.test(b.nama)))

const openFaq = ref<number | null>(0)
const faqList = [
  { q: 'Bagaimana cara menghubungi Humas Disdikbud NTT?', a: 'Hubungi via form Kirim Pesan di halaman ini, email disdikbud@nttprov.go.id, telepon (0380) 821234, atau WhatsApp Center Humas 0821-xxxx-xxxx pada jam kerja. Untuk respons cepat, gunakan WhatsApp Center.' },
  { q: 'Berapa jam operasional kantor dan humas?', a: 'Senin–Kamis 07:30–15:30, Jumat 07:30–11:00, Sabtu–Minggu tutup. Istirahat 12:00–13:00 WITA.' },
  { q: 'Berapa lama respon pesan di form kontak umum?', a: 'Rata-rata 2.3 jam kerja, 98% tepat waktu.' },
  { q: 'Apakah bisa datang langsung ke kantor tanpa janji?', a: 'Bisa, namun disarankan membuat janji terlebih dahulu via telepon/WhatsApp.' },
  { q: 'Apa alamat email humas yang benar?', a: 'disdikbud@nttprov.go.id (hanya untuk informasi umum, bukan pengajuan layanan).' },
  { q: 'Saya butuh legalisir, mutasi, beasiswa — apakah lewat sini?', a: 'Tidak. Gunakan halaman Layanan Publik untuk pengajuan layanan pendidikan.' },
]
const form = reactive({ name: '', email: '', phone: '', category: '', subject: '', message: '' })
const agree = ref(false)
const sending = ref(false)
const error = ref('')
const ticket = ref('')

function resetForm() {
  form.name = ''
  form.email = ''
  form.phone = ''
  form.category = ''
  form.subject = ''
  form.message = ''
  agree.value = false
  ticket.value = ''
  error.value = ''
}

async function submit() {
  sending.value = true
  error.value = ''
  ticket.value = ''
  try {
    const subject = form.category && form.subject
      ? `${form.category} - ${form.subject}`
      : (form.category || form.subject)
    const res: any = await $fetch('/api/pengaduan', { method: 'POST', body: { name: form.name, email: form.email, phone: form.phone, subject, message: form.message } })
    ticket.value = res?.ticketNo || ''
    resetForm()
  } catch (e: any) {
    error.value = e?.statusMessage || 'Gagal mengirim pesan.'
  } finally {
    sending.value = false
  }
}
</script>

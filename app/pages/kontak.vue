<template>
  <div class="min-h-screen bg-[var(--bg)] text-[var(--text)] selection:bg-[#2563EB]/20">
    <!-- Hero -->
    <PublikPageHero
      :title="$t('kontak.title')"
      :crumbs="[{ label: $t('nav.home'), to: '/' }, { label: $t('nav.contact') }]"
    >
      <template #badge>
        <span class="ml-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/40 text-[10px] font-bold tracking-widest uppercase text-emerald-100">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          {{ $t('kontak.badgeResponse') }}
        </span>
      </template>
      <template #above-title>
        <div class="mt-4 flex flex-wrap items-center gap-2.5 text-[11.5px]">
          <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/90 font-medium">{{ $t('kontak.badge') }}</span>
          <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-[#0F4C75] font-bold shadow-sm">{{ $t('kontak.mapHint') }}</span>
        </div>
      </template>
      <template #subtitle>
        <p class="mt-3 text-[13.5px] md:text-[14.5px] leading-6 text-blue-100/90 font-medium">
          {{ $t('kontak.metaDesc') }}
        </p>
      </template>
    </PublikPageHero>

    <main class="container-page py-8 grid grid-cols-12 gap-8">
      <!-- Two column: info + form -->

      <!-- Left Info -->
      <section class="col-span-12 lg:col-span-5 space-y-8">
        <!-- Info -->
        <div class="bg-[var(--surface)] rounded-[20px] p-5 border border-[var(--border)] shadow-[0_8px_32px_rgba(15,23,42,0.04)]">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-[18px] font-bold tracking-tight text-[var(--text)] flex items-center gap-2.5">
              <span class="w-8 h-8 rounded-[10px] bg-[#0F4C75] grid place-items-center text-white"><svg width="16"
                  height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path
                    d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.68A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.05 12.05 0 0 0 .57 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.03 12.03 0 0 0 2.81.57A2 2 0 0 1 22 16.92z">
                  </path>
                </svg></span>
              {{ $t('kontak.infoTitle') }}
            </h2>
            <span
              class="text-[11px] font-semibold bg-[var(--bg)] border border-[var(--border)] px-2.5 py-1 rounded-full text-[var(--text-secondary)]">Respon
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
                <div class="text-[13px] font-semibold text-[var(--text)]">{{ $t('kontak.addressTitle') }}</div>
                <div class="text-[13px] leading-5 text-[var(--text-secondary)] mt-1">Jl. Polisi Militer No.2, Oebobo, Kec. Oebobo,
                  Kota Kupang, NTT 85111</div>
                <div class="mt-2 flex flex-wrap gap-2">
                  <a
                    :href="mapsSearch"
                    target="_blank"
                    rel="noopener"
                    class="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-900 text-white hover:bg-black"
                  >{{ $t('kontak.viewMaps') }}</a>
                  <a
                    :href="mapsDir"
                    target="_blank"
                    rel="noopener"
                    class="text-[11px] font-semibold px-2.5 py-1 rounded-full border border-[var(--border)] hover:bg-[var(--surface-2)]"
                  >{{ $t('kontak.directions') }}</a>
                </div>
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
                <div class="text-[13px] font-semibold text-[var(--text)]">{{ $t('kontak.phoneTitle') }}</div>
                <div class="text-[13px] leading-5 text-[var(--text-secondary)] mt-1">
                  <div>{{ info.telepon || '-' }} - Kantor</div>
                  <div v-if="info.fax">{{ info.fax }} - Fax</div>
                </div>
                <a
                  v-if="telHref"
                  :href="telHref"
                  class="mt-2 inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full bg-blue-600 text-white hover:bg-blue-700"
                >{{ $t('kontak.callNow') }}</a>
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
                <div class="text-[13px] font-semibold text-[var(--text)]">{{ $t('kontak.emailTitle') }}</div>
                <div class="text-[13px] leading-5 text-[var(--text-secondary)] mt-1">
                  {{ emailKontak || '-' }}<br>
                  <span class="text-[11px] text-[var(--text-muted)]">{{ $t('kontak.emailHint') }}</span>
                </div>
                <a
                  v-if="mailHref"
                  :href="mailHref"
                  class="mt-2 inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full border border-[var(--border)] hover:bg-[var(--surface-2)]"
                >{{ $t('kontak.sendEmail') }}</a>
              </div>
            </div>

            <div class="flex gap-4">
              <div class="w-12 h-12 shrink-0 rounded-full bg-[var(--surface-2)] grid place-items-center text-[var(--text)]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
              </div>
              <div class="flex-1">
                <div class="flex items-center gap-2">
                  <div class="text-[13px] font-semibold text-[var(--text)]">{{ $t('kontak.hoursTitle') }}</div>
                  <span
                    class="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border"
                    :class="openState.open ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'"
                  >
                    <span class="w-1.5 h-1.5 rounded-full" :class="openState.open ? 'bg-emerald-500' : 'bg-red-500'"></span>
                    {{ openState.label }}
                  </span>
                </div>
                <div class="text-[13px] leading-5 text-[var(--text-secondary)] mt-1">
                  <p class="text-[13px] text-[var(--text)]" v-for="jam in jamList" :key="jam.hari">{{ jam.hari }} {{
                    jam.aktif ? jam.mulai + '-' + jam.selesai : 'Tutup' }}</p>
                  <p v-if="!jamList.length" class="text-[12px] text-[var(--text-muted)]">{{ $t('kontak.hoursFallback') }}</p>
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
                <div class="text-[13px] font-semibold text-[var(--text)]">{{ $t('kontak.waTitle') }}</div>
                <div class="text-[13px] leading-5 text-[var(--text-secondary)] mt-1">{{ info.whatsapp }} (Humas Umum)<br><span
                    class="text-[11px] text-[var(--text-muted)]">{{ $t('kontak.waHint') }}</span></div>
                <a
                  :href="waHref"
                  target="_blank"
                  rel="noopener"
                  class="mt-2 inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
                >{{ $t('kontak.chatWa') }}</a>
              </div>
            </div>

            <div v-if="socialList.length">
              <div class="text-[12px] font-semibold text-[var(--text-secondary)] mb-2">{{ $t('kontak.socialTitle') }}</div>
              <div class="flex flex-wrap gap-2">
                <a v-for="(s, idx) in socialList" :key="idx" :href="s.url" target="_blank" rel="noopener"
                  class="group flex items-center gap-2 px-3 py-2 rounded-full bg-[var(--bg)] border border-[var(--border)] hover:border-blue-200 hover:bg-blue-50 transition shrink-0">
                  <span v-if="s.platform === 'Facebook'"
                    class="w-8 h-8 rounded-full bg-[var(--surface)] border border-[var(--border)] grid place-items-center text-[var(--text)] group-hover:text-[#2563EB] text-[11px] font-bold">F</span>
                  <span v-if="s.platform === 'Instagram'"
                    class="w-8 h-8 rounded-full bg-[var(--surface)] border border-[var(--border)] grid place-items-center text-[var(--text)] group-hover:text-[#2563EB] text-[11px] font-bold">IG</span>
                  <span class="text-[11px] font-semibold text-[var(--text)]">{{ s.platform }}</span>
                </a>
              </div>
            </div>
            <div class="mt-6 pt-6 border-t border-[var(--border)]">
              <div
                class="mt-4 flex items-center gap-2 text-[11px] text-[var(--text-secondary)] bg-[var(--bg)] border border-[var(--border)] rounded-xl px-3 py-2">
                <span class="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 grid place-items-center">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                  </svg>
                </span>{{ $t('kontak.replyNote') }}
              </div>
            </div>
          </div>
        </div>

        <!-- Map -->
        <div
          class="bg-[var(--surface)] rounded-[24px] p-5 md:p-8 border border-[var(--border)] shadow-[0_8px_32px_rgba(15,23,42,0.04)]">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-display text-[20px] md:text-[24px] font-bold text-[var(--text)] tracking-tight">{{ $t('kontak.mapTitle') }}</h2>
            <a :href="mapsDir" target="_blank" rel="noopener" class="text-[12px] text-blue-600 hover:underline">{{ $t('kontak.directions') }}</a>
          </div>
          <div class="">
            <div>
              <div v-if="mapsEmbed" class="rounded-xl overflow-hidden border border-[var(--border)] h-[320px] [&_iframe]:w-full [&_iframe]:h-full [&_iframe]:border-0"
                v-html="mapsEmbed"></div>
              <div v-else class="h-[320px] bg-[var(--surface-2)] rounded-xl flex items-center justify-center text-[var(--text-muted)]">{{ $t('kontak.mapPlaceholder') }}</div>
              <p class="text-[12.5px] text-[var(--text-secondary)] mt-3">{{ info.alamat || '' }}</p>
              <div class="flex flex-wrap gap-2 mt-3">
                <a
                  :href="mapsSearch"
                  target="_blank"
                  rel="noopener"
                  class="h-9 px-4 inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[12.5px] font-semibold hover:bg-[var(--surface-2)]"
                >{{ $t('kontak.openMaps') }}</a>
                <a
                  :href="wazeHref"
                  target="_blank"
                  rel="noopener"
                  class="h-9 px-4 inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[12.5px] font-semibold hover:bg-[var(--surface-2)]"
                >{{ $t('kontak.openWaze') }}</a>
                <a
                  :href="streetViewHref"
                  target="_blank"
                  rel="noopener"
                  class="h-9 px-4 inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[12.5px] font-semibold hover:bg-[var(--surface-2)]"
                >{{ $t('kontak.streetView') }}</a>
              </div>
            </div>
            <div class="space-y-3">
              <div class="bg-[var(--bg)] rounded-xl p-4 border border-[var(--border)]">
                <div class="text-[12px] font-semibold text-[var(--text-secondary)] mb-1">{{ $t('kontak.coordinates') }}</div>
                <p class="text-[13px] text-[var(--text)]">{{ info.koordinat_lat || '-10.1772' }}, {{ info.koordinat_lng ||
                  '123.6073' }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section class="col-span-12 lg:col-span-7 space-y-8">
        <!-- Right form -->
        <div class="space-y-6">
          <div v-if="isEnabled('layanan')" class="bg-blue-50 border border-blue-200 rounded-[20px] p-5 flex items-start gap-3">
            <span class="w-9 h-9 rounded-full bg-blue-600 text-white grid place-items-center shrink-0">!</span>
            <div>
              <div class="text-[13px] font-semibold text-blue-900">{{ $t('kontak.serviceCtaTitle') }}</div>
              <p class="text-[12px] text-blue-800 mt-1">{{ $t('kontak.serviceCtaDesc') }}</p>
              <NuxtLink :to="localePath('/layanan')"
                class="inline-flex items-center gap-1.5 mt-2 text-[12px] font-semibold text-blue-700 hover:underline">
                {{ $t('kontak.serviceCtaLink') }}</NuxtLink>
            </div>
          </div>

          <div
            class="bg-[var(--surface)] rounded-[24px] p-6 md:p-8 border border-[var(--border)] shadow-[0_8px_32px_rgba(15,23,42,0.04)]">
            <div class="flex items-center justify-between mb-2">
              <h2 class="font-display text-[20px] md:text-[24px] font-bold text-[var(--text)] tracking-tight">{{ $t('kontak.formTitle') }}</h2>
              <span
                class="text-[11px] font-semibold px-2 py-0.5 rounded-full border border-emerald-200 text-emerald-700">{{ $t('kontak.ssl') }}</span>
            </div>
            <p class="text-[13px] text-[var(--text-secondary)] mb-6">{{ $t('kontak.formNote') }}</p>

            <div v-if="ticket"
              class="mb-6 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-[13px] text-emerald-800">
              {{ $t('kontak.sentTitle') }} <span class="font-bold">{{ ticket }}</span>
            </div>

            <form class="grid grid-cols-1 md:grid-cols-2 gap-4" @submit.prevent="submit">
              <div>
                <label class="block text-[12.5px] font-medium mb-1.5 text-[var(--text)]">{{ $t('kontak.name') }}</label>
                <input v-model="form.name" type="text" required :placeholder="$t('kontak.phName')"
                  class="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
              </div>
              <div>
                <label class="block text-[12.5px] font-medium mb-1.5 text-[var(--text)]">{{ $t('kontak.email') }}</label>
                <input v-model="form.email" type="email" required :placeholder="$t('kontak.phEmail')"
                  class="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
              </div>
              <div>
                <label class="block text-[12.5px] font-medium mb-1.5 text-[var(--text)]">{{ $t('kontak.phone') }} <span
                    class="text-[var(--text-muted)]">{{ $t('kontak.optional') }}</span></label>
                <input v-model="form.phone" type="tel" :placeholder="$t('kontak.phPhone')"
                  class="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
              </div>
              <div>
                <label class="block text-[12.5px] font-medium mb-1.5 text-[var(--text)]">{{ $t('kontak.category') }}</label>
                <select v-model="form.category" required
                  class="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                  <option value="">{{ $t('kontak.selectCategory') }}</option>
                  <option value="Pertanyaan Umum">{{ $t('kontak.catGeneral') }}</option>
                  <option value="Kritik & Saran">{{ $t('kontak.catFeedback') }}</option>
                  <option value="Kerjasama & Kemitraan">{{ $t('kontak.catPartner') }}</option>
                  <option value="Media & Publikasi">{{ $t('kontak.catMedia') }}</option>
                  <option value="Pengaduan Umum">{{ $t('kontak.catComplaint') }}</option>
                  <option value="Lainnya">{{ $t('kontak.catOther') }}</option>
                </select>
              </div>
              <div class="md:col-span-2">
                <label class="block text-[12.5px] font-medium mb-1.5 text-[var(--text)]">{{ $t('kontak.subject') }}</label>
                <input v-model="form.subject" type="text" required
                  :placeholder="$t('kontak.phSubject')"
                  class="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
              </div>
              <div class="md:col-span-2">
                <label class="block text-[12.5px] font-medium mb-1.5 text-[var(--text)]">{{ $t('kontak.message') }}</label>
                <textarea v-model="form.message" rows="4" required
                  :placeholder="$t('kontak.phMessage')"
                  class="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-y"></textarea>
                <div class="text-[11px] text-[var(--text-muted)] mt-1 text-right">{{ (form.message || '').length }} / 1000
                  karakter</div>
              </div>
              <div class="md:col-span-2 flex items-center gap-3">
                <label class="flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">
                  <input v-model="agree" type="checkbox" required class="w-4 h-4 rounded border-[var(--border)]" />
                  {{ $t('kontak.agree') }} <NuxtLink :to="localePath('/kebijakan-privasi')" class="text-blue-600 hover:underline">{{ $t('kontak.privacy') }}</NuxtLink> Disdikbud NTT
                </label>
              </div>
              <!-- Honeypot anti-bot: tidak terlihat manusia, diisi bot. -->
              <div class="sr-only" aria-hidden="true">
                <label for="kontak-website">Website</label>
                <input id="kontak-website" v-model="form.website" type="text" tabindex="-1" autocomplete="off" />
              </div>
              <div class="md:col-span-2 flex items-center justify-end gap-3">
                <button type="submit" :disabled="sending"
                  class="h-10 px-6 rounded-xl bg-[#0F4C75] text-white text-[13px] font-semibold hover:bg-[#164B8A] disabled:opacity-50 disabled:cursor-not-allowed">
                  {{ sending ? $t('kontak.sending') : $t('kontak.submit') }}
                </button>
                <button type="button" @click="resetForm"
                  class="h-10 px-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[13px] font-semibold text-[var(--text)] hover:bg-[var(--surface-2)]">{{ $t('kontak.reset') }}</button>
              </div>
              <p v-if="error" class="md:col-span-2 text-[12.5px] text-red-600">{{ error }}</p>
            </form>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="bg-[var(--surface)] rounded-[20px] border border-[var(--border)] shadow-sm p-5 flex flex-col">
              <div class="w-10 h-10 rounded-full grid place-items-center bg-emerald-50 text-emerald-600"><svg width="20"
                  height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2a10 10 0 0 0-8.66 15l-1.33 4.86L7 20.6A10 10 0 1 0 12 2Z"></path>
                </svg></div>
              <div class="mt-3 text-[13px] font-bold text-[var(--text)]">{{ $t('kontak.chatWhatsapp') }}</div>
              <div class="text-[12px] text-[var(--text-secondary)] mt-1 truncate">Humas Umum</div>
              <a
                :href="waHref"
                target="_blank"
                rel="noopener"
                class="mt-4 h-9 grid place-items-center rounded-full text-white text-[12px] font-semibold bg-emerald-600 hover:bg-emerald-700 transition"
              >{{ $t('kontak.chatNow') }}</a>
            </div>
            <div class="bg-[var(--surface)] rounded-[20px] border border-[var(--border)] shadow-sm p-5 flex flex-col">
              <div class="w-10 h-10 rounded-full grid place-items-center bg-blue-50 text-[#2563EB]"><svg width="20"
                  height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path
                    d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.68A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.05 12.05 0 0 0 .57 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.03 12.03 0 0 0 2.81.57A2 2 0 0 1 22 16.92z">
                  </path>
                </svg></div>
              <div class="mt-3 text-[13px] font-bold text-[var(--text)]">{{ $t('kontak.callOffice') }}</div>
              <div class="text-[12px] text-[var(--text-secondary)] mt-1 truncate">{{ info.telepon || '-' }}</div>
              <a
                :href="telHref"
                class="mt-4 h-9 grid place-items-center rounded-full text-white text-[12px] font-semibold bg-[#2563EB] hover:bg-blue-700 transition"
              >{{ $t('kontak.call') }}</a>
            </div>
            <div class="bg-[var(--surface)] rounded-[20px] border border-[var(--border)] shadow-sm p-5 flex flex-col">
              <div class="w-10 h-10 rounded-full grid place-items-center bg-orange-50 text-orange-600"><svg width="20"
                  height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg></div>
              <div class="mt-3 text-[13px] font-bold text-[var(--text)]">{{ $t('kontak.emailPublic') }}</div>
              <div class="text-[12px] text-[var(--text-secondary)] mt-1 truncate">{{ emailKontak || '-' }}</div>
              <a
                :href="mailHref"
                class="mt-4 h-9 grid place-items-center rounded-full text-white text-[12px] font-semibold bg-orange-500 hover:bg-orange-600 transition"
              >{{ $t('kontak.sendEmail') }}</a>
            </div>
          </div>

          <!-- Cabang Dinas Wilayah -->
          <div v-if="cabangList.length" class="space-y-4">
            <div class="flex items-center justify-between">
              <h2 class="font-display text-[22px] md:text-[26px] font-bold text-[var(--text)] tracking-tight">{{ $t('kontak.branchTitle') }}</h2>
              <span class="text-[12px] text-[var(--text-secondary)]">{{ $t('kontak.branchCount', { n: cabangList.length }) }}</span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div v-for="(c, idx) in cabangList" :key="idx"
                class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 hover:shadow-[0_8px_24px_rgba(15,23,42,0.06)] hover:border-[#2563EB]/20 transition">
                <div class="flex items-center gap-2 mb-2">
                  <span class="w-8 h-8 rounded-lg bg-[#0F4C75] text-white text-[11px] font-bold grid place-items-center">{{
                    (c.wilayah || '').slice(0, 2).toUpperCase() }}</span>
                  <div class="min-w-0">
                    <div class="text-[11px] font-bold tracking-widest uppercase text-[#0F4C75]">{{ c.wilayah }}</div>
                    <div class="text-[13px] font-semibold text-[var(--text)] truncate">{{ c.nama }}</div>
                  </div>
                </div>
                <p class="text-[11.5px] text-[var(--text-secondary)] mb-2 line-clamp-2">{{ c.alamat || '' }}</p>
                <p v-if="c.telepon || c.kontak" class="text-[11.5px] text-[var(--text-secondary)]">📞 {{ c.telepon || c.kontak }}</p>
                <p v-if="c.email" class="text-[11.5px] text-[var(--text-secondary)] truncate">✉ {{ c.email }}</p>
                <div class="flex gap-2 mt-3">
                  <a
                    :href="cabangMaps(c)"
                    target="_blank"
                    rel="noopener"
                    class="flex-1 h-8 grid place-items-center rounded-lg bg-[#0F172A] text-white text-[11.5px] font-semibold"
                  >{{ $t('kontak.branchMap') }}</a>
                  <a
                    v-if="cabangTel(c)"
                    :href="cabangTel(c)"
                    class="h-8 px-3 grid place-items-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[11.5px] font-semibold text-[var(--text)]"
                  >{{ $t('kontak.call') }}</a>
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
import { parseJsonArray } from '~/utils/profil-data'

const localePath = useLocalePath()
const { isEnabled } = useModules()
const { data: settingsData } = await useFetch<any>('/api/settings')
const info = computed(() => settingsData.value || {})
const mapsEmbed = computed(() => safeMapsEmbed(info.value.maps_embed_url))

const cabangList = computed(() => parseJsonArray<any>(info.value.cabang_dinas_json))
const jamList = computed(() => parseJsonArray<any>(info.value.jam_operasional_json))
const socialList = computed(() => parseJsonArray<any>(info.value.social_media_json))

const emailKontak = computed(() => info.value.email_kontak || info.value.email || '')
const telHref = computed(() => {
  const raw = String(info.value.telepon || '').replace(/[^\d+]/g, '')
  return raw ? `tel:${raw}` : ''
})
const mailHref = computed(() => (emailKontak.value ? `mailto:${emailKontak.value}` : ''))
const waHref = computed(() => {
  const raw = String(info.value.whatsapp || '').replace(/\D/g, '')
  if (!raw) return ''
  const num = raw.startsWith('0') ? `62${raw.slice(1)}` : raw
  return `https://wa.me/${num}`
})
const lat = computed(() => info.value.koordinat_lat || '-10.1772')
const lng = computed(() => info.value.koordinat_lng || '123.6073')
const mapsSearch = computed(() => `https://www.google.com/maps/search/?api=1&query=${lat.value},${lng.value}`)
const mapsDir = computed(() => `https://www.google.com/maps/dir/?api=1&destination=${lat.value},${lng.value}`)
const wazeHref = computed(() => `https://waze.com/ul?ll=${lat.value},${lng.value}&navigate=yes`)
const streetViewHref = computed(() => `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat.value},${lng.value}`)

const DAY_ID: Record<string, string> = {
  Sunday: 'Minggu',
  Monday: 'Senin',
  Tuesday: 'Selasa',
  Wednesday: 'Rabu',
  Thursday: 'Kamis',
  Friday: 'Jumat',
  Saturday: 'Sabtu',
}

/** Status buka/tutup dihitung dari jam_operasional_json pada zona WITA (UTC+8). */
const openState = computed(() => {
  const rows = jamList.value
  if (!rows.length) return { open: false, label: 'Tutup' }
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Makassar',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date())
  const pick = (type: string) => parts.find((p) => p.type === type)?.value || ''
  const today = DAY_ID[pick('weekday')] || ''
  const now = `${pick('hour')}:${pick('minute')}`
  const row = rows.find((r: any) => String(r.hari || '').toLowerCase() === today.toLowerCase())
  const open = Boolean(row?.aktif && row.mulai && row.selesai && now >= row.mulai && now < row.selesai)
  return { open, label: open ? 'Buka' : 'Tutup' }
})

function cabangMaps(c: any) {
  const q = encodeURIComponent([c?.nama, c?.alamat].filter(Boolean).join(', ') || 'Disdikbud NTT')
  return `https://www.google.com/maps/search/?api=1&query=${q}`
}
function cabangTel(c: any) {
  const raw = String(c?.telepon || c?.kontak || '').replace(/[^\d+]/g, '')
  return raw ? `tel:${raw}` : ''
}

const form = reactive({ name: '', email: '', phone: '', category: '', subject: '', message: '', website: '' })
const agree = ref(false)
const startedAt = ref(0)
onMounted(() => {
  startedAt.value = Date.now()
})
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
  form.website = ''
  agree.value = false
  startedAt.value = Date.now()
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
    const res: any = await $fetch('/api/pengaduan', {
      method: 'POST',
      body: {
        name: form.name,
        email: form.email,
        phone: form.phone,
        subject,
        message: form.message,
        website: form.website,
        startedAt: startedAt.value,
      },
    })
    const no = res?.ticketNo || ''
    resetForm()
    ticket.value = no
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.statusMessage || 'Gagal mengirim pesan.'
  } finally {
    sending.value = false
  }
}
</script>
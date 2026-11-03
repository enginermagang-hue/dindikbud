<template>
  <div class="space-y-6 pb-20">
    <div class="flex items-center justify-between gap-3">
      <div>
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight leading-tight">API & Integrasi Sosmed</h1>
        <p class="text-[13.5px] text-[var(--text-secondary)] mt-1.5">
          Kelola kredensial dan opsi tampilan feed media sosial di website publik.
        </p>
      </div>
      <button type="button" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2" :disabled="saving" @click="saveAll">
        <svg v-if="saving" class="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
        {{ saving ? 'Menyimpan...' : 'Simpan Semua' }}
      </button>
    </div>

    <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
    <p v-if="success" class="text-sm text-emerald-600">{{ success }}</p>
    <p v-if="testResult" class="text-sm text-blue-600">{{ testResult }}</p>
    <p v-if="driveMsg" class="text-sm" :class="driveMsgOk ? 'text-emerald-600' : 'text-amber-600'">{{ driveMsg }}</p>

    <!-- Google Drive integration -->
    <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm p-5">
      <div class="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-50 text-amber-600 dark:bg-amber-500/15 shrink-0">
            <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </div>
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <h2 class="text-[14px] font-semibold">Google Drive (Penyimpanan File)</h2>
              <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full" :class="driveStatus?.connected ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'">
                {{ driveStatus?.connected ? 'Connected' : 'Not Connected' }}
              </span>
            </div>
            <p class="text-[12px] text-[var(--text-muted)] mt-0.5">
              Sumber: {{ driveSourceLabel }}<span v-if="driveStatus?.connectedAt"> · Terhubung: {{ driveStatus.connectedAt }}</span>
              <span v-else> · Upload & galeri membutuhkan koneksi ini.</span>
            </p>
          </div>
        </div>
        <div v-if="canManageDrive" class="flex items-center gap-2 shrink-0">
          <button type="button" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold hover:bg-blue-700" @click="connectDrive">
            {{ driveStatus?.connected ? 'Hubungkan Ulang' : 'Hubungkan' }}
          </button>
          <button v-if="driveStatus?.connected && driveStatus?.hasDbToken" type="button" class="h-9 px-3 rounded-xl bg-red-50 text-red-600 border border-red-200 text-[13px] font-medium hover:bg-red-100" :disabled="driveBusy" @click="disconnectDrive">
            {{ driveBusy ? '...' : 'Putuskan' }}
          </button>
        </div>
      </div>
      <p class="text-[11.5px] text-[var(--text-muted)] mt-3">
        Token tersimpan otomatis di database saat Anda menghubungkan akun — tidak perlu edit <code>.env</code> manual atau restart server. Jika koneksi kadaluarsa, cukup klik Hubungkan Ulang.
      </p>
    </div>

    <!-- Status cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div v-for="p in platformStatus" :key="p.key" class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm p-4">
        <div class="flex items-center justify-between mb-2">
          <div class="flex items-center gap-2">
            <svg v-if="p.key === 'instagram'" class="w-5 h-5 text-pink-600" viewBox="0 0 24 24" fill="currentColor"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm4.5-.9a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2z"/></svg>
            <svg v-else-if="p.key === 'youtube'" class="w-5 h-5 text-red-600" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8zM9.5 15.5v-7l6 3.5-6 3.5z"/></svg>
            <svg v-else-if="p.key === 'facebook'" class="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.1C24 5.4 18.6 0 12 0S0 5.4 0 12.1C0 18.1 4.4 23.1 10.1 24v-8.4H7.1v-3.5h3V9.4c0-3 1.8-4.6 4.5-4.6 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 0.9-2 1.9v2.2h3.4l-.5 3.5h-2.9V24C19.6 23.1 24 18.1 24 12.1z"/></svg>
            <span class="text-[13px] font-semibold">{{ p.label }}</span>
          </div>
          <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full" :class="p.connected ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'">
            {{ p.connected ? 'Connected' : 'Not Connected' }}
          </span>
        </div>
        <p class="text-[11.5px] text-[var(--text-muted)]">Last sync: {{ p.data?.error ? '-' : 'baru saja' }}</p>
        <p class="text-[11.5px] text-[var(--text-muted)]">Items: {{ (p.data?.items || []).length }}</p>
      </div>
    </div>

    <!-- Tabs -->
    <div class="flex gap-2 border-b border-[var(--border)]">
      <button v-for="tab in tabs" :key="tab.key" type="button" class="px-4 py-2 text-[13px] font-medium border-b-2 -mb-px flex items-center gap-1.5" :class="activeTab === tab.key ? 'border-blue-600 text-blue-600' : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text)]'" @click="activeTab = tab.key">
        <svg v-if="tab.key === 'instagram'" class="w-4 h-4 text-pink-600" viewBox="0 0 24 24" fill="currentColor"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm4.5-.9a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2z"/></svg>
        <svg v-else-if="tab.key === 'youtube'" class="w-4 h-4 text-red-600" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8zM9.5 15.5v-7l6 3.5-6 3.5z"/></svg>
        <svg v-else-if="tab.key === 'facebook'" class="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.1C24 5.4 18.6 0 12 0S0 5.4 0 12.1C0 18.1 4.4 23.1 10.1 24v-8.4H7.1v-3.5h3V9.4c0-3 1.8-4.6 4.5-4.6 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 0.9-2 1.9v2.2h3.4l-.5 3.5h-2.9V24C19.6 23.1 24 18.1 24 12.1z"/></svg>
        {{ tab.label }}
      </button>
    </div>

    <!-- Instagram -->
    <div v-show="activeTab === 'instagram'" class="space-y-4">
      <div class="flex gap-2">
        <button type="button" class="h-8 px-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)]" :disabled="testing" @click="testConnection('instagram')">
          Test Koneksi
        </button>
        <button type="button" class="h-8 px-3 rounded-lg bg-red-50 text-red-600 border border-red-200 text-[12.5px] font-medium hover:bg-red-100" @click="disconnectInstagram">
          Putuskan
        </button>
      </div>

      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm p-5">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-full bg-pink-600 text-white flex items-center justify-center text-lg font-bold">
            {{ (igPreview?.profile?.username || 'IG').charAt(0).toUpperCase() }}
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-[13px] font-semibold">@{{ igPreview?.profile?.username || 'disdikbud.ntt' }}</p>
            <p class="text-[11.5px] text-[var(--text-muted)]">
              {{ igPreview?.profile?.followersCount ?? 0 }} followers • {{ igPreview?.profile?.mediaCount ?? 0 }} posts
            </p>
            <p class="text-[11.5px] text-[var(--text-muted)]">Last sync: baru saja • Next: 6 jam</p>
          </div>
          <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">Live sync aktif</span>
        </div>
      </div>

      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm p-5 space-y-4">
        <h2 class="text-[14px] font-semibold">Kredensial Instagram (Meta Graph API)</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">App ID</label>
            <input v-model="ig.appId" type="text" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          </div>
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">App Secret</label>
            <input v-model="ig.appSecret" type="password" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-[12.5px] font-medium mb-1.5">Access Token (Long-Lived)</label>
            <input v-model="ig.accessToken" type="password" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          </div>
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">Business Account ID</label>
            <input v-model="ig.businessAccountId" type="text" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          </div>
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">Webhook Verify Token</label>
            <input v-model="ig.webhookVerifyToken" type="password" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          </div>
        </div>
      </div>

      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm p-5 space-y-4">
        <h2 class="text-[14px] font-semibold">Opsi Tampilan Feed</h2>
        <div class="flex items-center gap-3">
          <label class="flex items-center gap-2 text-[12.5px] font-medium">
            <input v-model="ig.enabled" type="checkbox" class="w-4 h-4" />
            Aktifkan Feed di Homepage
          </label>
        </div>
        <div>
          <label class="block text-[12.5px] font-medium mb-1.5">Jumlah Post</label>
          <div class="flex gap-2">
            <button v-for="n in [6,9,12]" :key="n" type="button" class="px-3 py-1.5 rounded-lg border text-[12.5px]" :class="ig.postCount === n ? 'bg-blue-600 text-white border-blue-600' : 'bg-[var(--surface-2)] border-[var(--border)]'" @click="ig.postCount = n">{{ n }}</button>
          </div>
        </div>
        <div>
          <label class="block text-[12.5px] font-medium mb-1.5">Layout</label>
          <div class="flex gap-2">
            <button v-for="l in ['grid','carousel']" :key="l" type="button" class="px-3 py-1.5 rounded-lg border text-[12.5px] capitalize" :class="ig.layout === l ? 'bg-blue-600 text-white border-blue-600' : 'bg-[var(--surface-2)] border-[var(--border)]'" @click="ig.layout = l">{{ l }}</button>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <label class="flex items-center gap-2 text-[12.5px] font-medium">
            <input v-model="ig.showLikes" type="checkbox" class="w-4 h-4" />
            Tampilkan Likes & Comments
          </label>
        </div>
        <div>
          <label class="block text-[12.5px] font-medium mb-1.5">Cache Duration (jam)</label>
          <div class="flex gap-2">
            <button v-for="c in [1,6,24]" :key="c" type="button" class="px-3 py-1.5 rounded-lg border text-[12.5px]" :class="ig.cacheHours === c ? 'bg-blue-600 text-white border-blue-600' : 'bg-[var(--surface-2)] border-[var(--border)]'" @click="ig.cacheHours = c">{{ c }} jam</button>
          </div>
        </div>
      </div>
    </div>

    <!-- YouTube -->
    <div v-show="activeTab === 'youtube'" class="space-y-4">
      <div class="flex gap-2">
        <button type="button" class="h-8 px-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)]" :disabled="testing" @click="testConnection('youtube')">
          Test Koneksi
        </button>
      </div>
      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm p-5 space-y-4">
        <h2 class="text-[14px] font-semibold">Kredensial YouTube Data API</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">API Key</label>
            <input v-model="yt.apiKey" type="password" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          </div>
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">Channel ID</label>
            <input v-model="yt.channelId" type="text" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          </div>
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">Playlist ID Utama</label>
            <input v-model="yt.playlistId" type="text" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          </div>
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">OAuth Client ID</label>
            <input v-model="yt.oauthClientId" type="text" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-[12.5px] font-medium mb-1.5">OAuth Client Secret</label>
            <input v-model="yt.oauthClientSecret" type="password" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          </div>
        </div>
        <div class="flex items-center gap-3">
          <label class="flex items-center gap-2 text-[12.5px] font-medium">
            <input v-model="yt.enabled" type="checkbox" class="w-4 h-4" />
            Aktifkan Feed di Homepage
          </label>
        </div>
      </div>

      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm p-5 space-y-4">
        <h2 class="text-[14px] font-semibold">Opsi Tampilan Video</h2>
        <div>
          <label class="block text-[12.5px] font-medium mb-1.5">Jumlah Video</label>
          <div class="flex gap-2">
            <button v-for="n in [4,6,8]" :key="n" type="button" class="px-3 py-1.5 rounded-lg border text-[12.5px]" :class="yt.videoCount === n ? 'bg-blue-600 text-white border-blue-600' : 'bg-[var(--surface-2)] border-[var(--border)]'" @click="yt.videoCount = n">{{ n }}</button>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <label class="flex items-center gap-2 text-[12.5px] font-medium">
            <input v-model="yt.autoplay" type="checkbox" class="w-4 h-4" />
            Autoplay di halaman Galeri
          </label>
        </div>
        <div class="flex items-center gap-3">
          <label class="flex items-center gap-2 text-[12.5px] font-medium">
            <input v-model="yt.showInGallery" type="checkbox" class="w-4 h-4" />
            Tampilkan di Galeri Video
          </label>
        </div>
      </div>

      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm p-5 space-y-4">
        <h2 class="text-[14px] font-semibold">Preview Video</h2>
        <div class="space-y-2">
          <a v-for="it in (ytPreview?.items || []).slice(0, yt.videoCount)" :key="it.id" :href="it.url" target="_blank" rel="noopener" class="flex gap-2 items-center">
            <div class="relative w-20 h-12 shrink-0">
              <img :src="it.thumbnail" class="w-20 h-12 object-cover rounded" loading="lazy" />
            </div>
            <div class="min-w-0">
              <span class="text-xs line-clamp-2 block">{{ it.title }}</span>
            </div>
          </a>
        </div>
        <p v-if="!(ytPreview?.items?.length)" class="text-sm text-[var(--text-muted)]">Video YouTube akan tampil di sini.</p>
      </div>
    </div>

    <!-- Facebook -->
    <div v-show="activeTab === 'facebook'" class="space-y-4">
      <div class="flex gap-2">
        <button type="button" class="h-8 px-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)]" :disabled="testing" @click="testConnection('facebook')">
          Test Koneksi
        </button>
      </div>
      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm p-5 space-y-4">
        <h2 class="text-[14px] font-semibold">Kredensial Facebook Page</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">App ID</label>
            <input v-model="fb.appId" type="text" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          </div>
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">App Secret</label>
            <input v-model="fb.appSecret" type="password" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-[12.5px] font-medium mb-1.5">Page Access Token</label>
            <input v-model="fb.pageAccessToken" type="password" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          </div>
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">Page ID</label>
            <input v-model="fb.pageId" type="text" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          </div>
          <div>
            <label class="block text-[12.5px] font-medium mb-1.5">Webhook Verify Token</label>
            <input v-model="fb.webhookVerifyToken" type="password" class="w-full h-9 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[13px]" />
          </div>
        </div>
        <div class="flex items-center gap-3">
          <label class="flex items-center gap-2 text-[12.5px] font-medium">
            <input v-model="fb.enabled" type="checkbox" class="w-4 h-4" />
            Aktifkan Feed di Homepage
          </label>
        </div>
      </div>

      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm p-5 space-y-4">
        <h2 class="text-[14px] font-semibold">Opsi Tampilan</h2>
        <div>
          <label class="block text-[12.5px] font-medium mb-1.5">Jumlah Post</label>
          <div class="flex gap-2">
            <button v-for="n in [3,6,9]" :key="n" type="button" class="px-3 py-1.5 rounded-lg border text-[12.5px]" :class="fb.postCount === n ? 'bg-blue-600 text-white border-blue-600' : 'bg-[var(--surface-2)] border-[var(--border)]'" @click="fb.postCount = n">{{ n }}</button>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <label class="flex items-center gap-2 text-[12.5px] font-medium">
            <input v-model="fb.showInFooter" type="checkbox" class="w-4 h-4" />
            Tampilkan di Footer
          </label>
        </div>
        <div class="flex items-center gap-3">
          <label class="flex items-center gap-2 text-[12.5px] font-medium">
            <input v-model="fb.moderateComments" type="checkbox" class="w-4 h-4" />
            Moderasi Komentar
          </label>
        </div>
      </div>

      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm p-5 space-y-4">
        <h2 class="text-[14px] font-semibold">Preview Facebook Feed</h2>
        <div class="space-y-3">
          <div v-for="it in (fbPreview?.items || []).slice(0, fb.postCount)" :key="it.id" class="border border-[var(--border)] rounded-xl p-3">
            <div class="flex items-center gap-2 mb-1">
              <div class="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">D</div>
              <div>
                <p class="text-[12.5px] font-semibold">Disdikbud NTT</p>
                <p class="text-[10px] text-[var(--text-muted)]">{{ it.createdTime }}</p>
              </div>
            </div>
            <p class="text-[12px] text-[var(--text-secondary)] line-clamp-2">{{ it.message }}</p>
            <p class="text-[10px] text-[var(--text-muted)] mt-1">— likes · — comments</p>
          </div>
        </div>
        <p v-if="!(fbPreview?.items?.length)" class="text-sm text-[var(--text-muted)]">Feed Facebook akan tampil di sini.</p>
      </div>
    </div>
    <!-- Preview Feed (Instagram) -->
    <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm p-5 space-y-4">
      <h2 class="text-[14px] font-semibold">Preview Feed (Instagram)</h2>
      <div v-if="ig.layout === 'grid'" class="grid grid-cols-3 gap-2">
        <a v-for="it in (igPreview?.items || []).slice(0, ig.postCount)" :key="it.id" :href="it.permalink" target="_blank" rel="noopener">
          <img :src="it.mediaUrl" class="aspect-square object-cover rounded" loading="lazy" />
        </a>
      </div>
      <div v-else class="space-y-2">
        <a v-for="it in (igPreview?.items || []).slice(0, 3)" :key="it.id" :href="it.permalink" target="_blank" rel="noopener" class="flex gap-2 items-center">
          <img :src="it.mediaUrl" class="w-20 h-20 object-cover rounded" loading="lazy" />
          <span class="text-xs line-clamp-2">{{ it.caption }}</span>
        </a>
      </div>
      <p v-if="!(igPreview?.items?.length)" class="text-sm text-[var(--text-muted)]">Feed Instagram akan tampil di sini.</p>
    </div>

    <!-- Log Aktivitas Sinkronisasi -->
    <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm p-5 space-y-4">
      <h2 class="text-[14px] font-semibold">Log Aktivitas Sinkronisasi</h2>
      <div v-if="syncLogs.length" class="overflow-x-auto">
        <table class="min-w-full divide-y divide-[var(--border)]">
          <thead class="bg-[var(--surface-2)]/60">
            <tr>
              <th class="px-4 py-2 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Waktu</th>
              <th class="px-4 py-2 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Platform</th>
              <th class="px-4 py-2 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Status</th>
              <th class="px-4 py-2 text-left text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">Data</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--border)]">
            <tr v-for="(log, idx) in syncLogs.slice(0, 10)" :key="idx">
              <td class="px-4 py-2 text-[12.5px] text-[var(--text-muted)]">{{ log.time }}</td>
              <td class="px-4 py-2 text-[12.5px]">{{ log.platform }}</td>
              <td class="px-4 py-2 text-[12.5px]" :class="log.status === 'Sukses' ? 'text-emerald-600' : 'text-red-600'">{{ log.status }}</td>
              <td class="px-4 py-2 text-[12.5px] text-[var(--text-muted)]">{{ log.data }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="text-sm text-[var(--text-muted)]">Belum ada log sinkronisasi.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })

const activeTab = ref('instagram')
const tabs = [
  { key: 'instagram', label: 'Instagram' },
  { key: 'youtube', label: 'YouTube' },
  { key: 'facebook', label: 'Facebook' },
]

const ig = reactive({
  appId: '',
  appSecret: '',
  accessToken: '',
  businessAccountId: '',
  webhookVerifyToken: '',
  enabled: true,
  postCount: 9,
  layout: 'carousel',
  showLikes: true,
  cacheHours: 1,
})
const yt = reactive({
  apiKey: '',
  channelId: '',
  playlistId: '',
  oauthClientId: '',
  oauthClientSecret: '',
  enabled: true,
  videoCount: 6,
  autoplay: false,
  showInGallery: true,
})
const fb = reactive({
  appId: '',
  appSecret: '',
  pageAccessToken: '',
  pageId: '',
  webhookVerifyToken: '',
  enabled: false,
  postCount: 6,
  showInFooter: false,
  moderateComments: false,
})

const saving = ref(false)
const error = ref('')
const success = ref('')

const { data: settingsData } = await useFetch<any>('/api/settings')
const { data: me } = await useFetch<any>('/api/auth/me')
const canManageDrive = computed(() => ['superadmin', 'admin'].includes((me.value as any)?.user?.role))
const { data: driveStatus, refresh: refreshDrive } = await useFetch<any>('/api/admin/drive/status')
const { data: igPreview, refresh: refreshIg } = await useFetch<any>('/api/social/instagram')
const { data: ytPreview, refresh: refreshYt } = await useFetch<any>('/api/social/youtube')
const { data: fbPreview, refresh: refreshFb } = await useFetch<any>('/api/social/facebook')

const testResult = ref('')
const testing = ref(false)

const route = useRoute()
const driveBusy = ref(false)
const driveMsg = ref('')
const driveMsgOk = ref(true)
const driveSourceLabel = computed(() => {
  const s = driveStatus.value?.source
  if (s === 'db') return 'database'
  if (s === 'env') return '.env (fallback)'
  if (s === 'service-account') return 'service account'
  return '—'
})

function connectDrive() {
  window.location.href = '/api/auth/google-drive'
}

async function disconnectDrive() {
  driveBusy.value = true
  driveMsg.value = ''
  try {
    await $fetch('/api/admin/drive/disconnect', { method: 'POST' })
    await refreshDrive()
    driveMsgOk.value = true
    driveMsg.value = 'Koneksi Google Drive (database) diputus.'
  } catch (e: any) {
    driveMsgOk.value = false
    driveMsg.value = e?.data?.statusMessage || e?.message || 'Gagal memutuskan koneksi'
  } finally {
    driveBusy.value = false
  }
}

if (route.query.drive === 'connected') {
  driveMsgOk.value = true
  driveMsg.value = 'Google Drive berhasil terhubung. Token tersimpan otomatis.'
  refreshDrive()
} else if (route.query.drive === 'connected_no_refresh') {
  driveMsgOk.value = false
  driveMsg.value = 'Terhubung, tetapi Google tidak mengembalikan refresh token baru. Token lama tetap dipakai.'
  refreshDrive()
} else if (route.query.drive) {
  driveMsgOk.value = false
  driveMsg.value = `Koneksi Drive dibatalkan: ${route.query.drive}`
}

async function testConnection(platform: string) {
  testing.value = true
  testResult.value = ''
  try {
    if (platform === 'instagram') await refreshIg()
    if (platform === 'youtube') await refreshYt()
    if (platform === 'facebook') await refreshFb()
    const data = platform === 'instagram' ? igPreview.value : platform === 'youtube' ? ytPreview.value : fbPreview.value
    if (data?.error) throw new Error(data.error)
    testResult.value = `${platform}: koneksi berhasil (${(data?.items || []).length} item)`
  } catch (e: any) {
    testResult.value = `${platform}: gagal - ${e?.message || 'error'}`
  } finally {
    testing.value = false
  }
}

async function disconnectInstagram() {
  ig.appId = ''
  ig.appSecret = ''
  ig.accessToken = ''
  ig.businessAccountId = ''
  ig.webhookVerifyToken = ''
  await saveAll()
}

const syncLogs = computed(() => {
  const raw = settingsData.value?.social_sync_logs
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
})

const platformStatus = computed(() => ([
  { key: 'instagram', label: 'Instagram', data: igPreview.value, connected: !!(igPreview.value?.items?.length || igPreview.value?.profile) },
  { key: 'youtube', label: 'YouTube', data: ytPreview.value, connected: !!(ytPreview.value?.items?.length) },
  { key: 'facebook', label: 'Facebook', data: fbPreview.value, connected: !!(fbPreview.value?.items?.length) },
]))

watch(settingsData, (v) => {
  if (!v) return
  ig.appId = v.ig_app_id ?? ''
  ig.appSecret = v.ig_app_secret ?? ''
  ig.accessToken = v.ig_access_token ?? ''
  ig.businessAccountId = v.ig_business_account_id ?? ''
  ig.webhookVerifyToken = v.ig_webhook_verify_token ?? ''
  ig.enabled = (v.ig_enabled ?? 'true') !== 'false'
  ig.postCount = Number(v.ig_post_count) || 9
  ig.layout = v.ig_layout || 'carousel'
  ig.showLikes = (v.ig_show_likes ?? 'true') !== 'false'
  ig.cacheHours = Number(v.ig_cache_hours) || 1

  yt.apiKey = v.yt_api_key ?? ''
  yt.channelId = v.yt_channel_id ?? ''
  yt.playlistId = v.yt_playlist_id ?? ''
  yt.oauthClientId = v.yt_oauth_client_id ?? ''
  yt.oauthClientSecret = v.yt_oauth_client_secret ?? ''
  yt.enabled = (v.yt_enabled ?? 'true') !== 'false'
  yt.videoCount = Number(v.yt_video_count) || 6
  yt.autoplay = (v.yt_autoplay ?? 'false') === 'true'
  yt.showInGallery = (v.yt_show_in_gallery ?? 'true') !== 'false'

  fb.appId = v.fb_app_id ?? ''
  fb.appSecret = v.fb_app_secret ?? ''
  fb.pageAccessToken = v.fb_page_access_token ?? ''
  fb.pageId = v.fb_page_id ?? ''
  fb.webhookVerifyToken = v.fb_webhook_verify_token ?? ''
  fb.enabled = (v.fb_enabled ?? 'false') !== 'false'
  fb.postCount = Number(v.fb_post_count) || 6
  fb.showInFooter = (v.fb_show_in_footer ?? 'false') === 'true'
  fb.moderateComments = (v.fb_moderate_comments ?? 'false') === 'true'
}, { immediate: true })

async function saveAll() {
  saving.value = true
  error.value = ''
  success.value = ''
  try {
    await $fetch('/api/settings', {
      method: 'PUT',
      body: {
        ig_app_id: ig.appId,
        ig_app_secret: ig.appSecret,
        ig_access_token: ig.accessToken,
        ig_business_account_id: ig.businessAccountId,
        ig_webhook_verify_token: ig.webhookVerifyToken,
        ig_enabled: String(ig.enabled),
        ig_post_count: String(ig.postCount),
        ig_layout: ig.layout,
        ig_show_likes: String(ig.showLikes),
        ig_cache_hours: String(ig.cacheHours),

        yt_api_key: yt.apiKey,
        yt_channel_id: yt.channelId,
        yt_playlist_id: yt.playlistId,
        yt_oauth_client_id: yt.oauthClientId,
        yt_oauth_client_secret: yt.oauthClientSecret,
        yt_enabled: String(yt.enabled),
        yt_video_count: String(yt.videoCount),
        yt_autoplay: String(yt.autoplay),
        yt_show_in_gallery: String(yt.showInGallery),

        fb_app_id: fb.appId,
        fb_app_secret: fb.appSecret,
        fb_page_access_token: fb.pageAccessToken,
        fb_page_id: fb.pageId,
        fb_webhook_verify_token: fb.webhookVerifyToken,
        fb_enabled: String(fb.enabled),
        fb_post_count: String(fb.postCount),
        fb_show_in_footer: String(fb.showInFooter),
        fb_moderate_comments: String(fb.moderateComments),
      },
    })
    success.value = 'Pengaturan sosmed berhasil disimpan.'
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan'
  } finally {
    saving.value = false
  }
}
</script>
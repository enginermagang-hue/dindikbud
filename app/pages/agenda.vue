<template>
  <div class="min-h-screen agenda-page">
    <!-- Hero -->
    <PublikPageHero
      title="Agenda & Kegiatan"
      :crumbs="[{ label: 'Beranda', to: '/' }, { label: 'Agenda' }]"
    >
      <template #badge>
        <span class="ml-1 px-2 py-0.5 rounded-full bg-white/15 border border-white/20 text-[10px] font-bold tracking-widest uppercase">Publik</span>
      </template>
      <template #title-suffix>
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-[11px] font-bold tracking-widest uppercase text-emerald-100">
          {{ upcomingCount }} Akan Datang
        </span>
      </template>
      <template #subtitle>
        <p class="mt-3 text-[13.5px] md:text-[14.5px] leading-6 text-blue-100/90 font-medium">
          Jadwal kegiatan, rapat, festival, workshop, upacara, dan sosialisasi Dinas Pendidikan dan Kebudayaan Provinsi NTT —
          <span class="text-white font-semibold">{{ thisMonthCount }} agenda bulan ini</span> terpusat untuk masyarakat.
        </p>
      </template>

      <form class="mt-4 max-w-[560px]" @submit.prevent="scrollToList">
        <div class="flex items-center gap-2 bg-[var(--surface)] rounded-full p-1.5 pl-4 shadow-lg shadow-blue-900/20">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="shrink-0 text-[var(--text-muted)]">
            <circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />
          </svg>
          <input
            v-model="heroQuery"
            type="text"
            name="cari-agenda"
            aria-label="Cari agenda"
            placeholder="Cari agenda, lokasi, kategori..."
            class="flex-1 h-9 bg-transparent text-[14px] outline-none text-[var(--text)] placeholder:text-[var(--text-muted)]"
          />
          <button type="submit" class="h-9 px-5 rounded-full bg-[#0F172A] text-white text-[13px] font-bold hover:bg-black transition">Cari</button>
        </div>
      </form>

      <div class="mt-3 flex flex-wrap items-center gap-2 text-[11.5px]">
        <span class="text-blue-200/80">Populer:</span>
        <button
          v-for="tag in popularTags"
          :key="tag"
          type="button"
          class="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/90 hover:bg-white/20 transition"
          @click="applyPopular(tag)"
        >
          {{ tag }}
        </button>
      </div>
    </PublikPageHero>

    <!-- Toolbar (sticky saat scroll, pola Unduhan) -->
    <div ref="sentinel" class="h-px w-full" aria-hidden="true"></div>
    <div
      :class="[
        'sticky top-[var(--header-h)] z-20',
        stuck
          ? 'w-full bg-[var(--surface)]/95 backdrop-blur-xl border-b border-[var(--border)] shadow-[0_2px_20px_rgba(0,0,0,0.03)]'
          : 'container-page'
      ]"
    >
      <div
        :class="stuck
          ? 'container-page py-2.5 flex flex-col md:flex-row md:items-center gap-2.5'
          : '-mt-6 bg-[var(--surface)] rounded-2xl border border-[var(--border)] shadow-[0_16px_40px_-20px_rgba(15,23,42,0.35)] p-2.5 flex flex-col md:flex-row md:items-center gap-2.5'"
      >
        <div class="relative flex-1 min-w-0">
          <svg class="absolute left-3.5 top-1/2 -translate-y-1/2" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />
          </svg>
          <input
            v-model="search"
            type="text"
            name="filter-agenda"
            aria-label="Filter agenda"
            placeholder="Cari agenda, lokasi, kategori..."
            class="w-full h-11 pl-10 pr-4 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[13.5px] text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none focus:bg-[var(--surface)] focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition"
          />
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <span class="shrink-0 h-9 px-3 rounded-lg bg-[#0F172A] text-white text-[12px] font-bold grid place-items-center whitespace-nowrap">
            {{ filtered.length }} hasil
          </span>
          <select
            v-model="locationFilter"
            class="h-9 pl-3 pr-8 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[12.5px] font-medium text-[var(--text-secondary)] outline-none focus:border-blue-400 cursor-pointer"
            aria-label="Filter lokasi"
          >
            <option value="">Semua Lokasi</option>
            <option v-for="loc in locationOptions" :key="loc" :value="loc">{{ loc }}</option>
          </select>
          <div class="flex items-center bg-[var(--surface-2)] rounded-lg p-0.5">
            <button
              type="button"
              class="h-8 px-3 rounded-md text-[12px] font-semibold flex items-center gap-1.5 transition"
              :class="viewMode === 'list' ? 'bg-[var(--surface)] shadow-sm text-[var(--text)]' : 'text-[var(--text-muted)]'"
              @click="viewMode = 'list'"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>
              List
            </button>
            <button
              type="button"
              class="h-8 px-3 rounded-md text-[12px] font-semibold flex items-center gap-1.5 transition"
              :class="viewMode === 'calendar' ? 'bg-[var(--surface)] shadow-sm text-[var(--text)]' : 'text-[var(--text-muted)]'"
              @click="viewMode = 'calendar'"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
              Kalender
            </button>
          </div>
          <button
            type="button"
            class="h-9 px-4 rounded-lg border border-[var(--border)] text-[12.5px] font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-2)] transition"
            @click="goToday"
          >
            Hari Ini
          </button>
        </div>
      </div>
    </div>

    <!-- Category + month pills -->
    <div class="container-page mt-5">
      <div class="flex items-center gap-2 overflow-x-auto pb-1">
        <span class="shrink-0 text-[11px] font-black tracking-widest uppercase text-[var(--text-muted)] mr-1">Kategori:</span>
        <button
          v-for="cat in categoryOptions"
          :key="cat"
          type="button"
          class="shrink-0 h-8 px-3.5 rounded-full text-[12px] font-semibold whitespace-nowrap transition"
          :class="categoryFilter === cat ? 'bg-[#2563EB] text-white shadow-md shadow-blue-600/20' : 'bg-[var(--surface-2)] text-[var(--text-secondary)] hover:bg-[var(--border)]'"
          @click="categoryFilter = cat"
        >
          {{ cat }}
        </button>
      </div>
      <div class="mt-2 flex items-center gap-2 overflow-x-auto pb-1">
        <span class="shrink-0 text-[11px] font-black tracking-widest uppercase text-[var(--text-muted)] mr-1">Bulan:</span>
        <button
          type="button"
          class="shrink-0 h-8 px-3.5 rounded-full text-[12px] font-semibold whitespace-nowrap transition"
          :class="monthFilter === 'all' ? 'bg-[#0F172A] text-white' : 'bg-[var(--surface-2)] text-[var(--text-secondary)] hover:bg-[var(--border)]'"
          @click="monthFilter = 'all'"
        >
          Semua
        </button>
        <button
          v-for="m in monthOptions"
          :key="m.key"
          type="button"
          class="shrink-0 h-8 px-3.5 rounded-full text-[12px] font-semibold whitespace-nowrap transition"
          :class="monthFilter === m.key ? 'bg-[#0F172A] text-white' : 'bg-[var(--surface-2)] text-[var(--text-secondary)] hover:bg-[var(--border)]'"
          @click="monthFilter = m.key"
        >
          {{ m.label }}
        </button>
      </div>
    </div>

    <div class="container-page py-8">
      <!-- Mendesak / Penting -->
      <section v-if="urgentItems.length" class="mb-8">
        <div class="flex items-center justify-between mb-3">
          <h2 class="flex items-center gap-2 text-[12px] font-black tracking-widest uppercase text-red-600">
            <span class="w-2 h-2 rounded-full bg-red-600"></span>
            Agenda Mendesak / Penting
          </h2>
          <span class="text-[11px] text-[var(--text-muted)]">Diperbarui hari ini</span>
        </div>
        <div class="rounded-[14px] border border-red-100 bg-red-50/70 p-4 md:p-5">
          <div class="grid md:grid-cols-2 gap-3">
            <button
              v-for="row in urgentItems"
              :key="row.id"
              type="button"
              class="flex items-center gap-3 p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-sm text-left hover:border-red-200 transition"
              @click="openDetail(row)"
            >
              <div class="w-[52px] h-[52px] rounded-xl bg-red-600 text-white grid place-items-center shrink-0 leading-none">
                <span class="text-[18px] font-black">{{ dayOf(row.startAt) }}</span>
                <span class="text-[9px] font-bold tracking-widest">{{ monthShort(row.startAt) }}</span>
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="px-2 py-0.5 rounded-full text-[9.5px] font-black tracking-widest" :class="row.priority === 'mendesak' ? 'bg-red-600 text-white' : 'bg-amber-500 text-white'">
                    {{ priorityLabel(row.priority) }}
                  </span>
                  <span class="text-[10.5px] text-[var(--text-muted)] flex items-center gap-1">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                    {{ daysUntil(row.startAt) }}
                  </span>
                </div>
                <div class="mt-1 text-[13.5px] font-bold text-[var(--text)] line-clamp-1">{{ row.title }}</div>
                <div class="text-[11.5px] text-[var(--text-secondary)] flex items-center gap-1 mt-0.5">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="shrink-0"><path d="M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 0 1 18 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                  <span class="truncate">{{ row.location || 'Lokasi menyusul' }}</span>
                  <span>•</span>
                  <span class="shrink-0">{{ formatTimeRange(row) }}</span>
                </div>
              </div>
            </button>
          </div>
          <button v-if="urgentOverflow" type="button" class="mt-3 text-[11.5px] font-bold text-red-600" @click="showAllUrgent = true">
            +{{ urgentOverflow }} lainnya
          </button>
        </div>
      </section>

      <div class="grid lg:grid-cols-[1fr_360px] gap-6 items-start">
        <!-- Main column -->
        <div class="min-w-0" ref="listAnchor">
          <div v-if="pending" class="py-12 text-center text-[13px] text-[var(--text-secondary)]">Memuat agenda…</div>

          <template v-else>
            <!-- List view -->
            <div v-if="viewMode === 'list'">
              <div class="flex items-center justify-between mb-4">
                <h2 class="font-display font-bold text-[18px] text-[var(--text)] flex items-center gap-2">
                  Agenda Akan Datang
                  <span class="w-6 h-6 rounded-full bg-[#0F172A] text-white text-[11px] grid place-items-center">{{ upcomingList.length }}</span>
                </h2>
                <span class="text-[11.5px] text-[var(--text-muted)]">Urut: tanggal terdekat</span>
              </div>

              <div v-if="!upcomingList.length" class="rounded-[20px] border border-dashed border-[var(--border)] py-14 text-center">
                <div class="text-[13px] text-[var(--text-secondary)]">Tidak ada agenda yang cocok dengan filter.</div>
                <button type="button" class="mt-3 text-[12.5px] font-bold text-[#2563EB]" @click="resetFilters">Reset filter</button>
              </div>

              <div v-else class="space-y-4">
                <article
                  v-for="row in upcomingList"
                  :key="row.id"
                  class="bg-[var(--surface)] rounded-[20px] border border-[var(--border)] shadow-sm p-4 md:p-5 hover:shadow-md hover:border-[var(--text-muted)] transition"
                >
                  <div class="flex gap-4">
                    <div
                      class="w-[72px] h-[72px] rounded-xl grid place-items-center text-white shrink-0 leading-none text-center"
                      :style="{ backgroundColor: categoryColor(row) }"
                    >
                      <span class="text-[22px] font-black">{{ dayOf(row.startAt) }}</span>
                      <span class="text-[10px] font-bold tracking-widest">{{ monthShort(row.startAt) }}</span>
                      <span class="text-[9px] font-medium opacity-90 mt-0.5 capitalize">{{ dayName(row.startAt) }}</span>
                    </div>

                    <div class="flex-1 min-w-0">
                      <div class="flex items-start justify-between gap-3">
                        <div class="flex flex-wrap items-center gap-1.5">
                          <span class="px-2 py-0.5 rounded-full border border-[var(--border)] text-[9.5px] font-black tracking-widest text-[var(--text-secondary)]">
                            {{ categoryLabel(row) }}
                          </span>
                          <span class="px-2 py-0.5 rounded-full border text-[9.5px] font-bold" :class="statusClass(row.status)">● {{ statusLabel(row.status) }}</span>
                          <span v-if="row.budget" class="px-2 py-0.5 rounded-full border border-amber-200 bg-amber-50 text-[9.5px] font-bold text-amber-700">{{ row.budget }}</span>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                          <button type="button" class="h-8 px-3.5 rounded-full bg-[#0F172A] text-white text-[11.5px] font-bold hover:bg-black transition" @click="openDetail(row)">Detail</button>
                          <a
                            v-if="googleCalendarUrl(row)"
                            :href="googleCalendarUrl(row)"
                            target="_blank"
                            rel="noopener"
                            class="w-8 h-8 rounded-full border border-[var(--border)] grid place-items-center text-[var(--text-secondary)] hover:bg-[var(--surface-2)]"
                            aria-label="Tambah ke Google Calendar"
                            title="Tambah ke Google Calendar"
                          >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
                          </a>
                        </div>
                      </div>

                      <h3 class="mt-2 font-bold text-[16px] leading-tight text-[var(--text)]">{{ row.title }}</h3>

                      <div class="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-[var(--text-secondary)]">
                        <span class="flex items-center gap-1">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 0 1 18 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                          {{ row.location || 'Lokasi menyusul' }}
                        </span>
                        <span class="flex items-center gap-1">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                          {{ formatTimeRange(row) }}
                        </span>
                        <span v-if="row.participants" class="flex items-center gap-1">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9" /></svg>
                          {{ row.participants }} orang
                        </span>
                      </div>

                      <p v-if="row.description" class="mt-2 text-[12.5px] leading-5 text-[var(--text-secondary)] line-clamp-2">{{ row.description }}</p>

                      <div v-if="row.organizer" class="mt-3 flex items-center gap-2">
                        <span class="w-7 h-7 rounded-full bg-slate-900 text-white text-[10px] font-bold grid place-items-center shrink-0">{{ initials(row.organizer) }}</span>
                        <span class="text-[11.5px] font-medium text-[var(--text-secondary)] truncate">{{ row.organizer }}</span>
                      </div>
                    </div>
                  </div>
                </article>
              </div>

              <!-- Agenda Selesai -->
              <details v-if="doneList.length" class="mt-6 group rounded-[16px] border border-[var(--border)] bg-[var(--surface)]">
                <summary class="list-none cursor-pointer flex items-center justify-between px-4 h-12 text-[12.5px] font-bold text-[var(--text-secondary)]">
                  <span class="flex items-center gap-2">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5" /></svg>
                    Agenda Selesai ({{ doneList.length }})
                  </span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="group-open:rotate-180 transition"><path d="m6 9 6 6 6-6" /></svg>
                </summary>
                <div class="px-4 pb-4 space-y-2">
                  <button
                    v-for="row in doneList"
                    :key="row.id"
                    type="button"
                    class="w-full flex items-center gap-3 p-3 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-2)] text-left transition"
                    @click="openDetail(row)"
                  >
                    <div class="w-10 h-10 rounded-lg bg-[var(--surface-2)] text-[var(--text-secondary)] grid place-items-center shrink-0 leading-none text-center">
                      <span class="text-[13px] font-black">{{ dayOf(row.startAt) }}</span>
                      <span class="text-[8px] font-bold tracking-widest">{{ monthShort(row.startAt) }}</span>
                    </div>
                    <div class="min-w-0">
                      <div class="text-[12.5px] font-semibold text-[var(--text)] line-clamp-1">{{ row.title }}</div>
                      <div class="text-[11px] text-[var(--text-muted)]">{{ formatDateLong(row.startAt) }} • {{ formatTimeRange(row) }}</div>
                    </div>
                  </button>
                </div>
              </details>
            </div>

            <!-- Calendar view -->
            <div v-else class="bg-[var(--surface)] rounded-[20px] border border-[var(--border)] shadow-sm overflow-hidden">
              <div class="px-5 py-4 flex items-center justify-between border-b border-[var(--border)]">
                <h2 class="font-display font-bold text-[17px] text-[var(--text)]">Kalender Agenda – {{ calendarTitle }}</h2>
                <div class="flex items-center gap-2 flex-wrap">
                  <span v-for="c in legendCategories" :key="c" class="flex items-center gap-1.5 text-[10.5px] text-[var(--text-secondary)]">
                    <span class="w-2 h-2 rounded-full" :style="{ backgroundColor: AGENDA_CATEGORY_COLORS[c] || '#64748B' }"></span>{{ c }}
                  </span>
                  <div class="flex items-center gap-1 ml-1">
                    <button type="button" class="w-8 h-8 rounded-full border border-[var(--border)] grid place-items-center text-[var(--text-secondary)] hover:bg-[var(--surface-2)]" aria-label="Bulan sebelumnya" @click="shiftMonth(-1)">
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m15 18-6-6 6-6" /></svg>
                    </button>
                    <button type="button" class="h-8 px-3 rounded-full border border-[var(--border)] text-[11px] font-bold text-[var(--text-secondary)] hover:bg-[var(--surface-2)]" @click="goToday">Hari ini</button>
                    <button type="button" class="w-8 h-8 rounded-full border border-[var(--border)] grid place-items-center text-[var(--text-secondary)] hover:bg-[var(--surface-2)]" aria-label="Bulan berikutnya" @click="shiftMonth(1)">
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 18 6-6-6-6" /></svg>
                    </button>
                  </div>
                </div>
              </div>
              <div class="grid grid-cols-7 border-b border-[var(--border)] bg-[var(--surface-2)]">
                <div v-for="d in dayHeaders" :key="d" class="py-2.5 text-center text-[10.5px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">{{ d }}</div>
              </div>
              <div class="grid grid-cols-7 gap-px bg-[var(--border)]">
                <div
                  v-for="(cell, i) in calendarCells"
                  :key="i"
                  class="bg-[var(--surface)] min-h-[96px] p-1.5 flex flex-col gap-1"
                  :class="cell.isCurrentMonth ? '' : 'bg-[var(--surface-2)]'"
                >
                  <div class="flex items-center justify-between">
                    <span
                      class="w-6 h-6 flex items-center justify-center rounded-full text-[11.5px] font-semibold"
                      :class="isToday(cell.date) ? 'bg-[#2563EB] text-white' : (cell.isCurrentMonth ? 'text-[var(--text)]' : 'text-[var(--text-muted)]')"
                    >{{ cell.day }}</span>
                  </div>
                  <button
                    v-for="ev in eventsForDay(cell.date).slice(0, 2)"
                    :key="ev.id"
                    type="button"
                    class="text-left px-1.5 py-0.5 rounded text-[9.5px] font-semibold truncate"
                    :style="{ backgroundColor: categoryColor(ev) + '18', color: categoryColor(ev) }"
                    :title="ev.title"
                    @click="openDetail(ev)"
                  >
                    {{ ev.title }}
                  </button>
                  <span v-if="eventsForDay(cell.date).length > 2" class="text-[9px] text-[var(--text-muted)] px-1.5">+{{ eventsForDay(cell.date).length - 2 }}</span>
                </div>
              </div>
            </div>
          </template>
        </div>

        <!-- Sidebar -->
        <aside class="space-y-4 print:hidden">
          <!-- Mini calendar -->
          <div class="bg-[var(--surface)] rounded-[20px] border border-[var(--border)] shadow-sm p-5">
            <div class="flex items-center justify-between mb-3">
              <h3 class="font-bold text-[14px] text-[var(--text)]">Kalender Mini</h3>
              <span class="px-2.5 py-1 rounded-full bg-[#0F172A] text-white text-[10.5px] font-bold">{{ miniTitle }}</span>
            </div>
            <div class="grid grid-cols-7 text-center text-[9.5px] font-bold text-[var(--text-muted)] mb-1">
              <span v-for="d in ['M', 'S', 'S', 'R', 'K', 'J', 'S']" :key="d">{{ d }}</span>
            </div>
            <div class="grid grid-cols-7 gap-y-1 text-center">
              <button
                v-for="(cell, i) in miniCells"
                :key="i"
                type="button"
                class="relative h-8 w-8 mx-auto rounded-full text-[11px] font-semibold flex items-center justify-center transition"
                :class="miniCellClass(cell)"
                :disabled="!cell.isCurrentMonth"
                @click="cell.isCurrentMonth && setMonth(cell.date)"
              >
                {{ cell.day }}
                <span v-if="cell.isCurrentMonth && eventsForDay(cell.date).length" class="absolute -bottom-0.5 w-1 h-1 rounded-full" :style="{ backgroundColor: categoryColor(eventsForDay(cell.date)[0]) }"></span>
              </button>
            </div>
            <div class="mt-4 pt-4 border-t border-[var(--border)]">
              <div class="text-[9.5px] font-black tracking-widest text-[var(--text-muted)] mb-2">KETERANGAN WARNA</div>
              <div class="flex flex-wrap gap-x-3 gap-y-1.5">
                <span v-for="c in legendCategories" :key="c" class="flex items-center gap-1.5 text-[10.5px] text-[var(--text-secondary)]">
                  <span class="w-2 h-2 rounded-full" :style="{ backgroundColor: AGENDA_CATEGORY_COLORS[c] || '#64748B' }"></span>{{ c }}
                </span>
              </div>
            </div>
          </div>

          <!-- Agenda bulan depan -->
          <div v-if="nextMonthAgenda.length" class="bg-[var(--surface)] rounded-[20px] border border-[var(--border)] shadow-sm p-5">
            <h3 class="font-bold text-[14px] text-[var(--text)] mb-3">Agenda Bulan Depan</h3>
            <div class="space-y-3">
              <button
                v-for="row in nextMonthAgenda"
                :key="row.id"
                type="button"
                class="w-full flex gap-3 text-left"
                @click="openDetail(row)"
              >
                <div class="w-9 h-9 rounded-lg text-white grid place-items-center shrink-0 leading-none text-center" :style="{ backgroundColor: categoryColor(row) }">
                  <span class="text-[12px] font-bold">{{ dayOf(row.startAt) }}</span>
                  <span class="text-[7.5px] font-bold tracking-widest">{{ monthShort(row.startAt) }}</span>
                </div>
                <div class="min-w-0">
                  <div class="text-[12px] font-semibold leading-tight line-clamp-2 text-[var(--text)]">{{ row.title }}</div>
                  <div class="text-[10.5px] text-[var(--text-secondary)] mt-0.5">{{ row.location || 'Lokasi menyusul' }} • {{ formatTime(row.startAt) }}</div>
                </div>
              </button>
            </div>
          </div>

          <!-- Kategori populer -->
          <div v-if="popularCategories.length" class="bg-[var(--surface)] rounded-[20px] border border-[var(--border)] shadow-sm p-5">
            <h3 class="font-bold text-[14px] text-[var(--text)] mb-3">Kategori Populer</h3>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="c in popularCategories"
                :key="c.name"
                type="button"
                class="flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10.5px] font-semibold transition"
                :class="categoryFilter === c.name ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--text-muted)]'"
                @click="categoryFilter = categoryFilter === c.name ? 'Semua' : c.name"
              >
                {{ c.name }}
                <span class="px-1.5 rounded-full text-[9.5px]" :class="categoryFilter === c.name ? 'bg-white/20' : 'bg-[var(--surface-2)] text-[var(--text-secondary)]'">{{ c.count }}</span>
              </button>
            </div>
          </div>

          <!-- Download -->
          <div class="rounded-[20px] bg-gradient-to-br from-[#0F4C75] to-[#1E3A8A] p-5 text-white">
            <h3 class="font-bold text-[14px]">Download Kalender</h3>
            <p class="text-[11.5px] text-blue-100/80 mt-1">Simpan semua agenda ke perangkat Anda.</p>
            <button type="button" class="mt-3 w-full h-9 rounded-full bg-[var(--surface)] text-[#0F4C75] text-[12px] font-bold flex items-center justify-center gap-2 hover:bg-[var(--surface-2)] transition" @click="onDownloadIcs">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="M7 10l5 5 5-5" /><path d="M12 15V3" /></svg>
              Download .ICS
            </button>
            <button type="button" class="mt-2 w-full h-9 rounded-full bg-white/10 border border-white/20 text-white text-[12px] font-bold flex items-center justify-center gap-2 hover:bg-white/20 transition" @click="printSchedule">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></svg>
              Download PDF Jadwal
            </button>
          </div>
        </aside>
      </div>
    </div>

    <!-- Detail modal -->
    <Teleport to="body">
      <div v-if="selected" class="fixed inset-0 z-[100] flex items-center justify-center p-3 md:p-6" @click.self="closeDetail">
        <div class="absolute inset-0 bg-[#0F172A]/60 backdrop-blur-sm" @click="closeDetail"></div>
        <div ref="detailRef" role="dialog" aria-modal="true" :aria-label="selected?.title || 'Detail Agenda'" tabindex="-1" class="relative w-full max-w-[920px] max-h-[94vh] bg-[var(--surface)] rounded-[20px] shadow-2xl overflow-hidden flex flex-col">
          <!-- Header -->
          <div class="relative bg-gradient-to-br from-[#0F4C75] to-[#1E3A8A] text-white px-6 md:px-8 py-6 shrink-0">
            <div class="absolute inset-0 tenun-pattern opacity-60"></div>
            <button type="button" class="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 grid place-items-center" aria-label="Tutup" @click="closeDetail">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
            <div class="relative">
              <div class="flex flex-wrap items-center gap-2">
                <span class="px-2.5 py-1 rounded-full bg-white text-[#0F172A] text-[9.5px] font-black tracking-widest">{{ categoryLabel(selected) }}</span>
                <span class="px-2.5 py-1 rounded-full text-[9.5px] font-black tracking-widest" :class="selected.priority === 'mendesak' ? 'bg-red-600 text-white' : selected.priority === 'penting' ? 'bg-amber-500 text-white' : 'bg-white/20 text-white'">{{ priorityLabel(selected.priority) }}</span>
                <span class="px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-[9.5px] font-bold">{{ statusLabel(selected.status) }}</span>
              </div>
              <h2 class="mt-3 font-display font-black text-[22px] md:text-[26px] leading-tight">{{ selected.title }}</h2>
            </div>
          </div>

          <!-- Body -->
          <div class="flex-1 overflow-y-auto px-6 md:px-8 py-6">
            <div class="grid md:grid-cols-[1.4fr_1fr] gap-6">
              <div class="space-y-5">
                <div class="grid sm:grid-cols-2 gap-3">
                  <div class="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-4">
                    <div class="text-[9.5px] font-black tracking-widest text-[var(--text-muted)] uppercase">Tanggal &amp; Waktu</div>
                    <div class="mt-2 text-[12.5px] font-semibold text-[var(--text)] flex items-center gap-1.5">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
                      {{ formatDateLong(selected.startAt) }} • {{ dayName(selected.startAt) }}
                    </div>
                    <div class="mt-1 text-[12px] text-[var(--text-secondary)] flex items-center gap-1.5">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                      {{ formatTimeRange(selected) }}
                    </div>
                  </div>
                  <div class="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-4">
                    <div class="text-[9.5px] font-black tracking-widest text-[var(--text-muted)] uppercase">Lokasi</div>
                    <div class="mt-2 text-[12.5px] font-semibold text-[var(--text)] flex items-start gap-1.5">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2" class="mt-0.5 shrink-0"><path d="M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 0 1 18 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                      {{ selected.location || 'Lokasi menyusul' }}
                    </div>
                    <a v-if="mapsHref(selected)" :href="mapsHref(selected)" target="_blank" rel="noopener" class="mt-1.5 inline-flex items-center gap-1 text-[11.5px] font-bold text-[#2563EB] hover:underline">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9" /><path d="m15 9-6 6M9 9l6 6" /></svg>
                      Petunjuk Arah • Google Maps
                    </a>
                  </div>
                </div>

                <div>
                  <h4 class="text-[10.5px] font-black tracking-widest text-[var(--text-muted)] uppercase mb-2">Deskripsi Lengkap</h4>
                  <p class="text-[13px] leading-6 text-[var(--text-secondary)] whitespace-pre-line">{{ selected.description || 'Belum ada deskripsi untuk agenda ini.' }}</p>
                </div>

                <div v-if="attachmentUrl || checklistItems.length" class="rounded-xl border border-[var(--border)] p-4">
                  <h4 class="text-[10.5px] font-black tracking-widest text-[var(--text-muted)] uppercase mb-3">Lampiran &amp; Checklist Persiapan</h4>
                  <a
                    v-if="attachmentUrl"
                    :href="attachmentUrl"
                    target="_blank"
                    rel="noopener"
                    class="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] hover:bg-[var(--border)] transition"
                  >
                    <span class="flex items-center gap-2 min-w-0">
                      <span class="w-7 h-7 rounded-md bg-red-100 text-red-600 grid place-items-center shrink-0">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></svg>
                      </span>
                      <span class="text-[12px] font-semibold text-[var(--text)] truncate">Surat Undangan / Lampiran</span>
                    </span>
                    <span class="text-[11px] font-bold text-[#2563EB] shrink-0">Download</span>
                  </a>
                  <ul v-if="checklistItems.length" class="mt-3 space-y-2">
                    <li v-for="(item, i) in checklistItems" :key="i" class="flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">
                      <span class="w-4 h-4 rounded border border-[var(--border)] shrink-0"></span>
                      {{ item }}
                    </li>
                  </ul>
                </div>
              </div>

              <!-- Right column -->
              <div class="space-y-4">
                <div class="rounded-xl border border-[var(--border)] p-4">
                  <div class="text-[9.5px] font-black tracking-widest text-[var(--text-muted)] uppercase mb-2">Penanggung Jawab</div>
                  <div v-if="selected.organizer" class="flex items-center gap-2.5">
                    <span class="w-9 h-9 rounded-full bg-[#0F172A] text-white text-[11px] font-bold grid place-items-center shrink-0">{{ initials(selected.organizer) }}</span>
                    <div class="min-w-0">
                      <div class="text-[12.5px] font-bold text-[var(--text)] truncate">{{ selected.organizer }}</div>
                      <div class="text-[10.5px] text-[var(--text-secondary)]">Koordinator Kegiatan</div>
                    </div>
                  </div>
                  <div v-else class="text-[12px] text-[var(--text-muted)]">Belum ditentukan</div>
                </div>

                <div class="grid grid-cols-2 gap-2">
                  <div class="rounded-xl border border-[var(--border)] p-3">
                    <div class="text-[9px] font-bold text-[var(--text-muted)] uppercase">Peserta</div>
                    <div class="mt-1 text-[13px] font-bold text-[var(--text)]">{{ selected.participants ? selected.participants + ' orang' : '—' }}</div>
                  </div>
                  <div class="rounded-xl border border-[var(--border)] p-3">
                    <div class="text-[9px] font-bold text-[var(--text-muted)] uppercase">Anggaran</div>
                    <div class="mt-1 text-[12px] font-bold text-[var(--text)]">{{ selected.budget || '—' }}</div>
                  </div>
                </div>

                <div v-if="selected.linkOnline" class="rounded-xl border border-blue-100 bg-blue-50 p-3">
                  <div class="text-[9px] font-bold text-blue-500 uppercase">Online Meeting</div>
                  <a :href="selected.linkOnline" target="_blank" rel="noopener" class="mt-1 inline-block text-[12px] font-bold text-[#2563EB] hover:underline truncate">{{ selected.linkOnline }}</a>
                </div>

                <div class="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] p-4 text-center">
                  <div class="mx-auto w-9 h-9 rounded-full bg-blue-100 text-[#2563EB] grid place-items-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 0 1 18 0Z" /><circle cx="12" cy="10" r="3" /></svg>
                  </div>
                  <div class="mt-1.5 text-[12px] font-bold text-[var(--text)]">Peta Lokasi</div>
                  <div class="text-[10.5px] text-[var(--text-secondary)]">{{ selected.location || 'Lokasi belum diisi' }}</div>
                  <a v-if="mapsHref(selected)" :href="mapsHref(selected)" target="_blank" rel="noopener" class="mt-2 inline-flex h-8 px-4 rounded-full bg-[#0F172A] text-white text-[11px] font-bold items-center">Buka Maps</a>
                </div>

                <div class="flex gap-2">
                  <a :href="shareLinks.whatsapp" target="_blank" rel="noopener" class="flex-1 h-8 rounded-full bg-emerald-500 text-white text-[11px] font-bold grid place-items-center hover:bg-emerald-600">WhatsApp</a>
                  <a :href="shareLinks.facebook" target="_blank" rel="noopener" class="flex-1 h-8 rounded-full bg-[#1877F2] text-white text-[11px] font-bold grid place-items-center hover:opacity-90">Facebook</a>
                  <a :href="shareLinks.x" target="_blank" rel="noopener" class="flex-1 h-8 rounded-full bg-black text-white text-[11px] font-bold grid place-items-center hover:opacity-90">X</a>
                </div>

                <a v-if="googleCalendarUrl(selected)" :href="googleCalendarUrl(selected)" target="_blank" rel="noopener" class="w-full h-9 rounded-full bg-[#2563EB] text-white text-[12px] font-bold flex items-center justify-center gap-2 hover:bg-blue-700">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
                  Tambah ke Kalender
                </a>
                <a :href="daftarHadirHref" class="w-full h-9 rounded-full border border-[var(--border)] text-[var(--text)] text-[12px] font-bold flex items-center justify-center hover:bg-[var(--surface-2)]">Daftar Hadir</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import {
  AGENDA_CATEGORY_COLORS,
  categoryColor,
  categoryLabel,
  priorityLabel,
  statusLabel,
  statusClass,
  monthShort,
  dayOf,
  dayName,
  formatDateLong,
  formatTime,
  formatTimeRange,
  daysUntil,
  initials,
  mapsHref,
  googleCalendarUrl,
  downloadIcs,
} from '~/composables/useAgendaFormat'

useSeoMeta({ title: 'Agenda & Kegiatan' })

const localePath = useLocalePath()

const { data, pending } = await useFetch<any[]>('/api/agenda', {
  query: { limit: 500, showInPublic: 1 },
})

const items = computed<any[]>(() => (data.value || []).filter((r: any) => r?.startAt))

// ---------------- Filters ----------------
const search = ref('')
const heroQuery = ref('')
const categoryFilter = ref('Semua')
const monthFilter = ref('all')
const locationFilter = ref('')
const viewMode = ref<'list' | 'calendar'>('list')
const listAnchor = ref<HTMLElement | null>(null)
const { stuck, sentinel } = useStickyToolbar()

const popularTags = ['Rakor', 'Tenun', 'Sumpah Pemuda']

const knownLocations = ['Kupang', 'TTS', 'TTU', 'Sikka', 'Ende', 'Sumba', 'Flores', 'Alor']

const categoryOptions = computed(() => {
  const set = new Set<string>()
  items.value.forEach((r) => { if (r?.category) set.add(String(r.category)) })
  return ['Semua', ...Array.from(set).sort()]
})

const locationOptions = computed(() =>
  knownLocations.filter((loc) => items.value.some((r) => String(r?.location || '').toLowerCase().includes(loc.toLowerCase()))),
)

const monthOptions = computed(() => {
  const today = new Date()
  const out: { key: string; label: string; year: number; month: number }[] = []
  const seen = new Set<string>()
  for (const r of items.value) {
    const d = new Date(r.startAt)
    if (Number.isNaN(d.getTime())) continue
    if (d < new Date(today.getFullYear(), today.getMonth(), 1)) continue
    const key = `${d.getFullYear()}-${d.getMonth()}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push({ key, label: d.toLocaleDateString(dateLocaleTag(), { month: 'short', year: 'numeric' }).replace('.', ''), year: d.getFullYear(), month: d.getMonth() })
  }
  return out.slice(0, 4)
})

const filterText = computed(() => (search.value || heroQuery.value).trim().toLowerCase())

const filtered = computed(() => {
  const q = filterText.value
  return items.value.filter((r) => {
    if (categoryFilter.value !== 'Semua' && r.category !== categoryFilter.value) return false
    if (locationFilter.value && !String(r.location || '').toLowerCase().includes(locationFilter.value.toLowerCase())) return false
    if (monthFilter.value !== 'all') {
      const d = new Date(r.startAt)
      if (`${d.getFullYear()}-${d.getMonth()}` !== monthFilter.value) return false
    }
    if (!q) return true
    return [r.title, r.description, r.location, r.category, r.organizer]
      .some((v) => String(v ?? '').toLowerCase().includes(q))
  })
})

function resetFilters() {
  search.value = ''
  heroQuery.value = ''
  categoryFilter.value = 'Semua'
  monthFilter.value = 'all'
  locationFilter.value = ''
}
function applyPopular(tag: string) {
  heroQuery.value = tag
  scrollToList()
}
function scrollToList() {
  listAnchor.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// ---------------- Derived lists ----------------
const startOfToday = () => {
  const n = new Date()
  return new Date(n.getFullYear(), n.getMonth(), n.getDate())
}

const upcomingList = computed(() =>
  filtered.value
    .filter((r) => r.status !== 'selesai' && r.status !== 'dibatalkan' && new Date(r.startAt) >= startOfToday())
    .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()),
)

const doneList = computed(() =>
  filtered.value
    .filter((r) => r.status === 'selesai' || (r.status !== 'dibatalkan' && new Date(r.startAt) < startOfToday()))
    .sort((a, b) => new Date(b.startAt).getTime() - new Date(a.startAt).getTime()),
)

const upcomingCount = computed(() =>
  items.value.filter((r) => r.status !== 'selesai' && r.status !== 'dibatalkan' && new Date(r.startAt) >= startOfToday()).length,
)

const thisMonthCount = computed(() => {
  const n = new Date()
  return items.value.filter((r) => {
    const d = new Date(r.startAt)
    return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth()
  }).length
})

const showAllUrgent = ref(false)
const urgentAll = computed(() =>
  filtered.value
    .filter((r) => ['mendesak', 'penting'].includes(String(r.priority)) && r.status !== 'selesai' && r.status !== 'dibatalkan')
    .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()),
)
const urgentItems = computed(() => (showAllUrgent.value ? urgentAll.value : urgentAll.value.slice(0, 2)))
const urgentOverflow = computed(() => Math.max(0, urgentAll.value.length - 2))

const popularCategories = computed(() => {
  const map = new Map<string, number>()
  items.value.forEach((r) => { if (r?.category) map.set(r.category, (map.get(r.category) || 0) + 1) })
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)
})

const legendCategories = computed(() => {
  const set = new Set<string>()
  items.value.forEach((r) => { if (r?.category) set.add(String(r.category)) })
  return Array.from(set).slice(0, 4)
})

const nextMonthAgenda = computed(() => {
  const n = new Date()
  const startNext = new Date(n.getFullYear(), n.getMonth() + 1, 1).getTime()
  const endNext = new Date(n.getFullYear(), n.getMonth() + 2, 1).getTime()
  return items.value
    .filter((r) => {
      const t = new Date(r.startAt).getTime()
      return t >= startNext && t < endNext
    })
    .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime())
    .slice(0, 3)
})

// ---------------- Calendar ----------------
const dayHeaders = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

const buildCells = (year: number, month: number) => {
  const first = new Date(year, month, 1)
  const last = new Date(year, month + 1, 0)
  const startDay = first.getDay()
  const cells: { day: number; date: Date; isCurrentMonth: boolean }[] = []
  for (let i = startDay; i > 0; i--) {
    const d = new Date(first)
    d.setDate(first.getDate() - i)
    cells.push({ day: d.getDate(), date: d, isCurrentMonth: false })
  }
  for (let d = 1; d <= last.getDate(); d++) {
    cells.push({ day: d, date: new Date(year, month, d), isCurrentMonth: true })
  }
  while (cells.length % 7 !== 0) {
    const d = new Date(cells[cells.length - 1]!.date)
    d.setDate(d.getDate() + 1)
    cells.push({ day: d.getDate(), date: d, isCurrentMonth: false })
  }
  return cells
}

const calYear = ref(new Date().getFullYear())
const calMonth = ref(new Date().getMonth())

const calendarCells = computed(() => buildCells(calYear.value, calMonth.value))
const miniCells = computed(() => buildCells(calYear.value, calMonth.value))
const calendarTitle = computed(() => new Date(calYear.value, calMonth.value, 1).toLocaleDateString(dateLocaleTag(), { month: 'short', year: 'numeric' }).replace('.', ''))
const miniTitle = computed(() => calendarTitle.value)

function setMonth(d: Date) {
  calYear.value = d.getFullYear()
  calMonth.value = d.getMonth()
}
function goToday() {
  const n = new Date()
  setMonth(n)
}
function shiftMonth(delta: number) {
  const d = new Date(calYear.value, calMonth.value + delta, 1)
  setMonth(d)
}

function isToday(date: Date) {
  return date.toDateString() === new Date().toDateString()
}
function eventsForDay(date: Date) {
  const key = date.toDateString()
  return items.value.filter((r) => new Date(r.startAt).toDateString() === key)
}
function miniCellClass(cell: { date: Date; isCurrentMonth: boolean }) {
  if (isToday(cell.date)) return 'bg-[#2563EB] text-white'
  if (!cell.isCurrentMonth) return 'text-[var(--text-muted)]'
  return 'text-[var(--text)] hover:bg-[var(--surface-2)]'
}

// ---------------- Detail modal ----------------
const selected = ref<any>(null)

function openDetail(row: any) {
  selected.value = row
  if (import.meta.client) document.body.style.overflow = 'hidden'
}
function closeDetail() {
  selected.value = null
  if (import.meta.client) document.body.style.overflow = ''
}

const attachmentUrl = computed(() => (selected.value?.attachmentDriveId ? `/api/media/${selected.value.attachmentDriveId}` : ''))
const checklistItems = computed(() =>
  selected.value?.checklist
    ? String(selected.value.checklist).split(',').map((s: string) => s.trim()).filter(Boolean)
    : [],
)
const daftarHadirHref = computed(() => {
  const to = selected.value?.organizer ? encodeURIComponent(selected.value.organizer.replace(/\s+/g, '.').toLowerCase() + '@nttprov.go.id') : ''
  const subject = encodeURIComponent(`Pendaftaran Hadir: ${selected.value?.title || ''}`)
  return `mailto:${to}?subject=${subject}`
})
const shareLinks = computed(() => {
  const url = import.meta.client ? window.location.href : ''
  const text = selected.value?.title || 'Agenda Disdikbud NTT'
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
  }
})

const detailRef = ref<HTMLElement | null>(null)
useScrollLock(() => Boolean(selected.value))
useFocusTrap(() => Boolean(selected.value), detailRef)

function onDetailKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') closeDetail()
}

if (import.meta.client) {
  onMounted(() => window.addEventListener('keydown', onDetailKeydown))
  onBeforeUnmount(() => window.removeEventListener('keydown', onDetailKeydown))
}

// ---------------- Downloads ----------------
function onDownloadIcs() {
  const list = upcomingList.value.length ? upcomingList.value : items.value
  downloadIcs(list)
}
function printSchedule() {
  if (import.meta.client) window.print()
}
</script>
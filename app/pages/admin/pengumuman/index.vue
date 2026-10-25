<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div>
        <h1 class="text-[22px] lg:text-[26px] font-bold tracking-tight leading-tight">Pengumuman &amp; Informasi Publik</h1>
        <p class="text-[12.5px] text-[var(--text-muted)] mt-0.5">{{ filtered.length }} pengumuman ditemukan</p>
      </div>
      <button type="button" class="h-9 px-4 rounded-xl bg-blue-600 text-white text-[13px] font-semibold flex items-center gap-1.5 hover:bg-blue-700 shadow-[0_4px_12px_-4px_rgba(37,99,235,0.5)]" @click="modal?.open()">
        + Buat Pengumuman
      </button>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 shadow-sm">
        <p class="text-[11.5px] text-[var(--text-muted)] font-medium">Total Pengumuman</p>
        <p class="text-[26px] font-bold mt-1">{{ items.length }}</p>
      </div>
      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 shadow-sm">
        <p class="text-[11.5px] text-[var(--text-muted)] font-medium">Aktif &amp; Tayang</p>
        <p class="text-[26px] font-bold mt-1 text-emerald-600">{{ countByStatus('Aktif') }}</p>
      </div>
      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 shadow-sm">
        <p class="text-[11.5px] text-[var(--text-muted)] font-medium">Akan Kadaluarsa (7 hari)</p>
        <p class="text-[26px] font-bold mt-1 text-amber-600">{{ expiringSoon.length }}</p>
      </div>
      <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 shadow-sm">
        <p class="text-[11.5px] text-[var(--text-muted)] font-medium">Total Lampiran</p>
        <p class="text-[26px] font-bold mt-1 text-indigo-600">{{ totalAttachments }}</p>
      </div>
    </div>

    <div class="space-y-6 min-w-0">
        <div class="flex flex-wrap gap-6">
          <!-- Pinned -->
          <div v-if="pinnedItems.length" class="flex-1 min-w-[320px] rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
            <div class="p-4 border-b border-[var(--border)] flex items-center gap-2">
              <svg class="w-4 h-4 text-indigo-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>
              <h3 class="text-[14px] font-semibold">Disematkan di Homepage</h3>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4">
              <div v-for="row in pinnedItems.slice(0, 6)" :key="row.id" class="rounded-xl border border-[var(--border)] p-3 flex flex-col gap-1" :class="row.prioritas === 'MENDESAK' ? 'border-red-300 bg-red-50/50 dark:bg-red-500/5' : row.prioritas === 'PENTING' ? 'border-amber-300 bg-amber-50/50 dark:bg-amber-500/5' : ''">
                <span class="text-[10px] font-bold px-1.5 py-0.5 rounded self-start" :class="prioridadClass(row.prioritas)">{{ row.prioritas }}</span>
                <p class="text-[12.5px] font-semibold leading-snug line-clamp-2">{{ row.title }}</p>
                <p class="text-[11px] text-[var(--text-muted)] mt-auto">{{ formatDate(row.publishedAt || row.createdAt) }}</p>
              </div>
            </div>
          </div>
          <!-- Akan Kadaluarsa -->
          <div class="flex-1 min-w-[320px] rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
            <div class="p-4 border-b border-[var(--border)] flex items-center gap-2">
              <svg class="w-4 h-4 text-amber-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <h3 class="text-[14px] font-semibold">Akan Kadaluarsa</h3>
            </div>
            <div class="p-4">
              <div v-if="expiringSoon.length" class="space-y-2">
                <div v-for="row in expiringSoon.slice(0, 5)" :key="row.id" class="flex items-center justify-between gap-2 text-[12px]">
                  <span class="truncate">{{ row.title }}</span>
                  <button type="button" @click="extend(row)" class="text-[11.5px] text-blue-600 font-medium hover:underline shrink-0">Perpanjang</button>
                </div>
              </div>
              <p v-else class="text-[12px] text-[var(--text-muted)]">Tidak ada pengumuman yang akan kadaluarsa.</p>
            </div>
          </div>
        </div>

          <!-- List card -->
          <div class="rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm overflow-hidden">
            <div class="p-4 border-b border-[var(--border)] flex flex-col gap-4">
              <!-- Row 1: Searchbar + View Toggle -->
              <div class="flex items-center gap-3">
                <div class="flex-1 relative">
                  <svg class="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] w-[18px] h-[18px]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                  <input v-model="search" type="text" placeholder="Cari pengumuman, nomor surat, atau kata kunci..." class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[13.5px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
                </div>
                <div class="flex items-center gap-2">
                  <button type="button" @click="viewMode = 'table'" class="p-2.5 rounded-lg border transition-colors" :class="viewMode === 'table' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-[var(--text-muted)] border-[var(--border)]'">
                    <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>
                  </button>
                  <button type="button" @click="viewMode = 'card'" class="p-2.5 rounded-lg border transition-colors" :class="viewMode === 'card' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-[var(--text-muted)] border-[var(--border)]'">
                    <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
                  </button>
                </div>
              </div>
              <!-- Row 2: Select Filters -->
              <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label class="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">Jenis Pengumuman</label>
                  <select v-model="jenisFilter" class="mt-1 w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                    <option value="">Semua Jenis</option>
                    <option v-for="j in jenisOptions" :key="j" :value="j">{{ j }}</option>
                  </select>
                </div>
                <div>
                  <label class="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">Status Publikasi</label>
                  <select v-model="statusFilter" class="mt-1 w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                    <option value="">Semua Status</option>
                    <option value="Aktif">Aktif</option>
                    <option value="Draft">Draft</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Kadaluarsa">Kadaluarsa</option>
                    <option value="Diarsipkan">Diarsipkan</option>
                  </select>
                </div>
                <div>
                  <label class="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">Prioritas</label>
                  <select v-model="prioritasFilter" class="mt-1 w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                    <option value="">Semua Prioritas</option>
                    <option value="BIASA">BIASA</option>
                    <option value="PENTING">PENTING</option>
                    <option value="MENDESAK">MENDESAK</option>
                  </select>
                </div>
                <div>
                  <label class="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">Rentang Tanggal</label>
                  <div class="mt-1 grid grid-cols-2 gap-2">
                    <input v-model="dariFilter" type="date" class="w-full rounded-lg border border-[var(--border)] bg-white px-2 py-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
                    <input v-model="sampaiFilter" type="date" class="w-full rounded-lg border border-[var(--border)] bg-white px-2 py-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600" />
                  </div>
                </div>
              </div>
              <div v-if="hasActiveFilters" class="flex flex-wrap items-center gap-2">
                <button type="button" @click="clearFilters" class="text-[12px] text-blue-600 hover:underline">Reset semua</button>
              </div>
            </div>


          <!-- Table view -->
          <div v-if="viewMode === 'table'" class="bg-[var(--surface)] border border-[var(--border)] rounded-xl overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-left">
                <thead class="bg-[#F8FAFC] border-b border-[var(--border)]">
                  <tr class="text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">
                    <th class="px-3 py-3 w-10">
                      <input type="checkbox" class="w-4 h-4 rounded border-[var(--border)] text-blue-600 focus:ring-blue-600/20" :checked="allSelected" :indeterminate.prop="someSelected" @change="toggleAll" />
                    </th>
                    <th class="px-3 py-3 min-w-[280px]">Pengumuman</th>
                    <th class="px-3 py-3">Jenis</th>
                    <th class="px-3 py-3">Tgl Terbit</th>
                    <th class="px-3 py-3">Masa Berlaku</th>
                    <th class="px-3 py-3">Lampiran</th>
                    <th class="px-3 py-3">Prioritas</th>
                    <th class="px-3 py-3">Status</th>
                    <th class="px-3 py-3">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[var(--border)]">
                  <tr v-for="row in paginated" :key="row.id" :class="['hover:bg-[var(--surface-2)]/80', row.prioritas === 'PENTING' ? 'bg-[#FEF2F2]/60' : '', (row.daysLeft != null && row.daysLeft >= 0 && row.daysLeft <= 7 && (row.effStatus || row.status) === 'Aktif' && !row.permanen) ? 'bg-[#FFFBEB]' : '']">
                    <td class="px-3 py-3">
                      <input type="checkbox" class="w-4 h-4 rounded border-[var(--border)] text-blue-600 focus:ring-blue-600/20" :checked="selected.has(row.id)" @change="toggleRow(row.id)" />
                    </td>
                    <td class="px-3 py-3">
                      <div class="flex items-start gap-2">
                        <svg v-if="row.pinned" class="w-3 h-3 text-[#DC2626] mt-1 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>
                        <div class="min-w-0">
                          <div class="text-[13px] font-semibold leading-snug line-clamp-2">{{ row.title }}</div>
                          <div v-if="row.nomor" class="mt-0.5 text-[11px] font-mono text-[var(--text-muted)]">No: {{ row.nomor }}</div>
                          <div class="mt-1 text-[12px] text-[var(--text-muted)] line-clamp-1">{{ row.excerpt }}</div>
                        </div>
                      </div>
                    </td>
                    <td class="px-3 py-3">
                      <span class="inline-flex text-[11px] font-medium px-2 py-0.5 rounded-full border" :class="jenisBadgeClass(row.jenis)">{{ row.jenis }}</span>
                    </td>
                    <td class="px-3 py-3">
                      <div class="text-[12px] font-medium">{{ formatDate(row.publishedAt || row.createdAt) }}</div>
                      <div class="text-[11px] text-[var(--text-muted)]">{{ formatTime(row.publishedAt || row.createdAt) }} • {{ row.penandatangan || 'Admin' }}</div>
                    </td>
                    <td class="px-3 py-3">
                      <div v-if="row.permanen" class="text-[12px]">Permanen</div>
                      <div v-else class="text-[12px]">
                        <span v-if="row.masaDari">{{ formatDate(row.masaDari) }}</span>
                        <span v-if="row.masaDari && row.masaSampai"> – </span>
                        <span v-if="row.masaSampai">{{ formatDate(row.masaSampai) }}</span>
                        <span v-if="!row.masaDari && !row.masaSampai">—</span>
                        <div v-if="row.daysLeft != null && (row.effStatus || row.status) === 'Aktif'" class="mt-1">
                          <div class="flex items-center gap-1 text-[10px] text-[var(--text-muted)]">
                            <svg class="w-[10px] h-[10px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                            <span :class="row.daysLeft < 0 ? 'text-red-500' : row.daysLeft <= 3 ? 'text-red-500' : row.daysLeft <= 7 ? 'text-amber-500' : 'text-[var(--text-muted)]'">
                              {{ row.daysLeft < 0 ? `Kadaluarsa ${Math.abs(row.daysLeft)} hari lalu` : row.daysLeft === 0 ? 'Hari ini berakhir' : `${row.daysLeft} hari lagi` }}
                            </span>
                          </div>
                          <div v-if="row.daysLeft <= 7 && row.daysLeft >= 0" class="mt-1 w-24 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div class="h-full" :class="row.daysLeft <= 2 ? 'bg-[#DC2626]' : 'bg-[#D97706]'" :style="{ width: `${Math.max(10, (row.daysLeft / 7) * 100)}%` }"></div>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td class="px-3 py-3">
                      <div v-if="lampiranCount(row) > 0" class="flex items-center gap-1.5">
                        <div class="w-7 h-7 rounded bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
                          <svg class="w-[14px] h-[14px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 1-2 2v16a2 2 0 0 1 2 2h12a2 2 0 0 1 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                        </div>
                        <div class="leading-tight">
                          <div class="text-[11px] font-medium">{{ lampiranCount(row) }} PDF</div>
                          <div class="text-[10px] text-[var(--text-muted)]">{{ lampiranSize(row) }}</div>
                        </div>
                      </div>
                      <span v-else class="text-[var(--text-muted)]">-</span>
                    </td>
                    <td class="px-3 py-3">
                      <div class="flex items-center gap-1.5">
                        <span class="w-2 h-2 rounded-full" :class="row.prioritas === 'BIASA' ? 'bg-[#2563EB]' : 'bg-[#DC2626] animate-pulse'"></span>
                        <span class="text-[11px] font-bold tracking-wide" :class="row.prioritas === 'BIASA' ? 'text-[#2563EB]' : 'text-[#DC2626]'">{{ row.prioritas }}</span>
                      </div>
                    </td>
                    <td class="px-3 py-3">
                      <span class="inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded-full border font-medium" :class="statusClass(row.effStatus || row.status)">
                        <span class="w-1.5 h-1.5 rounded-full" :class="(row.effStatus || row.status) === 'Aktif' ? 'bg-emerald-500' : (row.effStatus || row.status) === 'Scheduled' ? 'bg-amber-500' : 'bg-slate-400'"></span>
                        {{ statusLabel(row.effStatus || row.status) }}
                      </span>
                    </td>
                    <td class="px-3 py-3">
                      <button type="button" @click.stop="toggleAction(row, $event)" class="w-7 h-7 rounded-lg border border-[var(--border)] bg-white flex items-center justify-center hover:bg-[var(--surface-2)]">
                        <svg class="w-4 h-4 text-[var(--text-muted)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Card view -->
          <div v-else class="p-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div v-for="row in paginated" :key="row.id" class="rounded-xl border border-[var(--border)] p-4 flex flex-col gap-2 hover:bg-[var(--surface-2)]/40 transition-colors" :class="row.prioritas === 'MENDESAK' ? 'border-red-300' : row.prioritas === 'PENTING' ? 'border-amber-300' : ''">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[11px] px-2 py-0.5 rounded-full border font-semibold" :class="prioridadClass(row.prioritas)">{{ row.prioritas }}</span>
                  <span class="text-[11px] px-2 py-0.5 rounded-full border font-semibold" :class="statusClass(row.effStatus || row.status)">{{ statusLabel(row.effStatus || row.status) }}</span>
                </div>
                <p class="text-[13.5px] font-semibold leading-snug line-clamp-2">{{ row.title }}</p>
                <p v-if="row.nomor" class="text-[11.5px] text-[var(--text-muted)]">{{ row.nomor }}</p>
                <p class="text-[12px] text-[var(--text-muted)] line-clamp-2">{{ row.excerpt }}</p>
                <div class="flex items-center justify-between mt-auto pt-2 border-t border-[var(--border)]">
                  <span class="text-[11.5px] text-[var(--text-muted)]">{{ row.jenis }} · {{ formatDate(row.publishedAt || row.createdAt) }}</span>
                  <button type="button" @click="modal?.open(row)" class="text-[12px] text-blue-600 font-medium hover:underline">Edit</button>
                </div>
              </div>
              <div v-if="!paginated.length" class="col-span-full py-6 text-center text-[var(--text-muted)] text-sm">{{ items.length ? 'Tidak ada hasil pencarian' : 'Belum ada pengumuman' }}</div>
            </div>
          </div>

          <!-- Pagination -->
          <div class="p-4 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <select v-model.number="pageSize" class="h-8 px-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600">
                <option :value="5">5</option>
                <option :value="10">10</option>
                <option :value="25">25</option>
              </select>
              <span class="text-[12.5px] text-[var(--text-muted)]">Halaman {{ page }} dari {{ totalPages }} · {{ filtered.length }} hasil</span>
            </div>
            <div class="flex items-center gap-1">
              <button type="button" @click="prevPage" :disabled="page <= 1" class="h-8 px-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Prev</button>
              <button v-for="p in pageNumbers" :key="p" type="button" @click="page = p" class="w-8 h-8 rounded-lg text-[12.5px] font-medium transition-colors" :class="p === page ? 'bg-blue-600 text-white shadow-sm' : 'bg-[var(--surface-2)] border border-[var(--border)] hover:bg-[var(--border)] text-[var(--text)]'">{{ p }}</button>
              <button type="button" @click="nextPage" :disabled="page >= totalPages" class="h-8 px-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[12.5px] font-medium hover:bg-[var(--border)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Next</button>
            </div>
          </div>
        </div>
      </div>

    <AdminPengumumanModal ref="modal" @saved="reload" />

    <ConfirmDeleteModal :open="confirmOpen" title="Hapus pengumuman?" :message="confirmMessage" confirm-text="Hapus" :loading="confirmLoading" @update:open="confirmOpen = $event" @confirm="onConfirmDelete" />

    <Teleport to="body">
      <div v-if="actionRow && actionMenuStyle.top" :style="actionMenuStyle" class="bg-white border border-[var(--border)] rounded-xl shadow-xl py-1" @click.stop>
        <button type="button" class="w-full text-left px-3 py-2 text-[12px] flex items-center gap-2 hover:bg-[var(--surface-2)] text-[var(--text)]" @click="doAction('preview', actionRow)">Lihat di Website</button>
        <button type="button" class="w-full text-left px-3 py-2 text-[12px] flex items-center gap-2 hover:bg-[var(--surface-2)] text-[var(--text)]" @click="doAction('edit', actionRow)">Edit</button>
        <button type="button" class="w-full text-left px-3 py-2 text-[12px] flex items-center gap-2 hover:bg-[var(--surface-2)] text-[var(--text)]" @click="doAction('duplicate', actionRow)">Duplikat</button>
        <button type="button" class="w-full text-left px-3 py-2 text-[12px] flex items-center gap-2 hover:bg-[var(--surface-2)] text-[var(--text)]" @click="doAction('extend', actionRow)">Perpanjang Masa Berlaku</button>
        <button type="button" class="w-full text-left px-3 py-2 text-[12px] flex items-center gap-2 hover:bg-[var(--surface-2)] text-[var(--text)]" @click="doAction('pin', actionRow)">{{ actionRow.pinned ? 'Unpin Homepage' : 'Pin ke Homepage' }}</button>
        <button type="button" class="w-full text-left px-3 py-2 text-[12px] flex items-center gap-2 hover:bg-[var(--surface-2)] text-[var(--text)]" @click="doAction('download', actionRow)">Download Lampiran</button>
        <button type="button" class="w-full text-left px-3 py-2 text-[12px] flex items-center gap-2 hover:bg-[var(--surface-2)] text-[var(--text)]" @click="doAction('archive', actionRow)">Arsipkan</button>
        <button type="button" class="w-full text-left px-3 py-2 text-[12px] flex items-center gap-2 hover:bg-red-50 text-red-600" @click="doAction('delete', actionRow)">Hapus</button>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth' })
onMounted(() => { document.addEventListener('click', closeActions) })
onUnmounted(() => { document.removeEventListener('click', closeActions) })
const { data, refresh } = await useFetch<any[]>('/api/pengumuman?status=all&limit=200')
const items = computed(() => data.value || [])
const modal = ref<any>(null)
async function reload() { await refresh() }
const loading = ref(false)
const error = ref('')

const jenisOptions = ['Edaran Resmi', 'Jadwal Kegiatan', 'Libur & Cuti', 'Lomba & Seleksi', 'Bantuan Dana', 'Informasi PPID', 'Siaran Pers', 'Informasi Publik']
const search = ref('')
const statusFilter = ref('')
const jenisFilter = ref('')
const prioritasFilter = ref('')
const dariFilter = ref('')
const sampaiFilter = ref('')
const pageSize = ref(10)
const page = ref(1)
const viewMode = ref<'table' | 'card'>('table')

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return items.value.filter((r: any) => {
    const eff = r.effStatus || r.status
    if (statusFilter.value && eff !== statusFilter.value) return false
    if (jenisFilter.value && r.jenis !== jenisFilter.value) return false
    if (prioritasFilter.value && r.prioritas !== prioritasFilter.value) return false
    if (!q) return true
    return [r?.title, r?.nomor, r?.jenis].some((v) => String(v ?? '').toLowerCase().includes(q))
  })
})
const hasActiveFilters = computed(() => !!(search.value || statusFilter.value || jenisFilter.value || prioritasFilter.value))
function clearFilters() { search.value = ''; statusFilter.value = ''; jenisFilter.value = ''; prioritasFilter.value = '' }

const pinnedItems = computed(() => items.value.filter((r: any) => r.pinned))
const expiringSoon = computed(() => items.value.filter((r: any) => (r.effStatus === 'Aktif' || r.status === 'Aktif') && r.daysLeft != null && r.daysLeft <= 7 && !r.permanen))
const totalAttachments = computed(() => items.value.reduce((n, r: any) => n + (Array.isArray(r.attachments) ? r.attachments.length : 0), 0))
function countByStatus(s: string) { return items.value.filter((r: any) => (r.effStatus || r.status) === s).length }
function countByJenis(j: string) { return items.value.filter((r: any) => r.jenis === j).length }

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)))
const paginated = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filtered.value.slice(start, start + pageSize.value)
})
watch([search, statusFilter, jenisFilter, prioritasFilter, pageSize], () => { page.value = 1 })
watch(totalPages, (tp) => { if (page.value > tp) page.value = tp })
function prevPage() { if (page.value > 1) page.value-- }
function nextPage() { if (page.value < totalPages.value) page.value++ }
const pageNumbers = computed(() => {
  const tp = totalPages.value
  if (tp <= 7) return Array.from({ length: tp }, (_, i) => i + 1)
  const cur = page.value
  const set = new Set<number>([1, tp])
  for (let i = Math.max(2, cur - 1); i <= Math.min(tp - 1, cur + 1); i++) set.add(i)
  return Array.from(set).sort((a, b) => a - b)
})

const selected = ref<Set<number>>(new Set())
const allSelected = computed(() => paginated.value.length > 0 && paginated.value.every((r: any) => selected.value.has(r.id)))
const someSelected = computed(() => paginated.value.some((r: any) => selected.value.has(r.id)) && !allSelected.value)
function toggleAll(e: Event) {
  const checked = (e.target as HTMLInputElement).checked
  const next = new Set(selected.value)
  for (const r of paginated.value) { if (checked) next.add(r.id); else next.delete(r.id) }
  selected.value = next
}
function toggleRow(id: number) {
  const next = new Set(selected.value)
  if (next.has(id)) next.delete(id); else next.add(id)
  selected.value = next
}
watch(items, (newItems) => {
  const ids = new Set((newItems || []).map((r: any) => r.id))
  const next = new Set(Array.from(selected.value).filter((id) => ids.has(id)))
  if (next.size !== selected.value.size) selected.value = next
})

const actionRow = ref<any>(null)
const actionRect = ref<{ top: number; bottom: number; left: number; right: number } | null>(null)
const menuHeight = 300
const actionMenuStyle = computed<Record<string, string | number>>(() => {
  const r = actionRect.value
  if (!r) return { display: 'none' } as Record<string, string | number>
  const pad = 8
  let left = r.right - 224
  let top = r.bottom + 4
  if (top + menuHeight + pad > window.innerHeight) top = r.top - menuHeight - 4
  if (left < pad) left = pad
  return { position: 'fixed', left: `${left}px`, top: `${top}px`, width: '224px', zIndex: 9999 }
})
function toggleAction(row: any, e: Event) {
  const btn = (e.currentTarget as HTMLElement)
  if (actionRow.value?.id === row.id) { closeActions(); return }
  actionRow.value = row
  const r = btn.getBoundingClientRect()
  actionRect.value = { top: r.top, bottom: r.bottom, left: r.left, right: r.right }
}
function closeActions() { actionRow.value = null; actionRect.value = null }
function lampiranCount(row: any) { return Array.isArray(row?.attachments) ? row.attachments.length : 0 }
function lampiranSize(row: any) {
  const arr = Array.isArray(row?.attachments) ? row.attachments : []
  const total = arr.reduce((n: number, a: any) => n + (Number(a?.size) || 0), 0)
  if (!total) return ''
  if (total < 1024) return total + ' B'
  if (total < 1024 * 1024) return (total / 1024).toFixed(0) + ' KB'
  return (total / (1024 * 1024)).toFixed(1) + ' MB'
}
function formatTime(input: any) {
  if (!input) return '-'
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return '-'
  return d.toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit' })
}
function jenisBadgeClass(j: string) {
  const m: Record<string, string> = {
    'Edaran Resmi': 'bg-blue-50 text-blue-700 border-blue-200',
    'Jadwal Kegiatan': 'bg-indigo-50 text-indigo-700 border-indigo-200',
    'Libur & Cuti': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Lomba & Seleksi': 'bg-purple-50 text-purple-700 border-purple-200',
    'Bantuan Dana': 'bg-amber-50 text-amber-700 border-amber-200',
    'Informasi PPID': 'bg-slate-100 text-slate-700 border-slate-200',
    'Siaran Pers': 'bg-cyan-50 text-cyan-700 border-cyan-200',
    'Informasi Publik': 'bg-gray-100 text-gray-700 border-gray-200',
  }
  return m[j] || 'bg-gray-100 text-gray-700 border-gray-200'
}
async function doAction(action: string, row: any) {
  closeActions()
  switch (action) {
    case 'preview':
      window.open('/pengumuman/' + (row.slug || row.id), '_blank')
      break
    case 'edit':
      modal?.value?.open(row)
      break
    case 'duplicate':
      try { await $fetch('/api/pengumuman/' + row.id + '/duplikat', { method: 'POST' }); await refresh() } catch (e) {}
      break
    case 'extend':
      try { await $fetch('/api/pengumuman/' + row.id + '/perpanjang', { method: 'PUT', body: { days: 7 } }); await refresh() } catch (e) {}
      break
    case 'pin':
      try { await $fetch('/api/pengumuman/' + row.id, { method: 'PUT', body: { pinned: !row.pinned } }); await refresh() } catch (e) {}
      break
    case 'download':
      if (Array.isArray(row.attachments) && row.attachments.length) { const a = row.attachments[0]; window.open('/api/media/' + a.fileId + '?download=1', '_blank') }
      break
    case 'archive':
      try { await $fetch('/api/pengumuman/' + row.id, { method: 'PUT', body: { status: 'Diarsipkan' } }); await refresh() } catch (e) {}
      break
    case 'delete':
      remove(row.id)
      break
  }
}
const confirmOpen = ref(false)
const confirmIds = ref<number[]>([])
const confirmLoading = ref(false)
const confirmMessage = computed(() => confirmIds.value.length > 1 ? `Hapus ${confirmIds.value.length} pengumuman terpilih? Tindakan ini tidak dapat dibatalkan.` : 'Hapus pengumuman ini? Tindakan ini tidak dapat dibatalkan.')
function remove(id: number) { confirmIds.value = [id]; confirmOpen.value = true }
async function onConfirmDelete() {
  confirmLoading.value = true
  try {
    for (const id of confirmIds.value) await $fetch(`/api/pengumuman/${id}`, { method: 'DELETE' }).catch(() => {})
    const next = new Set(selected.value)
    for (const id of confirmIds.value) next.delete(id)
    selected.value = next
    confirmOpen.value = false
    confirmIds.value = []
    await refresh()
  } finally { confirmLoading.value = false }
}

async function extend(row: any) {
  await $fetch(`/api/pengumuman/${row.id}/perpanjang`, { method: 'PUT', body: { days: 7 } }).catch(() => {})
  await refresh()
}

function statusLabel(s: string) {
  const m: Record<string, string> = { Aktif: 'Aktif', Draft: 'Draft', Scheduled: 'Scheduled', Kadaluarsa: 'Kadaluarsa', Diarsipkan: 'Diarsipkan' }
  return m[s] || s
}
function statusClass(s: string) {
  const m: Record<string, string> = {
    Aktif: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
    Draft: 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-500/10 dark:text-gray-300 dark:border-gray-500/20',
    Scheduled: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
    Kadaluarsa: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
    Diarsipkan: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20',
  }
  return m[s] || 'bg-gray-100 text-gray-700 border-gray-200'
}
function prioridadClass(p: string) {
  const m: Record<string, string> = {
    MENDESAK: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20',
    PENTING: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
    BIASA: 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-500/10 dark:text-gray-300 dark:border-gray-500/20',
  }
  return m[p] || 'bg-gray-100 text-gray-700 border-gray-200'
}
function formatDate(input: any) {
  if (!input) return ''
  const d = new Date(input)
  if (Number.isNaN(d.getTime())) return input
  return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
</script>

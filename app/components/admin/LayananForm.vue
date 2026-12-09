<template>
  <div>
    <div class="mx-auto max-w-4xl space-y-5">
      <AdminFormSection body-class="p-6">
        <textarea
          v-model="form.title"
          required
          rows="2"
          placeholder="Masukkan nama layanan..."
          class="w-full resize-none border-b border-[var(--border)] bg-transparent text-[24px] font-bold leading-tight tracking-tight text-[var(--text)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-blue-500 lg:text-[28px]"
        ></textarea>
        <p :class="[hintClass, 'mt-2']">Nama layanan harus jelas dan singkat, mis. "Legalisir Ijazah".</p>
      </AdminFormSection>

      <AdminFormSection body-class="p-6">
        <AdminFormGrid :columns="2">
          <AdminFormField label="Slug" hint="Terisi otomatis dari judul; bisa diubah manual.">
            <AdminFormInput v-model="form.slug" placeholder="otomatis-dari-judul">
              <template #prefix>
                <span class="text-[12.5px]">/layanan/</span>
              </template>
            </AdminFormInput>
          </AdminFormField>

          <AdminFormField label="Status">
            <AdminFormSelect v-model="form.status">
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </AdminFormSelect>
          </AdminFormField>

          <AdminFormField label="Deskripsi Singkat" class="md:col-span-2">
            <AdminFormTextarea
              v-model="form.description"
              :rows="2"
              placeholder="Ringkasan layanan untuk kartu di halaman publik..."
            />
          </AdminFormField>
        </AdminFormGrid>
      </AdminFormSection>

      <!-- Tampilan: ikon set atau gambar upload -->
      <AdminFormSection
        title="Ikon / Gambar"
        description="Pilih ikon bawaan, atau unggah gambar untuk menggantikannya."
      >
        <div class="flex flex-wrap gap-2">
          <AdminFormButton
            v-for="ic in layananIcons"
            :key="ic.name"
            variant="secondary"
            size-class="h-11 w-11 px-0"
            :class="!form.iconImageId && form.icon === ic.name
              ? 'border-blue-600 bg-blue-50 text-blue-600 ring-2 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-400'
              : 'text-[var(--text-secondary)]'"
            :title="ic.label"
            :aria-pressed="!form.iconImageId && form.icon === ic.name"
            @click="pickIcon(ic.name)"
          >
            <LayananIcon :name="ic.name" class="h-5 w-5" />
          </AdminFormButton>
        </div>

        <div v-if="form.iconImageId" class="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3">
          <img :src="`/api/media/${form.iconImageId}`" alt="Gambar layanan" class="h-12 w-12 rounded-lg border border-[var(--border)] object-cover">
          <span class="flex-1 truncate text-[12.5px] text-[var(--text-secondary)]">Gambar terpasang</span>
          <AdminFormButton variant="ghost" size="sm" class="text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10" @click="clearImage">
            Hapus gambar
          </AdminFormButton>
        </div>
        <div v-else>
          <AdminFormUpload
            v-model="iconFiles"
            accept="image/*"
            :max-size-mb="5"
            :show-existing="false"
            drop-label="Unggah gambar"
            hint="JPG/PNG, maks 5MB"
            @uploaded="onIconUploaded"
            @error="iconError = $event"
          />
          <p v-if="iconError" :class="errorClass" role="alert">{{ iconError }}</p>
        </div>
      </AdminFormSection>

      <AdminFormSection title="Konten">
        <AdminFormRichText
          v-model="form.content"
          preset="basic"
          :min-height="280"
          placeholder="Tulis konten layanan di sini..."
        />
      </AdminFormSection>

      <AdminFormSection
        title="Persyaratan"
        description="Satu baris untuk satu poin persyaratan."
      >
        <AdminFormTextarea
          v-model="form.requirements"
          :rows="5"
          placeholder="Fotokopi KTP&#10;Ijazah asli&#10;Surat permohonan"
        />
      </AdminFormSection>

      <AdminFormSection
        title="Prosedur / Alur Layanan"
        description="Urutkan langkah-langkah pengajuan layanan."
      >
        <template #actions>
          <AdminFormButton variant="secondary" size="sm" @click="addStep">+ Langkah</AdminFormButton>
        </template>

        <p v-if="!form.procedure.length" class="rounded-xl border border-dashed border-[var(--border)] py-3 text-center text-[12.5px] text-[var(--text-muted)]">
          Belum ada langkah.
        </p>

        <div v-for="(step, idx) in form.procedure" :key="idx" class="flex items-start gap-2">
          <span class="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[12px] font-bold text-white">{{ idx + 1 }}</span>
          <div class="flex-1 space-y-1.5">
            <AdminFormInput v-model="step.title" placeholder="Judul langkah" />
            <AdminFormTextarea v-model="step.description" :rows="2" placeholder="Penjelasan langkah (opsional)" />
          </div>
          <div class="mt-1 flex flex-col gap-1">
            <AdminFormButton variant="secondary" size-class="h-7 w-7 px-0" :disabled="idx === 0" aria-label="Naik" @click="moveStep(idx, -1)">↑</AdminFormButton>
            <AdminFormButton variant="secondary" size-class="h-7 w-7 px-0" :disabled="idx === form.procedure.length - 1" aria-label="Turun" @click="moveStep(idx, 1)">↓</AdminFormButton>
            <AdminFormButton
              variant="secondary"
              size-class="h-7 w-7 px-0"
              class="border-red-200 text-red-500 hover:bg-red-50 dark:border-red-500/20 dark:hover:bg-red-500/10"
              aria-label="Hapus"
              @click="removeStep(idx)"
            >
              ×
            </AdminFormButton>
          </div>
        </div>
      </AdminFormSection>

      <AdminFormSection body-class="p-6">
        <AdminFormGrid :columns="3">
          <AdminFormField label="Waktu Layanan">
            <AdminFormInput v-model="form.serviceTime" placeholder="mis. 3 hari kerja" />
          </AdminFormField>
          <AdminFormField label="Biaya">
            <AdminFormInput v-model="form.cost" placeholder="mis. Gratis" />
          </AdminFormField>
          <AdminFormField label="Kontak / Unit">
            <AdminFormInput v-model="form.contact" placeholder="mis. Loket Layanan" />
          </AdminFormField>
          <AdminFormField label="Urutan Tampil" hint="Angka kecil tampil lebih dulu." class="md:col-span-3">
            <div class="max-w-32"><AdminFormInput v-model.number="form.order" type="number" min="0" /></div>
          </AdminFormField>
        </AdminFormGrid>
      </AdminFormSection>

      <AdminFormSection
        title="Lampiran / Formulir"
        description="PDF, Word, Excel, PowerPoint, ZIP, dsb. Maks. 5 file, 10MB/file."
      >
        <div v-if="persistedAttachments.length" class="space-y-2">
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
          accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.rar"
          :max-size-mb="10"
          multiple
          :max-files="5"
          drop-label="Pilih file"
          hint="Maks. 5 file, 10MB/file"
          :show-existing="false"
          @error="attachmentError = $event"
        />
        <p v-if="attachmentError" :class="errorClass" role="alert">{{ attachmentError }}</p>
      </AdminFormSection>

      <AdminFormSection
        title="Detail Publik"
        description="Informasi yang tampil di kartu dan sidebar halaman publik layanan."
      >
        <AdminFormGrid :columns="3">
          <AdminFormField label="Kategori">
            <AdminFormInput v-model="form.meta.category" list="layanan-kategori-options" placeholder="mis. Legalisir &amp; Dokumen" />
            <datalist id="layanan-kategori-options">
              <option value="Legalisir &amp; Dokumen" />
              <option value="Perizinan Sekolah" />
              <option value="Mutasi &amp; Pindah" />
              <option value="Pengaduan &amp; Informasi" />
              <option value="Beasiswa" />
            </datalist>
          </AdminFormField>
          <AdminFormField label="Badge Kartu">
            <AdminFormInput v-model="form.meta.badge" placeholder="mis. GRATIS" />
          </AdminFormField>
          <AdminFormField label="Metode">
            <AdminFormInput v-model="form.meta.method" placeholder="mis. Online &amp; Offline" />
          </AdminFormField>
          <AdminFormField label="Jam Layanan">
            <AdminFormInput v-model="form.meta.hours" placeholder="mis. 07:30-15:30 WITA" />
          </AdminFormField>
          <AdminFormField label="Lokasi">
            <AdminFormInput v-model="form.meta.location" placeholder="mis. Kupang &amp; Online" />
          </AdminFormField>
          <AdminFormField label="URL Pengajuan">
            <AdminFormInput v-model="form.meta.applyUrl" type="url" placeholder="https://..." />
          </AdminFormField>
          <AdminFormField label="Pemohon (cadangan)" hint="Angka nyata dihitung dari permohonan yang masuk.">
            <AdminFormInput v-model.number="form.meta.applicants" type="number" min="0" />
          </AdminFormField>
          <div class="md:col-span-3"><AdminFormCheckbox v-model="form.meta.featured" label="Tandai sebagai layanan unggulan" /></div>
        </AdminFormGrid>

        <AdminFormGrid :columns="2" class="mt-4">
          <AdminFormField label="Manfaat" hint="Satu baris untuk satu manfaat.">
            <AdminFormTextarea
              v-model="form.meta.benefitsText"
              :rows="4"
              placeholder="Proses cepat 1-3 hari kerja&#10;Gratis tanpa pungutan liar"
            />
          </AdminFormField>
          <AdminFormField label="Untuk Siapa" hint="Satu baris untuk satu sasaran pengguna.">
            <AdminFormTextarea
              v-model="form.meta.audienceText"
              :rows="4"
              placeholder="Alumni SMA/SMK/SLB negeri dan swasta&#10;Orang tua/wali siswa"
            />
          </AdminFormField>
        </AdminFormGrid>
      </AdminFormSection>

      <AdminFormSection
        title="Dasar Hukum"
        description="Tampil sebagai chip di bawah deskripsi layanan."
      >
        <template #actions>
          <AdminFormButton variant="secondary" size="sm" @click="addLink('legalBasis')">+ Dasar hukum</AdminFormButton>
        </template>

        <p v-if="!form.meta.legalBasis.length" class="rounded-xl border border-dashed border-[var(--border)] py-3 text-center text-[12.5px] text-[var(--text-muted)]">
          Belum ada dasar hukum.
        </p>

        <div v-for="(item, idx) in form.meta.legalBasis" :key="'legal-' + idx" class="flex items-center gap-2">
          <div class="flex-1"><AdminFormInput v-model="item.label" placeholder="mis. Permendikbud No. 29/2014" /></div>
          <div class="w-48"><AdminFormInput v-model="item.url" type="url" placeholder="URL (opsional)" /></div>
          <AdminFormButton
            variant="secondary"
            size="sm"
            size-class="h-9 w-9 px-0"
            class="border-red-200 text-red-500 hover:bg-red-50 dark:border-red-500/20 dark:hover:bg-red-500/10"
            aria-label="Hapus"
            @click="form.meta.legalBasis.splice(idx, 1)"
          >
            ×
          </AdminFormButton>
        </div>
      </AdminFormSection>

      <AdminFormSection
        title="Dokumen Terkait"
        description="Tautan referensi tambahan di sidebar halaman publik."
      >
        <template #actions>
          <AdminFormButton variant="secondary" size="sm" @click="addLink('documents')">+ Dokumen</AdminFormButton>
        </template>

        <p v-if="!form.meta.documents.length" class="rounded-xl border border-dashed border-[var(--border)] py-3 text-center text-[12.5px] text-[var(--text-muted)]">
          Belum ada dokumen terkait.
        </p>

        <div v-for="(item, idx) in form.meta.documents" :key="'doc-' + idx" class="flex items-center gap-2">
          <div class="flex-1"><AdminFormInput v-model="item.label" placeholder="mis. SOP Layanan Disdikbud 2024" /></div>
          <div class="w-48"><AdminFormInput v-model="item.url" type="url" placeholder="URL (opsional)" /></div>
          <AdminFormButton
            variant="secondary"
            size="sm"
            size-class="h-9 w-9 px-0"
            class="border-red-200 text-red-500 hover:bg-red-50 dark:border-red-500/20 dark:hover:bg-red-500/10"
            aria-label="Hapus"
            @click="form.meta.documents.splice(idx, 1)"
          >
            ×
          </AdminFormButton>
        </div>
      </AdminFormSection>

      <AdminFormSection title="Kontak Petugas">
        <AdminFormGrid :columns="2">
          <AdminFormField label="Nama">
            <AdminFormInput v-model="form.meta.contact.name" placeholder="mis. Anastasia B. S.Pd" />
          </AdminFormField>
          <AdminFormField label="Jabatan">
            <AdminFormInput v-model="form.meta.contact.role" placeholder="mis. Verifikator Legalisir" />
          </AdminFormField>
          <AdminFormField label="WhatsApp">
            <AdminFormInput v-model="form.meta.contact.phone" type="tel" placeholder="0812xxxxxxx" />
          </AdminFormField>
          <AdminFormField label="Email">
            <AdminFormInput v-model="form.meta.contact.email" type="email" placeholder="petugas@nttprov.go.id" />
          </AdminFormField>
        </AdminFormGrid>
      </AdminFormSection>

      <div v-if="error" class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400" role="alert">
        {{ error }}
      </div>

      <!-- Preview -->
      <div v-if="previewOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" @click.self="previewOpen = false">
        <div class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xl">
          <div class="sticky top-0 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-6 py-3">
            <span class="text-[13px] font-semibold text-[var(--text-secondary)]">Pratinjau Layanan</span>
            <AdminFormButton variant="ghost" size="sm" @click="previewOpen = false">Tutup</AdminFormButton>
          </div>
          <div class="p-6">
            <div class="mb-4 flex items-center gap-3">
              <div class="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                <img v-if="form.iconImageId" :src="`/api/media/${form.iconImageId}`" alt="" class="h-full w-full object-cover">
                <LayananIcon v-else :name="form.icon" class="h-6 w-6" />
              </div>
              <div>
                <h1 class="text-[22px] font-bold leading-tight tracking-tight text-[var(--text)]">{{ form.title || 'Judul belum diisi' }}</h1>
                <p class="text-[13px] text-[var(--text-secondary)]">{{ form.description }}</p>
              </div>
            </div>

            <div class="mb-4 flex flex-wrap gap-2 text-[12px]">
              <span v-if="form.serviceTime" class="rounded-lg bg-[var(--surface-2)] px-2 py-1 text-[var(--text-secondary)]">Waktu: {{ form.serviceTime }}</span>
              <span v-if="form.cost" class="rounded-lg bg-[var(--surface-2)] px-2 py-1 text-[var(--text-secondary)]">Biaya: {{ form.cost }}</span>
              <span v-if="form.contact" class="rounded-lg bg-[var(--surface-2)] px-2 py-1 text-[var(--text-secondary)]">Kontak: {{ form.contact }}</span>
            </div>

            <div class="prose-content text-[var(--text)]" v-html="form.content || '<p>Konten belum diisi.</p>'"></div>

            <div v-if="requirementList.length" class="mt-6">
              <h2 class="mb-2 text-[14px] font-semibold text-[var(--text)]">Persyaratan</h2>
              <ul class="space-y-1.5">
                <li v-for="(r, i) in requirementList" :key="i" class="flex items-start gap-2 text-[13px] text-[var(--text)]">
                  <span class="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">✓</span>
                  <span>{{ r }}</span>
                </li>
              </ul>
            </div>

            <div v-if="form.procedure.length" class="mt-6">
              <h2 class="mb-2 text-[14px] font-semibold text-[var(--text)]">Prosedur</h2>
              <ol class="space-y-2">
                <li v-for="(s, i) in form.procedure" :key="i" class="flex items-start gap-2 text-[13px]">
                  <span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">{{ i + 1 }}</span>
                  <div>
                    <p class="font-medium text-[var(--text)]">{{ s.title }}</p>
                    <p v-if="s.description" class="text-[var(--text-secondary)]">{{ s.description }}</p>
                  </div>
                </li>
              </ol>
            </div>

            <div v-if="previewAttachments.length" class="mt-6 border-t border-[var(--border)] pt-4">
              <h2 class="mb-2 text-[14px] font-semibold text-[var(--text)]">Lampiran</h2>
              <ul class="space-y-1.5">
                <li v-for="a in previewAttachments" :key="a.fileId">
                  <span class="flex items-center gap-2 text-[13px] text-blue-600">
                    <svg class="h-4 w-4 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                    <span class="truncate">{{ a.name }}</span>
                    <span v-if="a.size" class="shrink-0 text-[var(--text-muted)]">{{ formatFileSize(a.size) }}</span>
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
import { layananIcons } from '#shared/utils/layanan-icons'
import { errorClass, hintClass } from '~/utils/form-styles'
import type { UploadedFile } from '~/utils/form-styles'
import { formatFileSize } from '~/utils/file-size'

const props = withDefaults(defineProps<{
  initial?: any
  loading?: boolean
  error?: string
  canDelete?: boolean
}>(), { initial: () => ({}), loading: false, error: '', canDelete: false })

const emit = defineEmits<{ (e: 'submit', payload: any): void; (e: 'delete'): void }>()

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

// Unggah gambar ikon memakai komponen bersama; hasilnya hanya id media.
const iconFiles = ref<UploadedFile[]>([])
const iconError = ref('')

function onIconUploaded(files: UploadedFile[]) {
  const first = files[0]
  if (!first?.id) return
  form.iconImageId = String(first.id)
  iconError.value = ''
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
const attachments = ref<UploadedFile[]>([])
const persistedAttachments = ref<Attachment[]>([])
const removedAttachmentIds = ref<Set<number>>(new Set())
const attachmentError = ref('')

const previewAttachments = computed(() => [
  ...persistedAttachments.value.filter((a) => !removedAttachmentIds.value.has(a.id ?? -1)),
  ...attachments.value.map(a => ({ fileId: String(a.id), name: a.name, size: a.size })),
])

function removeAttachmentPersisted(a: Attachment) {
  if (a.id) removedAttachmentIds.value.add(a.id)
  persistedAttachments.value = persistedAttachments.value.filter((x) => x.fileId !== a.fileId)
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

function submitWith(status: string) {
  form.status = status
  emit('submit', {
    ...form,
    meta: buildMeta(),
    procedure: form.procedure.filter((s) => s.title.trim()),
    attachments: [
      ...persistedAttachments.value
        .filter((a) => !removedAttachmentIds.value.has(a.id ?? -1))
        .map((a) => ({ fileId: a.fileId, name: a.name, size: a.size, mimeType: a.mimeType })),
      ...attachments.value.map((a) => ({
        fileId: String(a.id),
        name: a.name,
        size: a.size,
        mimeType: a.mimeType,
      })),
    ],
  })
}
function openPreview() { previewOpen.value = true }

defineExpose({ submitWith, openPreview })
</script>

import { sqliteTable, text, integer, primaryKey, uniqueIndex } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name').notNull(),
  role: text('role').notNull().default('editor'), // superadmin | admin | editor | penulis
  bidang: text('bidang'),
  status: text('status').notNull().default('Aktif'), // Aktif | Nonaktif | Pending | Diblokir
  hp: text('hp'),
  jabatan: text('jabatan'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const kategori = sqliteTable('kategori', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  color: text('color').default('#2563eb'),
  icon: text('icon').default('tag'),
  order: integer('order').default(0),
  status: text('status').default('Aktif'), // Aktif | Arsip
  headerImageId: text('header_image_id'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const berita = sqliteTable('berita', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  excerpt: text('excerpt'),
  content: text('content').notNull(),
  coverImageId: text('cover_image_id'), // google drive file id
  categoryId: integer('category_id').references(() => kategori.id),
  status: text('status').notNull().default('draft'), // draft | pending | published
  authorId: integer('author_id').references(() => users.id),
  bidang: text('bidang'),
  publishedAt: text('published_at'),
  tags: text('tags'), // comma separated
  isHeadline: integer('is_headline', { mode: 'boolean' }).notNull().default(false),
  allowComments: integer('allow_comments', { mode: 'boolean' }).notNull().default(true),
  visibility: text('visibility').notNull().default('public'), // public | private | password
  passwordHash: text('password_hash'), // bcrypt, hanya dipakai saat visibility = 'password'
  template: text('template').notNull().default('default'), // default | full-width | no-sidebar
  attachmentId: text('attachment_id'), // google drive file id (pdf)
  source: text('source'),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  focusKeyword: text('focus_keyword'),
  scheduledAt: text('scheduled_at'),
  views: integer('views').notNull().default(0),
  breakingNews: integer('breaking_news', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const beritaLampiran = sqliteTable('berita_lampiran', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  beritaId: integer('berita_id').notNull().references(() => berita.id, { onDelete: 'cascade' }),
  fileId: text('file_id').notNull(),
  name: text('name'),
  size: integer('size'),
  mimeType: text('mime_type'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const beritaGaleri = sqliteTable('berita_galeri', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  beritaId: integer('berita_id').notNull().references(() => berita.id, { onDelete: 'cascade' }),
  fileId: text('file_id').notNull(),
  name: text('name'),
  size: integer('size'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const beritaKategori = sqliteTable('berita_kategori', {
  beritaId: integer('berita_id').notNull().references(() => berita.id, { onDelete: 'cascade' }),
  kategoriId: integer('kategori_id').notNull().references(() => kategori.id, { onDelete: 'cascade' }),
}, (t) => ({
  pk: primaryKey({ columns: [t.beritaId, t.kategoriId] }),
}))

export const beritaViewLog = sqliteTable('berita_view_log', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  beritaId: integer('berita_id').notNull().references(() => berita.id, { onDelete: 'cascade' }),
  viewedAt: text('viewed_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const pageViews = sqliteTable('page_views', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  path: text('path').notNull(),
  ip: text('ip'),
  userAgent: text('user_agent'),
  referrer: text('referrer'),
  device: text('device'),
  browser: text('browser'),
  country: text('country'),
  city: text('city'),
  duration: integer('duration'),
  bounced: integer('bounced', { mode: 'boolean' }),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const pengumuman = sqliteTable('pengumuman', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug'),
  title: text('title').notNull(),
  content: text('content').notNull(),
  status: text('status').notNull().default('Draft'), // Draft | Aktif | Scheduled | Kadaluarsa | Diarsipkan
  jenis: text('jenis').notNull().default('Informasi Publik'), // Edaran Resmi | Jadwal Kegiatan | Libur & Cuti | Lomba & Seleksi | Bantuan Dana | Informasi PPID | Siaran Pers | Informasi Publik
  prioritas: text('prioritas').notNull().default('BIASA'), // BIASA | PENTING | MENDESAK
  nomor: text('nomor'),
  masaDari: text('masa_dari'),
  masaSampai: text('masa_sampai'),
  permanen: integer('permanen', { mode: 'boolean' }).notNull().default(false),
  countdown: integer('countdown', { mode: 'boolean' }).notNull().default(false),
  pinned: integer('pinned', { mode: 'boolean' }).notNull().default(false),
  penandatangan: text('penandatangan'),
  jabatan: text('jabatan'),
  tampilHomepage: integer('tampil_homepage', { mode: 'boolean' }).notNull().default(true),
  tampilHalaman: integer('tampil_halaman', { mode: 'boolean' }).notNull().default(true),
  kirimEmail: integer('kirim_email', { mode: 'boolean' }).notNull().default(false),
  views: integer('views').notNull().default(0),
  publishedAt: text('published_at'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const pengumumanLampiran = sqliteTable('pengumuman_lampiran', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  pengumumanId: integer('pengumuman_id').notNull().references(() => pengumuman.id, { onDelete: 'cascade' }),
  fileId: text('file_id').notNull(),
  name: text('name'),
  size: integer('size'),
  mimeType: text('mime_type'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const layanan = sqliteTable('layanan', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  description: text('description'),
  content: text('content'),
  icon: text('icon'), // nama ikon dari set kurasi
  iconImageId: text('icon_image_id'), // google drive file id (gambar)
  status: text('status').notNull().default('draft'), // draft | published
  requirements: text('requirements'), // satu baris = satu poin
  procedure: text('procedure'), // JSON string [{ title, description }]
  serviceTime: text('service_time'),
  cost: text('cost'),
  contact: text('contact'),
  meta: text('meta'), // JSON string: kategori, rating, manfaat, kontak petugas, dll
  order: integer('order').default(0),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const layananLampiran = sqliteTable('layanan_lampiran', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  layananId: integer('layanan_id').notNull().references(() => layanan.id, { onDelete: 'cascade' }),
  fileId: text('file_id').notNull(),
  name: text('name'),
  size: integer('size'),
  mimeType: text('mime_type'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const ajuanLayanan = sqliteTable('ajuan_layanan', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  layananId: integer('layanan_id').notNull().references(() => layanan.id, { onDelete: 'cascade' }),
  ticketNo: text('ticket_no').notNull().unique(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  identityNo: text('identity_no'),
  message: text('message'),
  status: text('status').notNull().default('baru'), // baru | diproses | selesai | ditolak
  note: text('note'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const ajuanLayananLampiran = sqliteTable('ajuan_layanan_lampiran', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  ajuanId: integer('ajuan_id').notNull().references(() => ajuanLayanan.id, { onDelete: 'cascade' }),
  fileId: text('file_id').notNull(),
  name: text('name'),
  size: integer('size'),
  mimeType: text('mime_type'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const layananUlasan = sqliteTable('layanan_ulasan', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  layananId: integer('layanan_id').notNull().references(() => layanan.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  email: text('email'),
  rating: integer('rating').notNull().default(5), // 1..5
  comment: text('comment'),
  status: text('status').notNull().default('pending'), // pending | approved | rejected
  ip: text('ip'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const pengaduan = sqliteTable('pengaduan', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  ticketNo: text('ticket_no').notNull().unique(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('baru'), // baru | diproses | selesai | ditolak
  response: text('response'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const galeriAlbums = sqliteTable('galeri_albums', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  description: text('description'),
  coverImageId: text('cover_image_id'),
  status: text('status').default('aktif'), // aktif | pending | arsip
  bidang: text('bidang'),
  createdBy: integer('created_by').references(() => users.id),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at'),
})

export const galeriFotos = sqliteTable('galeri_fotos', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  albumId: integer('album_id').references(() => galeriAlbums.id),
  driveFileId: text('drive_file_id').notNull(),
  title: text('title'),
  caption: text('caption'),
  description: text('description'),
  altText: text('alt_text'),
  photographer: text('photographer'),
  photoDate: text('photo_date'),
  tags: text('tags'),
  views: integer('views').default(0),
  status: text('status').default('aktif'), // aktif | pending | arsip
  bidang: text('bidang'),
  createdBy: integer('created_by').references(() => users.id),
  showInGallery: integer('show_in_gallery', { mode: 'boolean' }).default(true),
  showInSlider: integer('show_in_slider', { mode: 'boolean' }).default(false),
  isCover: integer('is_cover', { mode: 'boolean' }).default(false),
  slug: text('slug'),
  size: integer('size'),
  mimeType: text('mime_type'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at'),
})

export const agenda = sqliteTable('agenda', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  description: text('description'),
  location: text('location'),
  startAt: text('start_at').notNull(),
  endAt: text('end_at'),
  category: text('category'),
  status: text('status').default('terjadwal'),
  priority: text('priority').default('biasa'),
  organizer: text('organizer'),
  participants: integer('participants'),
  color: text('color'),
  reminder: text('reminder'),
  timezone: text('timezone').default('WITA'),
  linkOnline: text('link_online'),
  mapsLink: text('maps_link'),
  attachmentDriveId: text('attachment_drive_id'),
  budget: text('budget'),
  showInSlider: integer('show_in_slider', { mode: 'boolean' }).default(false),
  showInPublic: integer('show_in_public', { mode: 'boolean' }).default(true),
  checklist: text('checklist'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const downloads = sqliteTable('downloads', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  description: text('description'),
  category: text('category'),
  tags: text('tags'),
  driveFileId: text('drive_file_id').notNull(),
  fileName: text('file_name'),
  mimeType: text('mime_type'),
  size: integer('size'),
  downloadsCount: integer('downloads_count').default(0),
  status: text('status').default('aktif'),
  uploadedBy: text('uploaded_by'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at'),
})

export const faq = sqliteTable('faq', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  question: text('question').notNull(),
  answer: text('answer').notNull(),
  category: text('category').default('Umum'),
  tags: text('tags'), // comma-separated
  active: integer('active', { mode: 'boolean' }).default(true),
  views: integer('views').default(0),
  showHomepage: integer('show_homepage', { mode: 'boolean' }).default(false),
  link: text('link'),
  author: text('author'),
  order: integer('order').default(0),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at'),
})

export const ppidDokumen = sqliteTable('ppid_dokumen', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  kategori: text('kategori').notNull(), // berkala | serta-merta | setiap-saat | pengadaan
  grup: text('grup'), // "RENCANA KERJA", "INFORMASI KEUANGAN", dst
  subGrup: text('sub_grup'), // unit kerja / label kolom
  title: text('title').notNull(),
  description: text('description'),
  tahun: text('tahun'),
  driveFileId: text('drive_file_id'),
  fileName: text('file_name'),
  mimeType: text('mime_type'),
  fileSize: integer('file_size'),
  externalUrl: text('external_url'), // tautan luar bila dokumen bukan di Drive
  order: integer('order').default(0),
  status: text('status').notNull().default('published'), // draft | published
  downloadsCount: integer('downloads_count').notNull().default(0),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const ppidLampiran = sqliteTable('ppid_lampiran', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  ppidDokumenId: integer('ppid_dokumen_id').notNull().references(() => ppidDokumen.id, { onDelete: 'cascade' }),
  fileId: text('file_id').notNull(),
  name: text('name'),
  size: integer('size'),
  mimeType: text('mime_type'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const ppidPermohonan = sqliteTable('ppid_permohonan', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  ticketNo: text('ticket_no').notNull().unique(),
  jenis: text('jenis').notNull().default('permohonan'), // permohonan | pengaduan | bantuan
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  identityNo: text('identity_no'),
  alamat: text('alamat'),
  rincian: text('rincian').notNull(),
  tujuan: text('tujuan'),
  caraPeroleh: text('cara_peroleh'), // salinan digital | cetak | ...
  status: text('status').notNull().default('baru'), // baru | diproses | selesai | ditolak
  note: text('note'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const profil = sqliteTable('profil', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  key: text('key').notNull().unique(), // visi, misi, sejarah, struktur, tugas_fungsi
  value: text('value'),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const komentar = sqliteTable('komentar', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  beritaId: integer('berita_id').notNull().references(() => berita.id, { onDelete: 'cascade' }),
  parentId: integer('parent_id'),
  authorName: text('author_name').notNull(),
  authorEmail: text('author_email'),
  content: text('content').notNull(),
  status: text('status').notNull().default('approved'),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const settings = sqliteTable('settings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  key: text('key').notNull().unique(),
  value: text('value'),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const slider = sqliteTable('slider', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  description: text('description'),
  imageId: text('image_id').notNull(),
  altText: text('alt_text'),
  overlay: integer('overlay').notNull().default(40), // 0..70
  animationType: text('animation_type').notNull().default('fade'), // fade | slide | zoom | none
  animationDuration: integer('animation_duration').notNull().default(600), // ms
  textPosition: text('text_position').notNull().default('left'), // left | center | right
  linkUrl: text('link_url'),
  linkNewTab: integer('link_new_tab', { mode: 'boolean' }).notNull().default(false),
  buttonText: text('button_text').notNull().default('Lihat Selengkapnya'),
  badge: text('badge'),
  metaDate: text('meta_date'),
  metaLocation: text('meta_location'),
  secondaryText: text('secondary_text'),
  secondaryUrl: text('secondary_url'),
  order: integer('order').notNull().default(0),
  active: integer('active', { mode: 'boolean' }).notNull().default(true),
  clicks: integer('clicks').notNull().default(0),
  scheduleAlways: integer('schedule_always', { mode: 'boolean' }).notNull().default(true),
  scheduleStart: text('schedule_start'),
  scheduleEnd: text('schedule_end'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const newsletterSubscribers = sqliteTable('newsletter_subscribers', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  name: text('name'),
  status: text('status').notNull().default('aktif'), // aktif | berhenti
  source: text('source').default('website'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

/**
 * Terjemahan konten per entitas (saat ini hanya locale `en`).
 *
 * Tabel konten aslinya tetap berbahasa Indonesia; baris di sini menimpa
 * field tertentu saat halaman dibuka dalam bahasa Inggris.
 * `entityId` disimpan sebagai teks: id numerik untuk tabel konten, atau
 * key untuk `settings`/`profil` (mis. "misi", "home_stats_json").
 */
export const translations = sqliteTable('translations', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  entity: text('entity').notNull(),
  entityId: text('entity_id').notNull(),
  field: text('field').notNull(),
  locale: text('locale').notNull().default('en'),
  value: text('value'),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
}, (t) => [
  uniqueIndex('translations_entity_id_field_locale_idx').on(t.entity, t.entityId, t.field, t.locale),
])

export const profilHistory = sqliteTable('profil_history', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').references(() => users.id),
  userName: text('user_name').notNull(),
  userInitials: text('user_initials').notNull(),
  action: text('action').notNull(),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const activityLogs = sqliteTable('activity_logs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').references(() => users.id),
  userName: text('user_name').notNull(),
  userRole: text('user_role'),
  aksi: text('aksi').notNull(), // login | logout | create | update | delete | publish | lainnya
  modul: text('modul').notNull(), // berita | galeri | layanan | pengumuman | agenda | unduhan | komentar | pengguna | pengaturan | auth | sistem
  description: text('description'),
  entityType: text('entity_type'),
  entityId: text('entity_id'),
  ip: text('ip'),
  userAgent: text('user_agent'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

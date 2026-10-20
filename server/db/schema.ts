import { sqliteTable, text, integer, primaryKey } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name').notNull(),
  role: text('role').notNull().default('editor'), // superadmin | admin | editor
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const kategori = sqliteTable('kategori', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nameId: text('name_id').notNull(),
  nameEn: text('name_en'),
  slug: text('slug').notNull().unique(),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const berita = sqliteTable('berita', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  titleId: text('title_id').notNull(),
  titleEn: text('title_en'),
  excerptId: text('excerpt_id'),
  excerptEn: text('excerpt_en'),
  contentId: text('content_id').notNull(),
  contentEn: text('content_en'),
  coverImageId: text('cover_image_id'), // google drive file id
  categoryId: integer('category_id').references(() => kategori.id),
  status: text('status').notNull().default('draft'), // draft | published
  authorId: integer('author_id').references(() => users.id),
  publishedAt: text('published_at'),
  tags: text('tags'), // comma separated
  isHeadline: integer('is_headline', { mode: 'boolean' }).notNull().default(false),
  allowComments: integer('allow_comments', { mode: 'boolean' }).notNull().default(true),
  visibility: text('visibility').notNull().default('public'), // public | private | password
  template: text('template').notNull().default('default'), // default | full-width | no-sidebar
  attachmentId: text('attachment_id'), // google drive file id (pdf)
  source: text('source'),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  focusKeyword: text('focus_keyword'),
  scheduledAt: text('scheduled_at'),
  breakingNews: integer('breaking_news', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const beritaKategori = sqliteTable('berita_kategori', {
  beritaId: integer('berita_id').notNull().references(() => berita.id, { onDelete: 'cascade' }),
  kategoriId: integer('kategori_id').notNull().references(() => kategori.id, { onDelete: 'cascade' }),
}, (t) => ({
  pk: primaryKey({ columns: [t.beritaId, t.kategoriId] }),
}))

export const pengumuman = sqliteTable('pengumuman', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  titleId: text('title_id').notNull(),
  titleEn: text('title_en'),
  contentId: text('content_id').notNull(),
  contentEn: text('content_en'),
  status: text('status').notNull().default('draft'),
  publishedAt: text('published_at'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const layanan = sqliteTable('layanan', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  titleId: text('title_id').notNull(),
  titleEn: text('title_en'),
  descriptionId: text('description_id'),
  descriptionEn: text('description_en'),
  contentId: text('content_id'),
  contentEn: text('content_en'),
  icon: text('icon'),
  order: integer('order').default(0),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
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
  titleId: text('title_id').notNull(),
  titleEn: text('title_en'),
  descriptionId: text('description_id'),
  coverImageId: text('cover_image_id'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const galeriFotos = sqliteTable('galeri_fotos', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  albumId: integer('album_id').references(() => galeriAlbums.id),
  driveFileId: text('drive_file_id').notNull(),
  captionId: text('caption_id'),
  captionEn: text('caption_en'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const agenda = sqliteTable('agenda', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  titleId: text('title_id').notNull(),
  titleEn: text('title_en'),
  descriptionId: text('description_id'),
  descriptionEn: text('description_en'),
  location: text('location'),
  startAt: text('start_at').notNull(),
  endAt: text('end_at'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const downloads = sqliteTable('downloads', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  titleId: text('title_id').notNull(),
  titleEn: text('title_en'),
  category: text('category'),
  driveFileId: text('drive_file_id').notNull(),
  fileName: text('file_name'),
  mimeType: text('mime_type'),
  size: integer('size'),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const faq = sqliteTable('faq', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  questionId: text('question_id').notNull(),
  questionEn: text('question_en'),
  answerId: text('answer_id').notNull(),
  answerEn: text('answer_en'),
  order: integer('order').default(0),
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const profil = sqliteTable('profil', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  key: text('key').notNull().unique(), // visi, misi, sejarah, struktur, tugas_fungsi
  valueId: text('value_id'),
  valueEn: text('value_en'),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

export const settings = sqliteTable('settings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  key: text('key').notNull().unique(),
  value: text('value'),
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
})

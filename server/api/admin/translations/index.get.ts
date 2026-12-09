import { getTranslationMap, TRANSLATABLE_FIELDS } from '../../../utils/i18n-content'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  const query = getQuery(event)
  const entity = String(query.entity || '').trim()
  const entityId = String(query.id || '').trim()
  const fields = TRANSLATABLE_FIELDS[entity]
  if (!fields) throw createError({ statusCode: 400, statusMessage: 'Entity tidak dikenal' })
  if (!entityId) throw createError({ statusCode: 400, statusMessage: 'id wajib diisi' })

  const values = await getTranslationMap(entity, entityId, 'en')
  return { entity, entityId, locale: 'en', fields, values }
})
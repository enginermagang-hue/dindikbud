import { getDriveStorageQuota } from '../../utils/drive'

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  if (!session?.user) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

  try {
    const quota = await getDriveStorageQuota()
    const limit = quota?.limit != null ? Number(quota.limit) : null
    const usage = quota?.usage != null ? Number(quota.usage) : null
    const usageInDrive = quota?.usageInDrive != null ? Number(quota.usageInDrive) : null
    const usageInTrash = (quota as any)?.usageInTrash != null ? Number((quota as any).usageInTrash) : ((quota as any)?.usageInDriveTrash != null ? Number((quota as any).usageInDriveTrash) : null)
    const free = limit != null && usage != null ? limit - usage : null
    const percent = limit != null && usage != null && limit > 0 ? (usage / limit) * 100 : null

    return {
      source: limit != null ? 'drive' : 'fallback',
      limit,
      usage,
      usageInDrive,
      usageInTrash,
      free,
      percent,
    }
  } catch (e: any) {
    return {
      source: 'fallback',
      limit: null,
      usage: null,
      usageInDrive: null,
      usageInTrash: null,
      free: null,
      percent: null,
      error: e?.message || 'Gagal mengambil kuota Drive',
    }
  }
})
export function pengumumanStatus(row: { status: string; masaSampai?: string | null; permanen?: boolean }): string {
  if (row.status === 'Arsip' || row.status === 'Diarsipkan') return 'Diarsipkan'
  if (row.status === 'Draft' || row.status === 'Scheduled') return row.status
  if (!row.permanen && row.masaSampai) {
    const end = new Date(row.masaSampai).getTime()
    if (!Number.isNaN(end) && end < Date.now()) return 'Kadaluarsa'
  }
  return 'Aktif'
}

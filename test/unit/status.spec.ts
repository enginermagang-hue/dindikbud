import { describe, expect, it } from 'vitest'
import { resolveStatusLabel, resolveStatusTone } from '../../app/utils/status'

describe('resolveStatusTone', () => {
  it('memetakan status publikasi ke tone yang sesuai', () => {
    expect(resolveStatusTone('published')).toBe('success')
    expect(resolveStatusTone('draft')).toBe('neutral')
    expect(resolveStatusTone('scheduled')).toBe('info')
  })

  it('memetakan status pengaduan, permohonan, dan ulasan', () => {
    expect(resolveStatusTone('baru')).toBe('warning')
    expect(resolveStatusTone('diproses')).toBe('info')
    expect(resolveStatusTone('selesai')).toBe('success')
    expect(resolveStatusTone('ditolak')).toBe('danger')
    expect(resolveStatusTone('spam')).toBe('danger')
  })

  it('tidak peka huruf besar/kecil dan mengabaikan spasi tepi', () => {
    expect(resolveStatusTone('  Published ')).toBe('success')
    expect(resolveStatusTone('BARU')).toBe('warning')
  })

  it('mengembalikan neutral untuk status kosong atau tak dikenal', () => {
    expect(resolveStatusTone(undefined)).toBe('neutral')
    expect(resolveStatusTone(null)).toBe('neutral')
    expect(resolveStatusTone('')).toBe('neutral')
    expect(resolveStatusTone('entah-apa')).toBe('neutral')
  })
})

describe('resolveStatusLabel', () => {
  it('mengkapitalisasi huruf pertama status mentah', () => {
    expect(resolveStatusLabel('draft')).toBe('Draft')
    expect(resolveStatusLabel('baru')).toBe('Baru')
  })

  it('memakai peta label kustom lebih dulu (kunci lowercase maupun apa adanya)', () => {
    const labels = { draft: 'Draf', Aktif: 'Aktif Sekali' }
    expect(resolveStatusLabel('draft', labels)).toBe('Draf')
    expect(resolveStatusLabel('Aktif', labels)).toBe('Aktif Sekali')
  })

  it('jatuh ke kapitalisasi bila label kustom tidak cocok', () => {
    expect(resolveStatusLabel('pending', { draft: 'Draf' })).toBe('Pending')
  })

  it('mengembalikan em dash untuk status kosong', () => {
    expect(resolveStatusLabel('')).toBe('—')
    expect(resolveStatusLabel(undefined)).toBe('—')
  })
})

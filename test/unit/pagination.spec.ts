import { describe, expect, it } from 'vitest'
import { pageNumbersOf, slicePage, totalPagesOf } from '../../app/utils/pagination'

describe('totalPagesOf', () => {
  it('menghitung jumlah halaman dari total dan ukuran halaman', () => {
    expect(totalPagesOf(25, 10)).toBe(3)
    expect(totalPagesOf(30, 10)).toBe(3)
    expect(totalPagesOf(31, 10)).toBe(4)
  })

  it('tidak pernah mengembalikan 0 agar UI tidak menampilkan "0 dari 0"', () => {
    expect(totalPagesOf(0, 10)).toBe(1)
  })

  it('memperlakukan ukuran halaman 0 atau negatif sebagai 1', () => {
    expect(totalPagesOf(5, 0)).toBe(5)
    expect(totalPagesOf(5, -3)).toBe(5)
  })
})

describe('pageNumbersOf', () => {
  it('menampilkan semua nomor bila total halaman <= 7', () => {
    expect(pageNumbersOf(1, 1)).toEqual([1])
    expect(pageNumbersOf(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('selalu menyertakan halaman pertama, terakhir, dan tetangga halaman aktif', () => {
    expect(pageNumbersOf(1, 20)).toEqual([1, 2, 20])
    expect(pageNumbersOf(10, 20)).toEqual([1, 9, 10, 11, 20])
    expect(pageNumbersOf(20, 20)).toEqual([1, 19, 20])
  })

  it('mengembalikan nomor unik dan terurut', () => {
    const numbers = pageNumbersOf(2, 20)
    expect(numbers).toEqual([...new Set(numbers)])
    expect(numbers).toEqual([...numbers].sort((a, b) => a - b))
  })
})

describe('slicePage', () => {
  const rows = [1, 2, 3, 4, 5]

  it('memotong array sesuai halaman aktif', () => {
    expect(slicePage(rows, 1, 2)).toEqual([1, 2])
    expect(slicePage(rows, 2, 2)).toEqual([3, 4])
    expect(slicePage(rows, 3, 2)).toEqual([5])
  })

  it('mengembalikan array kosong untuk halaman di luar rentang', () => {
    expect(slicePage(rows, 9, 2)).toEqual([])
  })

  it('memperlakukan ukuran halaman 0 sebagai 1', () => {
    expect(slicePage(rows, 1, 0)).toEqual([1])
  })
})

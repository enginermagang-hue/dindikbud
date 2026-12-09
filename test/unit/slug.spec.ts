import { describe, expect, it } from 'vitest'
import { slugify } from '../../server/utils/slug'

describe('slugify', () => {
  it('lowercases and trims input', () => {
    expect(slugify('  Berita Sekolah  ')).toBe('berita-sekolah')
  })

  it('removes characters outside a-z, 0-9, space, and dash', () => {
    expect(slugify('Pendidikan & Kebudayaan!')).toBe('pendidikan-kebudayaan')
  })

  it('collapses runs of whitespace and dashes into a single dash', () => {
    expect(slugify('a   b---c')).toBe('a-b-c')
  })

  it('truncates to 80 characters', () => {
    const result = slugify('x'.repeat(200))
    expect(result).toHaveLength(80)
  })

  it('returns an empty string for input with no valid characters', () => {
    expect(slugify('!!!')).toBe('')
  })
})

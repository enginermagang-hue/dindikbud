import { describe, expect, it } from 'vitest'
import {
  buildSelectConfig,
  countSearchableOptions,
  DEFAULT_SEARCH_EMPTY_TEXT,
  DEFAULT_SEARCH_PLACEHOLDER,
  resolveModelValue,
  shouldEnableSearch,
} from '../../app/utils/preline-select'
import { selectToggleSelector } from '../../app/utils/form-styles'

/**
 * Penjaga perilaku `AdminFormSelect` terhadap Preline advanced select.
 *
 * Semua logika yang bisa diuji tanpa DOM dikumpulkan di
 * `app/utils/preline-select.ts`; tes ini mengunci keputusan penting:
 * ambang search 10 opsi, routing class ke wrapper, dan tipe nilai model.
 */

describe('countSearchableOptions', () => {
  it('ignores the empty placeholder option', () => {
    expect(countSearchableOptions([
      { value: '' },
      { value: 'a' },
      { value: 'b' },
    ])).toBe(2)
  })

  it('counts manual <option> lists the same way', () => {
    expect(countSearchableOptions([
      { value: '' },
      ...Array.from({ length: 12 }, (_, i) => ({ value: String(i) })),
    ])).toBe(12)
  })
})

describe('shouldEnableSearch', () => {
  it('stays off at or below the threshold', () => {
    expect(shouldEnableSearch(10)).toBe(false)
    expect(shouldEnableSearch(4)).toBe(false)
  })

  it('turns on only above the threshold', () => {
    expect(shouldEnableSearch(11)).toBe(true)
  })

  it('treats a zero threshold as "never search"', () => {
    expect(shouldEnableSearch(500, 0)).toBe(false)
  })

  it('honours a custom threshold', () => {
    expect(shouldEnableSearch(6, 5)).toBe(true)
    expect(shouldEnableSearch(5, 5)).toBe(false)
  })
})

describe('buildSelectConfig', () => {
  it('enables search automatically once options exceed 10', () => {
    expect(buildSelectConfig({ optionCount: 11 }).hasSearch).toBe(true)
    expect(buildSelectConfig({ optionCount: 10 }).hasSearch).toBe(false)
  })

  it('renders the toggle as a focusable button', () => {
    const config = buildSelectConfig({ optionCount: 3 })
    expect(config.toggleTag).toBe('<button type="button"></button>')
    expect(config.toggleClasses).toContain(selectToggleSelector.split('.')[1])
  })

  it('keeps the empty option so "Semua …" filters stay selectable', () => {
    expect(buildSelectConfig({ optionCount: 3 }).optionAllowEmptyOption).toBe(true)
  })

  it('uses substring matching instead of Preline fuzzy default', () => {
    expect(buildSelectConfig({ optionCount: 3 }).searchMatchMode).toBe('substring')
  })

  it('routes caller classes to the wrapper', () => {
    const config = buildSelectConfig({ optionCount: 3, wrapperClasses: 'w-auto max-w-[180px]' })
    expect(config.wrapperClasses).toBe('w-auto max-w-[180px]')
  })

  it('applies Indonesian search text defaults', () => {
    const config = buildSelectConfig({ optionCount: 30 })
    expect(config.searchPlaceholder).toBe(DEFAULT_SEARCH_PLACEHOLDER)
    expect(config.searchNoResultText).toBe(DEFAULT_SEARCH_EMPTY_TEXT)
  })

  it('accepts search text overrides', () => {
    const config = buildSelectConfig({
      optionCount: 30,
      searchPlaceholder: 'Search…',
      searchNoResultText: 'No results',
    })
    expect(config.searchPlaceholder).toBe('Search…')
    expect(config.searchNoResultText).toBe('No results')
  })

  it('uses theme tokens rather than Preline light-mode defaults', () => {
    const config = buildSelectConfig({ optionCount: 3 })
    for (const classes of [
      config.toggleClasses,
      config.dropdownClasses,
      config.optionClasses,
      config.searchWrapperClasses,
      config.searchClasses,
      config.searchNoResultClasses,
    ]) {
      expect(classes).not.toMatch(/\bbg-white\b/)
      expect(classes).not.toMatch(/\bgray-\d{3}\b/)
    }
    expect(config.dropdownClasses).toContain('var(--surface)')
  })

  it('marks invalid selects with the error ring', () => {
    expect(buildSelectConfig({ optionCount: 3, tone: 'invalid' }).toggleClasses)
      .toContain('border-red-400')
  })

  it('scales the toggle with the control size', () => {
    expect(buildSelectConfig({ optionCount: 3, size: 'sm' }).toggleClasses).toContain('h-9')
    expect(buildSelectConfig({ optionCount: 3, size: 'lg' }).toggleClasses).toContain('h-12')
  })
})

describe('resolveModelValue', () => {
  const options = [
    { value: 10, label: '10' },
    { value: 25, label: '25' },
    { value: 'draft', label: 'Draft' },
  ]

  it('keeps the original type of structured options', () => {
    expect(resolveModelValue('10', options)).toBe(10)
    expect(resolveModelValue('draft', options)).toBe('draft')
  })

  it('returns strings for manual slot options', () => {
    expect(resolveModelValue('published')).toBe('published')
  })

  it('applies v-model.number when there is no structured option', () => {
    expect(resolveModelValue('12', undefined, { number: true })).toBe(12)
  })

  it('leaves non-numeric values alone under v-model.number', () => {
    expect(resolveModelValue('semua', undefined, { number: true })).toBe('semua')
  })

  it('prefers the DOM value Vue stored for :value bindings', () => {
    expect(resolveModelValue('10', undefined, {}, { value: 10 })).toBe(10)
  })
})

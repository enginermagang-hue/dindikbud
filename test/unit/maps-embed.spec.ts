import { describe, expect, it } from 'vitest'
import { safeMapsEmbed } from '../../app/utils/maps-embed'

const VALID_URL = 'https://www.google.com/maps/embed?pb=abc123'

describe('safeMapsEmbed', () => {
  it('returns an empty string for empty input', () => {
    expect(safeMapsEmbed(null)).toBe('')
    expect(safeMapsEmbed(undefined)).toBe('')
    expect(safeMapsEmbed('')).toBe('')
  })

  it('rebuilds an iframe from a bare allowed URL', () => {
    const html = safeMapsEmbed(VALID_URL)
    expect(html).toContain(`src="${VALID_URL}"`)
    expect(html).toContain('<iframe')
    expect(html).toContain('title="Peta lokasi kantor"')
  })

  it('extracts the src attribute from pasted iframe markup', () => {
    const html = safeMapsEmbed(`<iframe src="${VALID_URL}" width="600"></iframe>`)
    expect(html).toContain(`src="${VALID_URL}"`)
    expect(html).not.toContain('width="600"')
  })

  it('rejects hosts outside the allowlist', () => {
    expect(safeMapsEmbed('https://evil.example.com/maps/embed')).toBe('')
  })

  it('rejects non-https URLs', () => {
    expect(safeMapsEmbed('http://www.google.com/maps/embed?pb=abc123')).toBe('')
  })

  it('rejects allowed hosts that do not point at a maps path', () => {
    expect(safeMapsEmbed('https://www.google.com/search?q=peta')).toBe('')
  })

  it('accepts the maps.google.com subdomain without a /maps path', () => {
    const html = safeMapsEmbed('https://maps.google.com/?q=surabaya')
    expect(html).toContain('<iframe')
  })

  it('rejects malformed URLs', () => {
    expect(safeMapsEmbed('not a url')).toBe('')
  })

  it('escapes double quotes in the URL', () => {
    const html = safeMapsEmbed('https://www.google.com/maps/embed?q=a"b')
    expect(html).toContain('%22')
    expect(html).not.toContain('a"b')
  })
})

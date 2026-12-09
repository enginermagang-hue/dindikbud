import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import LayananIcon from '~/components/LayananIcon.vue'

describe('LayananIcon', () => {
  it('renders one path per curated icon path', async () => {
    const wrapper = await mountSuspended(LayananIcon, {
      props: { name: 'certificate' },
    })

    const paths = wrapper.findAll('path')
    expect(paths.length).toBeGreaterThan(0)
    expect(paths[0]?.attributes('d')).toBeTruthy()
  })

  it('falls back to the document icon for an unknown name', async () => {
    const wrapper = await mountSuspended(LayananIcon, {
      props: { name: 'tidak-ada-ikon-ini' },
    })

    expect(wrapper.findAll('path').length).toBe(4)
  })

  it('marks the svg as decorative', async () => {
    const wrapper = await mountSuspended(LayananIcon, {
      props: { name: 'document' },
    })

    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('viewBox')).toBe('0 0 24 24')
  })
})

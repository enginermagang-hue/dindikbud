import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import AdminFormToggle from '~/components/admin/form/Toggle.vue'
import AdminFormCheckbox from '~/components/admin/form/Checkbox.vue'
import AdminFormTags from '~/components/admin/form/Tags.vue'
import AdminFormOptionCards from '~/components/admin/form/OptionCards.vue'

describe('AdminFormToggle', () => {
  it('turns the model on when the card is clicked', async () => {
    const wrapper = await mountSuspended(AdminFormToggle, {
      props: { modelValue: false, label: 'Status Aktif' },
    })

    await wrapper.get('input[type="checkbox"]').setValue(true)
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([true])
  })

  it('renders the label and description', async () => {
    const wrapper = await mountSuspended(AdminFormToggle, {
      props: { modelValue: true, label: 'Tampilkan di Homepage', description: 'FAQ unggulan' },
    })

    expect(wrapper.text()).toContain('Tampilkan di Homepage')
    expect(wrapper.text()).toContain('FAQ unggulan')
    expect(wrapper.get('input[type="checkbox"]').attributes('checked')).toBeDefined()
  })

  it('cannot be toggled while disabled', async () => {
    const wrapper = await mountSuspended(AdminFormToggle, {
      props: { modelValue: false, disabled: true, label: 'Status Aktif' },
    })

    expect(wrapper.get('input[type="checkbox"]').attributes('disabled')).toBeDefined()
  })
})

describe('AdminFormCheckbox', () => {
  it('updates the model when checked', async () => {
    const wrapper = await mountSuspended(AdminFormCheckbox, {
      props: { modelValue: false, label: 'Izinkan komentar' },
    })

    await wrapper.get('input[type="checkbox"]').setValue(true)
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([true])
  })

  it('connects the label to the checkbox inside a field', async () => {
    const wrapper = await mountSuspended({
      components: { AdminFormField: (await import('~/components/admin/form/Field.vue')).default, AdminFormCheckbox },
      template: '<AdminFormField label="Komentar"><AdminFormCheckbox model-value="" label="Izinkan komentar" /></AdminFormField>',
    })

    const checkbox = wrapper.get('input[type="checkbox"]')
    expect(checkbox.attributes('id')).toBeTruthy()
  })

  it('adds and removes a value when bound to an array model', async () => {
    const wrapper = await mountSuspended(AdminFormCheckbox, {
      props: { modelValue: [1], value: 2, label: 'Kebudayaan' },
    })

    const input = wrapper.get('input[type="checkbox"]')
    expect(input.attributes('checked')).toBeUndefined()

    await input.setValue(true)
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[1, 2]])

    const checked = await mountSuspended(AdminFormCheckbox, {
      props: { modelValue: [1, 2], value: 2, label: 'Kebudayaan' },
    })
    expect(checked.get('input[type="checkbox"]').attributes('checked')).toBeDefined()

    await checked.get('input[type="checkbox"]').setValue(false)
    expect(checked.emitted('update:modelValue')?.at(-1)).toEqual([[1]])
  })
})

describe('AdminFormTags', () => {
  it('adds a tag when Enter is pressed', async () => {
    const wrapper = await mountSuspended(AdminFormTags, {
      props: { modelValue: ['bos'] },
    })

    const input = wrapper.get('input')
    await input.setValue('ijazah')
    await input.trigger('keydown', { key: 'Enter' })

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['bos', 'ijazah']])
  })

  it('ignores duplicate and empty tags', async () => {
    const wrapper = await mountSuspended(AdminFormTags, {
      props: { modelValue: ['bos'] },
    })

    const input = wrapper.get('input')
    await input.setValue('bos')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await input.setValue('   ')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('removes a tag when its remove button is clicked', async () => {
    const wrapper = await mountSuspended(AdminFormTags, {
      props: { modelValue: ['bos', 'ijazah'] },
    })

    const buttons = wrapper.findAll('button')
    expect(buttons).toHaveLength(2)
    await buttons[0]!.trigger('click')

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['ijazah']])
  })

  it('respects the maximum tag count', async () => {
    const wrapper = await mountSuspended(AdminFormTags, {
      props: { modelValue: ['bos'], max: 1 },
    })

    const input = wrapper.get('input')
    await input.setValue('ijazah')
    await input.trigger('keydown', { key: 'Enter' })

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})

describe('AdminFormOptionCards', () => {
  const options = [
    { value: 1, title: 'Pendidikan', description: 'Berita seputar sekolah', icon: '📚' },
    { value: 2, title: 'Kebudayaan', description: 'Seni dan budaya NTT', icon: '🎭' },
  ]

  it('renders one card per option', async () => {
    const wrapper = await mountSuspended(AdminFormOptionCards, {
      props: { modelValue: 1, options },
    })

    expect(wrapper.findAll('[role="radio"]')).toHaveLength(2)
    expect(wrapper.text()).toContain('Pendidikan')
    expect(wrapper.text()).toContain('Kebudayaan')
  })

  it('marks the current value as checked', async () => {
    const wrapper = await mountSuspended(AdminFormOptionCards, {
      props: { modelValue: 2, options },
    })

    const radios = wrapper.findAll('[role="radio"]')
    expect(radios[0]!.attributes('aria-checked')).toBe('false')
    expect(radios[1]!.attributes('aria-checked')).toBe('true')
  })

  it('updates the model when another card is chosen', async () => {
    const wrapper = await mountSuspended(AdminFormOptionCards, {
      props: { modelValue: 1, options },
    })

    await wrapper.findAll('[role="radio"]')[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([2])
  })
})

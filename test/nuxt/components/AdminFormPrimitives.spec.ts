import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import AdminFormField from '~/components/admin/form/Field.vue'
import AdminFormInput from '~/components/admin/form/Input.vue'
import AdminFormTextarea from '~/components/admin/form/Textarea.vue'
import AdminFormSelect from '~/components/admin/form/Select.vue'
import AdminFormButton from '~/components/admin/form/Button.vue'

describe('AdminFormInput', () => {
  it('updates the model when the user types', async () => {
    const wrapper = await mountSuspended(AdminFormInput, {
      props: { modelValue: '' },
    })

    const input = wrapper.get('input')
    await input.setValue('Festival Flobamorata')

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['Festival Flobamorata'])
  })

  it('renders the model value', async () => {
    const wrapper = await mountSuspended(AdminFormInput, {
      props: { modelValue: 'NTT' },
    })

    expect((wrapper.get('input').element as HTMLInputElement).value).toBe('NTT')
  })

  it('passes native attributes through to the input element', async () => {
    const wrapper = await mountSuspended(AdminFormInput, {
      attrs: { placeholder: 'Nama bidang', maxlength: 150, autocomplete: 'off' },
    })

    const input = wrapper.get('input')
    expect(input.attributes('placeholder')).toBe('Nama bidang')
    expect(input.attributes('maxlength')).toBe('150')
    expect(input.attributes('autocomplete')).toBe('off')
  })

  it('is disabled when the caller disables it', async () => {
    const wrapper = await mountSuspended(AdminFormInput, {
      attrs: { disabled: true },
    })

    expect(wrapper.get('input').attributes('disabled')).toBeDefined()
  })

  it('forwards listeners to the native input', async () => {
    let blurred = 0
    const wrapper = await mountSuspended(AdminFormInput, {
      attrs: { onBlur: () => { blurred++ } },
    })

    await wrapper.get('input').trigger('blur')
    expect(blurred).toBe(1)
  })

  it('renders a number when the number modifier is used', async () => {
    const wrapper = await mountSuspended(AdminFormInput, {
      props: { modelValue: 1, modelModifiers: { number: true } },
      attrs: { type: 'number' },
    })

    await wrapper.get('input').setValue('42')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([42])
  })

  it('keeps an emptied number input empty instead of coercing to zero', async () => {
    const wrapper = await mountSuspended(AdminFormInput, {
      props: { modelValue: 7, modelModifiers: { number: true } },
      attrs: { type: 'number' },
    })

    await wrapper.get('input').setValue('')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([null])
  })
})

describe('AdminFormField', () => {
  it('connects the label to the control', async () => {
    const wrapper = await mountSuspended({
      components: { AdminFormField, AdminFormInput },
      template: '<AdminFormField label="Nama Bidang"><AdminFormInput model-value="" /></AdminFormField>',
    })

    const label = wrapper.get('label')
    const input = wrapper.get('input')
    expect(label.attributes('for')).toBeTruthy()
    expect(label.attributes('for')).toBe(input.attributes('id'))
  })

  it('shows the hint and references it from the control', async () => {
    const wrapper = await mountSuspended({
      components: { AdminFormField, AdminFormInput },
      template: '<AdminFormField label="Email" hint="Dipakai untuk notifikasi"><AdminFormInput model-value="" /></AdminFormField>',
    })

    const hint = wrapper.get('p')
    expect(hint.text()).toBe('Dipakai untuk notifikasi')
    expect(wrapper.get('input').attributes('aria-describedby')).toBe(hint.attributes('id'))
  })

  it('marks the control invalid and announces the error', async () => {
    const wrapper = await mountSuspended({
      components: { AdminFormField, AdminFormInput },
      template: '<AdminFormField label="Nama" error="Nama wajib diisi"><AdminFormInput model-value="" /></AdminFormField>',
    })

    const error = wrapper.get('[role="alert"]')
    expect(error.text()).toBe('Nama wajib diisi')
    expect(wrapper.get('input').attributes('aria-invalid')).toBe('true')
    expect(wrapper.get('input').attributes('aria-describedby')).toBe(error.attributes('id'))
  })

  it('hides the hint while an error is shown', async () => {
    const wrapper = await mountSuspended({
      components: { AdminFormField, AdminFormInput },
      template: '<AdminFormField label="Nama" hint="Bantuan" error="Wajib diisi"><AdminFormInput model-value="" /></AdminFormField>',
    })

    expect(wrapper.text()).not.toContain('Bantuan')
    expect(wrapper.text()).toContain('Wajib diisi')
  })

  it('marks the label as required', async () => {
    const wrapper = await mountSuspended({
      components: { AdminFormField, AdminFormInput },
      template: '<AdminFormField label="Nama" required><AdminFormInput model-value="" /></AdminFormField>',
    })

    expect(wrapper.get('label').text()).toContain('*')
    expect(wrapper.get('input').attributes('aria-required')).toBe('true')
  })

  it('shows a character counter when a maximum length is set', async () => {
    const wrapper = await mountSuspended({
      components: { AdminFormField, AdminFormInput },
      template: '<AdminFormField label="Judul" :maxlength="150" :length="12"><AdminFormInput model-value="" /></AdminFormField>',
    })

    expect(wrapper.text()).toContain('12/150')
  })

  it('uses an explicit id when provided', async () => {
    const wrapper = await mountSuspended({
      components: { AdminFormField, AdminFormInput },
      template: '<AdminFormField label="Slug" for="slug-field"><AdminFormInput model-value="" /></AdminFormField>',
    })

    expect(wrapper.get('input').attributes('id')).toBe('slug-field')
    expect(wrapper.get('label').attributes('for')).toBe('slug-field')
  })
})

describe('AdminFormTextarea', () => {
  it('updates the model and honours the row count', async () => {
    const wrapper = await mountSuspended(AdminFormTextarea, {
      props: { modelValue: '', rows: 5 },
    })

    const textarea = wrapper.get('textarea')
    expect(textarea.attributes('rows')).toBe('5')
    await textarea.setValue('Uraian tugas bidang')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['Uraian tugas bidang'])
  })
})

describe('AdminFormSelect', () => {
  it('renders structured options and emits the original value', async () => {
    const wrapper = await mountSuspended(AdminFormSelect, {
      props: {
        modelValue: 'draft',
        options: [
          { value: 'draft', label: 'Draft' },
          { value: 'published', label: 'Published' },
        ],
      },
    })

    const options = wrapper.findAll('option')
    expect(options).toHaveLength(2)
    await wrapper.get('select').setValue('published')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['published'])
  })

  it('supports manual options through the default slot', async () => {
    const wrapper = await mountSuspended({
      components: { AdminFormSelect },
      template: '<AdminFormSelect model-value="a"><option value="a">A</option><option value="b">B</option></AdminFormSelect>',
    })

    expect(wrapper.findAll('option')).toHaveLength(2)
  })
})

describe('AdminFormButton', () => {
  it('calls the click handler passed by the caller', async () => {
    let clicks = 0
    const wrapper = await mountSuspended(AdminFormButton, {
      attrs: { onClick: () => { clicks++ } },
      slots: { default: () => 'Simpan' },
    })

    await wrapper.get('button').trigger('click')
    expect(clicks).toBe(1)
  })

  it('does not call the click handler while loading', async () => {
    let clicks = 0
    const wrapper = await mountSuspended(AdminFormButton, {
      props: { loading: true },
      attrs: { onClick: () => { clicks++ } },
      slots: { default: () => 'Menyimpan...' },
    })

    const button = wrapper.get('button')
    expect(button.attributes('disabled')).toBeDefined()
    expect(button.attributes('aria-busy')).toBe('true')
    expect(wrapper.find('svg').exists()).toBe(true)

    await button.trigger('click')
    expect(clicks).toBe(0)
  })

  it('renders as a submit button when asked', async () => {
    const wrapper = await mountSuspended(AdminFormButton, {
      props: { type: 'submit' },
      slots: { default: () => 'Simpan' },
    })

    expect(wrapper.get('button').attributes('type')).toBe('submit')
  })
})

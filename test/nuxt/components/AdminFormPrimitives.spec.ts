import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { nextTick, ref } from 'vue'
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

/**
 * `AdminFormSelect` memakai Preline advanced select: `<select>` native
 * disembunyikan, lalu Preline membangun wrapper + toggle + dropdown di
 * sekitarnya. Preline di-init lewat `import()` dinamis, jadi setiap tes perlu
 * menunggu satu tick makro sebelum memeriksa DOM hasil build.
 */
function waitForPreline() {
  return new Promise(resolve => setTimeout(resolve, 0))
}

/** Wrapper `.hs-select` yang dibuat Preline (induk dari `<select>`). */
function prelineRoot(wrapper: { element: Element }): HTMLElement {
  return wrapper.element.parentElement as HTMLElement
}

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

  it('keeps number types from structured options', async () => {
    const wrapper = await mountSuspended(AdminFormSelect, {
      props: {
        modelValue: 10,
        options: [
          { value: 10, label: '10' },
          { value: 25, label: '25' },
        ],
      },
    })

    await wrapper.get('select').setValue('25')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([25])
  })

  it('honours v-model.number for manual slot options', async () => {
    const wrapper = await mountSuspended({
      components: { AdminFormSelect },
      template: '<AdminFormSelect v-model.number="pageSize"><option :value="10">10</option><option :value="25">25</option></AdminFormSelect>',
      setup: () => ({ pageSize: ref(10) }),
    })

    await wrapper.get('select').setValue('25')
    expect((wrapper.vm as unknown as { pageSize: number }).pageSize).toBe(25)
  })

  it('forwards the change handler after the model updates', async () => {
    const seen: Array<string | number | null> = []
    const wrapper = await mountSuspended({
      components: { AdminFormSelect },
      template: '<AdminFormSelect v-model="value" @change="onChange"><option value="a">A</option><option value="b">B</option></AdminFormSelect>',
      setup: () => {
        const value = ref<string | number | null>('a')
        return {
          value,
          onChange: () => seen.push(value.value),
        }
      },
    })

    await wrapper.get('select').setValue('b')
    expect(seen).toEqual(['b'])
  })

  it('builds a Preline toggle and hides the native select', async () => {
    const wrapper = await mountSuspended(AdminFormSelect, {
      props: { modelValue: 'a', options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }] },
    })

    await waitForPreline()

    const select = wrapper.get('select')
    expect(select.attributes('style')).toContain('display: none')
    expect(select.attributes('aria-hidden')).toBe('true')

    const toggle = prelineRoot(wrapper).querySelector('button')
    expect(toggle).not.toBeNull()
    expect(toggle!.getAttribute('type')).toBe('button')
    expect(toggle!.textContent).toContain('A')
  })

  it('moves the caller class to the Preline wrapper', async () => {
    const wrapper = await mountSuspended(AdminFormSelect, {
      attrs: { class: 'w-auto' },
      props: { modelValue: 'a', options: [{ value: 'a', label: 'A' }] },
    })

    await waitForPreline()

    expect(prelineRoot(wrapper).classList.contains('hs-select')).toBe(true)
    expect(prelineRoot(wrapper).classList.contains('w-auto')).toBe(true)
  })

  it('points the label at the toggle rather than the hidden select', async () => {
    const wrapper = await mountSuspended({
      components: { AdminFormField, AdminFormSelect },
      template: '<AdminFormField label="Status"><AdminFormSelect v-model="status"><option value="a">A</option></AdminFormSelect></AdminFormField>',
      setup: () => ({ status: ref('a') }),
    })

    await waitForPreline()

    const label = wrapper.get('label')
    const target = wrapper.element.querySelector(`#${CSS.escape(label.attributes('for')!)}`)
    expect(target?.tagName).toBe('BUTTON')
  })

  it('keeps aria-label on the visible toggle', async () => {
    const wrapper = await mountSuspended(AdminFormSelect, {
      attrs: { 'aria-label': 'Filter status' },
      props: { modelValue: 'a', options: [{ value: 'a', label: 'A' }] },
    })

    await waitForPreline()

    const toggle = prelineRoot(wrapper).querySelector('button')
    expect(toggle!.getAttribute('aria-label')).toBe('Filter status')
    expect(toggle!.getAttribute('aria-haspopup')).toBe('listbox')
    expect(toggle!.getAttribute('aria-expanded')).toBe('false')
  })

  it('adds a search field only when options exceed 10', async () => {
    const few = await mountSuspended(AdminFormSelect, {
      props: {
        modelValue: 'v0',
        options: Array.from({ length: 10 }, (_, i) => ({ value: `v${i}`, label: `V${i}` })),
      },
    })
    await waitForPreline()
    expect(prelineRoot(few).querySelector('input')).toBeNull()

    const many = await mountSuspended(AdminFormSelect, {
      props: {
        modelValue: 'v0',
        options: Array.from({ length: 11 }, (_, i) => ({ value: `v${i}`, label: `V${i}` })),
      },
    })
    await waitForPreline()
    const search = prelineRoot(many).querySelector('input')
    expect(search).not.toBeNull()
    expect(search!.getAttribute('placeholder')).toBe('Cari…')
  })

  it('does not count the empty placeholder option towards the threshold', async () => {
    const wrapper = await mountSuspended({
      components: { AdminFormSelect },
      template: `<AdminFormSelect v-model="value" placeholder="Pilih status">
        <option value="">Semua</option>
        <option v-for="n in 10" :key="n" :value="String(n)">{{ n }}</option>
      </AdminFormSelect>`,
      setup: () => ({ value: ref('') }),
    })

    await waitForPreline()

    // 10 opsi nyata + 1 placeholder => belum melewati ambang 10.
    expect(prelineRoot(wrapper).querySelector('input')).toBeNull()
  })

  it('keeps the empty option selectable so filters can be cleared', async () => {
    const wrapper = await mountSuspended({
      components: { AdminFormSelect },
      template: `<AdminFormSelect v-model="value">
        <option value="">Semua</option>
        <option value="aktif">Aktif</option>
      </AdminFormSelect>`,
      setup: () => ({ value: ref('aktif') }),
    })

    await waitForPreline()

    const empty = prelineRoot(wrapper).querySelector('[data-value=""]')
    expect(empty).not.toBeNull()
    expect(empty!.textContent).toBe('Semua')
  })

  it('updates v-model when a Preline option is chosen', async () => {
    const wrapper = await mountSuspended({
      components: { AdminFormSelect },
      template: '<AdminFormSelect v-model="status"><option value="a">A</option><option value="b">B</option></AdminFormSelect>',
      setup: () => ({ status: ref('a') }),
    })

    await waitForPreline()

    const option = prelineRoot(wrapper).querySelector<HTMLElement>('[data-value="b"]')
    option!.click()
    await nextTick()

    expect((wrapper.vm as unknown as { status: string }).status).toBe('b')
  })

  it('dispatches the native change event when a Preline option is chosen', async () => {
    const changes: string[] = []
    const wrapper = await mountSuspended({
      components: { AdminFormSelect },
      template: '<AdminFormSelect v-model="value" @change="onChange"><option value="a">A</option><option value="b">B</option></AdminFormSelect>',
      setup: () => {
        const value = ref('a')
        return { value, onChange: () => changes.push(value.value as string) }
      },
    })

    await waitForPreline()

    prelineRoot(wrapper).querySelector<HTMLElement>('[data-value="b"]')!.click()
    await nextTick()

    expect(changes).toEqual(['b'])
  })

  it('syncs programmatic model changes to the toggle text', async () => {
    const wrapper = await mountSuspended(AdminFormSelect, {
      props: {
        modelValue: 'a',
        options: [{ value: 'a', label: 'Aktif' }, { value: 'b', label: 'Nonaktif' }],
      },
    })

    await waitForPreline()
    expect(prelineRoot(wrapper).querySelector('button')!.textContent).toContain('Aktif')

    await wrapper.setProps({ modelValue: 'b' })
    await nextTick()

    expect(prelineRoot(wrapper).querySelector('button')!.textContent).toContain('Nonaktif')
  })

  it('adds the search field when options arrive later and cross the threshold', async () => {
    const wrapper = await mountSuspended({
      components: { AdminFormSelect },
      template: '<AdminFormSelect v-model="value"><option v-for="n in count" :key="n" :value="String(n)">{{ n }}</option></AdminFormSelect>',
      setup: () => ({ value: ref('1'), count: ref(3) }),
    })

    await waitForPreline()
    expect(prelineRoot(wrapper).querySelector('input')).toBeNull()

    ;(wrapper.vm as unknown as { count: number }).count = 12
    await nextTick()
    await waitForPreline()
    await waitForPreline()

    expect(prelineRoot(wrapper).querySelectorAll('[data-value]')).toHaveLength(12)
    expect(prelineRoot(wrapper).querySelector('input')).not.toBeNull()
  })

  it('keeps the selection when the option list is rebuilt', async () => {
    const wrapper = await mountSuspended({
      components: { AdminFormSelect },
      template: '<AdminFormSelect v-model="value"><option v-for="n in count" :key="n" :value="String(n)">{{ n }}</option></AdminFormSelect>',
      setup: () => ({ value: ref('2'), count: ref(3) }),
    })

    await waitForPreline()
    expect(prelineRoot(wrapper).querySelector('button')!.textContent).toContain('2')

    ;(wrapper.vm as unknown as { count: number }).count = 12
    await nextTick()
    await waitForPreline()
    await waitForPreline()

    expect(prelineRoot(wrapper).querySelector('button')!.textContent).toContain('2')
    expect(prelineRoot(wrapper).querySelector('[data-value="2"]')!.classList.contains('selected')).toBe(true)
  })

  it('does not re-init in a loop when Preline reorders options', async () => {
    const wrapper = await mountSuspended(AdminFormSelect, {
      props: {
        modelValue: 'a',
        options: Array.from({ length: 12 }, (_, i) => ({ value: `v${i}`, label: `V${i}` })),
      },
    })

    await waitForPreline()
    const firstToggle = prelineRoot(wrapper).querySelector('button')

    await waitForPreline()
    await waitForPreline()

    // Wrapper dan toggle yang sama menandakan tidak ada init ulang berulang.
    expect(prelineRoot(wrapper).querySelector('button')).toBe(firstToggle)
    expect(prelineRoot(wrapper).querySelectorAll('button')).toHaveLength(1)
  })

  it('shows the placeholder text while nothing is selected', async () => {
    const wrapper = await mountSuspended(AdminFormSelect, {
      props: {
        modelValue: '',
        placeholder: 'Pilih kategori',
        options: [{ value: 'a', label: 'Rapat' }],
      },
    })

    await waitForPreline()

    const toggle = prelineRoot(wrapper).querySelector('button')!
    expect(toggle.textContent?.trim()).toBe('Pilih kategori')
  })

  it('keeps the caller id on exactly one element', async () => {
    const wrapper = await mountSuspended(AdminFormSelect, {
      attrs: { id: 'filter-status' },
      props: { modelValue: 'a', options: [{ value: 'a', label: 'A' }] },
    })

    await waitForPreline()
    await nextTick()

    expect(prelineRoot(wrapper).querySelectorAll('#filter-status')).toHaveLength(1)
    expect(prelineRoot(wrapper).querySelector('#filter-status')!.tagName).toBe('BUTTON')
  })

  it('removes the Preline wrapper on unmount', async () => {
    const host = document.createElement('div')
    document.body.appendChild(host)

    const wrapper = await mountSuspended(AdminFormSelect, {
      attachTo: host,
      props: { modelValue: 'a', options: [{ value: 'a', label: 'A' }] },
    })

    await waitForPreline()
    expect(host.querySelector('.hs-select')).not.toBeNull()

    wrapper.unmount()

    expect(host.querySelector('.hs-select')).toBeNull()
    host.remove()
  })

  it('disables the toggle when the caller disables the select', async () => {
    const wrapper = await mountSuspended(AdminFormSelect, {
      attrs: { disabled: true },
      props: { modelValue: 'a', options: [{ value: 'a', label: 'A' }] },
    })

    await waitForPreline()

    expect(wrapper.get('select').attributes('disabled')).toBeDefined()
    expect(prelineRoot(wrapper).querySelector('button')!.classList.contains('disabled')).toBe(true)
  })

  it('drops the native required flag but keeps aria-required on the toggle', async () => {
    const wrapper = await mountSuspended({
      components: { AdminFormField, AdminFormSelect },
      template: '<AdminFormField label="Status" required><AdminFormSelect v-model="status"><option value="a">A</option></AdminFormSelect></AdminFormField>',
      setup: () => ({ status: ref('a') }),
    })

    await waitForPreline()

    // `<select>` tersembunyi tidak bisa difokuskan; Chrome menolak submit bila
    // ia masih `required`, jadi atributnya dicabut dan diganti aria-required.
    expect(wrapper.get('select').attributes('required')).toBeUndefined()
    expect(prelineRoot(wrapper).querySelector('button')!.getAttribute('aria-required')).toBe('true')
  })

  it('marks the toggle invalid when the field has an error', async () => {
    const wrapper = await mountSuspended({
      components: { AdminFormField, AdminFormSelect },
      template: '<AdminFormField label="Status" error="Wajib dipilih"><AdminFormSelect v-model="status"><option value="a">A</option></AdminFormSelect></AdminFormField>',
      setup: () => ({ status: ref('a') }),
    })

    await waitForPreline()

    const toggle = prelineRoot(wrapper).querySelector('button')!
    expect(toggle.getAttribute('aria-invalid')).toBe('true')
    expect(toggle.getAttribute('aria-describedby')).toBeTruthy()
    expect(toggle.className).toContain('border-red-400')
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

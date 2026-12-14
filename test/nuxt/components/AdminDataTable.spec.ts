import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import AdminDataTable from '~/components/admin/DataTable.vue'

const columns = [
  { key: 'judul', label: 'Judul' },
  { key: 'status', label: 'Status' },
]

describe('AdminDataTable header', () => {
  it('renders the header slot inside a padded, divided area', async () => {
    const wrapper = await mountSuspended(AdminDataTable, {
      props: { columns, rows: [] },
      slots: { header: () => '<p>Cari data</p>' },
    })

    expect(wrapper.text()).toContain('Cari data')

    const header = wrapper.get('.border-b')
    expect(header.classes()).toContain('p-4')
    expect(header.classes()).toContain('rounded-t-2xl')
  })

  it('omits the header area when there is no slot', async () => {
    const wrapper = await mountSuspended(AdminDataTable, {
      props: { columns, rows: [] },
    })

    expect(wrapper.find('.border-b').exists()).toBe(false)
  })

  it('can force the header hidden even when the slot is provided', async () => {
    const wrapper = await mountSuspended(AdminDataTable, {
      props: { columns, rows: [], header: false },
      slots: { header: () => '<p>Cari data</p>' },
    })

    expect(wrapper.text()).not.toContain('Cari data')
  })

  it('drops the padding when headerPadding is none', async () => {
    const wrapper = await mountSuspended(AdminDataTable, {
      props: { columns, rows: [], headerPadding: 'none' },
      slots: { header: () => '<p>Cari data</p>' },
    })

    const header = wrapper.get('.border-b')
    expect(header.classes()).not.toContain('p-4')
    expect(header.classes()).not.toContain('p-3')
  })

  it('drops the divider when headerDivided is false', async () => {
    const wrapper = await mountSuspended(AdminDataTable, {
      props: { columns, rows: [], headerDivided: false },
      slots: { header: () => '<p>Cari data</p>' },
    })

    expect(wrapper.find('.border-b').exists()).toBe(false)
  })

  it('does not clip the card, so header popovers can overflow', async () => {
    const wrapper = await mountSuspended(AdminDataTable, {
      props: { columns, rows: [] },
      slots: { header: () => '<p>Cari data</p>' },
    })

    expect(wrapper.classes()).toContain('rounded-2xl')
    expect(wrapper.classes()).not.toContain('overflow-hidden')
  })

  it('rounds the bottom of the scroll area when there is no footer', async () => {
    const wrapper = await mountSuspended(AdminDataTable, {
      props: { columns, rows: [] },
      slots: { header: () => '<p>Cari data</p>' },
    })

    expect(wrapper.get('.overflow-x-auto').classes()).toContain('rounded-b-2xl')
  })
})

describe('AdminDataTable table head', () => {
  it('marks every header cell as a column header', async () => {
    const wrapper = await mountSuspended(AdminDataTable, {
      props: { columns, rows: [], selectable: true },
    })

    const headers = wrapper.findAll('th')
    expect(headers).toHaveLength(columns.length + 1)
    for (const th of headers) expect(th.attributes('scope')).toBe('col')
  })

  it('keeps header labels on one line', async () => {
    const wrapper = await mountSuspended(AdminDataTable, {
      props: { columns, rows: [] },
    })

    expect(wrapper.get('th').classes()).toContain('whitespace-nowrap')
  })
})

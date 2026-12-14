import { describe, expect, it } from 'vitest'
import {
  isModuleEnabled,
  moduleForPath,
  PUBLIC_MODULES,
  PUBLIC_MODULE_SETTING_KEYS,
  resolveModuleStates,
} from '../../shared/utils/public-modules'

describe('PUBLIC_MODULES', () => {
  it('mendaftarkan empat modul dengan setting key unik', () => {
    expect(PUBLIC_MODULES.map((m) => m.key)).toEqual(['pengumuman', 'agenda', 'unduhan', 'layanan'])
    expect(new Set(PUBLIC_MODULE_SETTING_KEYS).size).toBe(4)
  })
})

describe('isModuleEnabled', () => {
  it('menganggap modul aktif bila key belum ada', () => {
    expect(isModuleEnabled({}, 'agenda')).toBe(true)
    expect(isModuleEnabled(null, 'layanan')).toBe(true)
    expect(isModuleEnabled(undefined, 'unduhan')).toBe(true)
  })

  it('hanya nilai "false" yang menonaktifkan modul', () => {
    expect(isModuleEnabled({ module_agenda_enabled: 'false' }, 'agenda')).toBe(false)
    expect(isModuleEnabled({ module_agenda_enabled: 'FALSE' }, 'agenda')).toBe(false)
    expect(isModuleEnabled({ module_agenda_enabled: ' false ' }, 'agenda')).toBe(false)
  })

  it('nilai lain tetap dianggap aktif', () => {
    expect(isModuleEnabled({ module_agenda_enabled: 'true' }, 'agenda')).toBe(true)
    expect(isModuleEnabled({ module_agenda_enabled: '' }, 'agenda')).toBe(true)
    expect(isModuleEnabled({ module_agenda_enabled: null }, 'agenda')).toBe(true)
  })

  it('tidak mencampur key antar modul', () => {
    const settings = { module_agenda_enabled: 'false' }
    expect(isModuleEnabled(settings, 'agenda')).toBe(false)
    expect(isModuleEnabled(settings, 'pengumuman')).toBe(true)
  })
})

describe('moduleForPath', () => {
  it('mengenali path modul tanpa prefix locale', () => {
    expect(moduleForPath('/agenda')).toBe('agenda')
    expect(moduleForPath('/unduhan')).toBe('unduhan')
    expect(moduleForPath('/pengumuman')).toBe('pengumuman')
    expect(moduleForPath('/pengumuman/12')).toBe('pengumuman')
    expect(moduleForPath('/layanan')).toBe('layanan')
    expect(moduleForPath('/layanan/izin-usaha')).toBe('layanan')
  })

  it('mengenali path dengan prefix locale', () => {
    expect(moduleForPath('/en/agenda')).toBe('agenda')
    expect(moduleForPath('/en/layanan/izin-usaha')).toBe('layanan')
    expect(moduleForPath('/en/pengumuman/12')).toBe('pengumuman')
  })

  it('mengabaikan query string dan trailing slash', () => {
    expect(moduleForPath('/agenda?bulan=1')).toBe('agenda')
    expect(moduleForPath('/agenda/')).toBe('agenda')
    expect(moduleForPath('/en/unduhan/#top')).toBe('unduhan')
  })

  it('mengembalikan null untuk path di luar modul', () => {
    expect(moduleForPath('/')).toBeNull()
    expect(moduleForPath('/berita')).toBeNull()
    expect(moduleForPath('/berita/judul-berita')).toBeNull()
    expect(moduleForPath('/ppid/informasi/berkala')).toBeNull()
    expect(moduleForPath('/agenda-lain')).toBeNull()
    expect(moduleForPath(null)).toBeNull()
    expect(moduleForPath('')).toBeNull()
  })
})

describe('resolveModuleStates', () => {
  it('mengembalikan status per modul sesuai settings', () => {
    const states = resolveModuleStates({ module_layanan_enabled: 'false' })
    const layanan = states.find((s) => s.key === 'layanan')
    const agenda = states.find((s) => s.key === 'agenda')
    expect(layanan?.enabled).toBe(false)
    expect(agenda?.enabled).toBe(true)
    expect(states).toHaveLength(4)
  })
})

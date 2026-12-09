import { defineConfig } from 'vitest/config'
import { defineVitestProject } from '@nuxt/test-utils/config'

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          include: ['test/unit/**/*.{test,spec}.ts'],
          environment: 'node',
        },
      },
      await defineVitestProject({
        test: {
          name: 'nuxt',
          include: ['test/nuxt/**/*.{test,spec}.ts'],
          environment: 'nuxt',
          // The Nuxt environment boots a full Nuxt instance; the default
          // 10s hook timeout is too tight on a cold Vite cache.
          hookTimeout: 120_000,
          testTimeout: 30_000,
        },
      }),
    ],
  },
})

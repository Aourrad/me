import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// Tests unitaires purs (aucune dépendance Nuxt/WebGL) : on cible la logique
// extraite testable, ex. le cœur du morphing (app/composables/morph.ts).
export default defineConfig({
  resolve: { alias: { '~~': fileURLToPath(new URL('.', import.meta.url)) } },
  test: {
    environment: 'node',
    include: ['test/**/*.spec.ts'],
  },
})

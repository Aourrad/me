import { defineConfig } from 'vitest/config'

// Tests unitaires purs (aucune dépendance Nuxt/WebGL) : on cible la logique
// extraite testable, ex. le cœur du morphing (app/composables/morph.ts).
export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.spec.ts'],
  },
})

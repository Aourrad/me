import { defineConfig, devices } from '@playwright/test'

// E2E : lance le build de production et vérifie le parcours (SSR, scroll-spy,
// reduced-motion). Pas le serveur de dev : à froid, Vite recharge la page en
// plein test (optimisation des dépendances). Nécessite les navigateurs Playwright :
//   npx playwright install chromium
export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  use: { baseURL: 'http://localhost:3000' },
  webServer: {
    command: 'npm run build && node .output/server/index.mjs',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
    timeout: 120000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})

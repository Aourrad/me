import { defineConfig, devices } from '@playwright/test'

// E2E : lance le build de production et vérifie le parcours (SSR, scroll-spy,
// reduced-motion). Pas le serveur de dev : à froid, Vite recharge la page en
// plein test (optimisation des dépendances). Nécessite les navigateurs Playwright :
//   npx playwright install chromium
// Port dédié, pas 3000 : une autre application l'occupe en local, et un serveur
// réutilisé testerait autre chose que ce build.
const PORT = 3210
const url = `http://localhost:${PORT}`

export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  use: { baseURL: url },
  webServer: {
    command: 'npm run build && node .output/server/index.mjs',
    env: { PORT: String(PORT) },
    url,
    reuseExistingServer: false,
    timeout: 120000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})

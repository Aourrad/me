import { defineConfig, devices } from '@playwright/test'

// E2E : lance le serveur de dev et vérifie le parcours (SSR, scroll-spy,
// reduced-motion). Nécessite les navigateurs Playwright :
//   npx playwright install chromium
export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  use: { baseURL: 'http://localhost:3000' },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
    timeout: 120000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})

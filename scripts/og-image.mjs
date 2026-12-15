// Régénère public/og-image.png (1200×630) depuis scripts/og-image.html.
// Usage : node scripts/og-image.mjs "$PWD/scripts/og-image.html" public/og-image.png
import { chromium } from '@playwright/test'
const [html, out] = process.argv.slice(2)
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 630 } })
await p.goto('file://' + html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready)
await p.screenshot({ path: out }); await b.close()

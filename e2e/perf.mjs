// Mesure de laboratoire (hors CI) : protocole de specs/002-motion-experience/performance-budget.md.
//   npm run build && PORT=3211 node .output/server/index.mjs
//   node e2e/perf.mjs            (PERF_URL, PERF_RUNS, PERF_VP=1440x900,390x844)
import assert from 'node:assert/strict'
import { chromium } from '@playwright/test'

const url = process.env.PERF_URL ?? 'http://localhost:3211'
const runs = Number(process.env.PERF_RUNS ?? 3)
const viewports = (process.env.PERF_VP ?? '360x640,390x844,768x1024,1440x900,1920x1080').split(',')

const median = (l) => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }
assert.equal(median([3, 1, 2]), 2)
assert.equal(median([4, 1]), 2.5)

const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=metal', '--enable-gpu'] })

async function measure(w, h) {
  const p = await browser.newPage({ viewport: { width: w, height: h } })
  const errors = []
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  p.on('pageerror', (e) => errors.push(e.message))
  await p.addInitScript(() => {
    const m = window.__m = { lcp: 0, cls: 0, inp: 0, long: [], raf: 0 }
    const on = (type, fn, extra) => new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true, ...extra })
    on('largest-contentful-paint', (e) => { m.lcp = e.startTime })
    on('layout-shift', (e) => { if (!e.hadRecentInput) m.cls += e.value })
    on('longtask', (e) => m.long.push(e.duration))
    on('event', (e) => { if (e.interactionId) m.inp = Math.max(m.inp, e.duration) }, { durationThreshold: 16 })
    const raf = window.__nativeRaf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (f) => raf((t) => { m.raf++; f(t) })
  })
  await p.goto(url, { waitUntil: 'networkidle' })
  await p.waitForTimeout(2500)

  const cdp = await p.context().newCDPSession(p)
  await cdp.send('Performance.enable')
  const get = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]))
  const sample = async (during) => {
    const a = await get()
    const r0 = await p.evaluate(() => {
      window.__f = []; window.__on = true
      let last = performance.now()
      const tick = (now) => { window.__f.push(now - last); last = now; if (window.__on) window.__nativeRaf(tick) }
      window.__nativeRaf(tick)
      return window.__m.raf
    })
    await during()
    const { f, raf } = await p.evaluate(() => { window.__on = false; return { f: window.__f.slice(1).sort((x, y) => x - y), raf: window.__m.raf } })
    const z = await get(), s = z.Timestamp - a.Timestamp
    return {
      fps: f.length / s,
      p95: f[Math.floor(f.length * 0.95)],
      rafPerFrame: (raf - r0) / f.length,
      layoutsPerS: (z.LayoutCount - a.LayoutCount) / s,
      recalcPerS: (z.RecalcStyleCount - a.RecalcStyleCount) / s,
      scriptMsPerFrame: (z.ScriptDuration - a.ScriptDuration) * 1000 / f.length,
      busyPct: (z.TaskDuration - a.TaskDuration) / s * 100,
    }
  }

  const idle = await sample(() => p.waitForTimeout(3000))
  await p.mouse.move(w / 2, h / 2)
  const scroll = await sample(async () => {
    for (let i = 0; i < 90; i++) { await p.mouse.wheel(0, i < 60 ? 120 : -120); await p.waitForTimeout(32) }
  })
  // INP de laboratoire : pire interaction (thème ×2, clavier, lien de menu).
  await p.locator('.theme-toggle').click(); await p.waitForTimeout(600)
  await p.locator('.theme-toggle').click(); await p.waitForTimeout(600)
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(1500)
  if (await p.locator('.nav a').first().isVisible()) { await p.locator('.nav a[href="#projets"]').click(); await p.waitForTimeout(1800) }

  const load = await p.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2')
    const info = gl?.getExtension('WEBGL_debug_renderer_info')
    const m = window.__m
    return { gpu: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'aucun', lcp: m.lcp, cls: m.cls, inp: m.inp, longTasks: m.long.length, maxLong: Math.max(0, ...m.long) }
  })
  await p.close()
  return { ...load, idle, scroll, errors }
}

const medians = (list) => Object.fromEntries(Object.entries(list[0]).map(([k, v]) => [k,
  typeof v === 'number' ? +median(list.map((r) => r[k])).toFixed(k === 'cls' ? 4 : 1)
    : Array.isArray(v) ? [...new Set(list.flatMap((r) => r[k]))]
      : typeof v === 'object' ? medians(list.map((r) => r[k])) : v]))

await measure(...viewports[0].split('x').map(Number)) // première page jetée (compilation GPU à froid)
for (const vp of viewports) {
  const all = []
  for (let i = 0; i < runs; i++) all.push(await measure(...vp.split('x').map(Number)))
  const fps = all.map((r) => r.scroll.fps)
  const spreadPct = +((Math.max(...fps) - Math.min(...fps)) / median(fps) * 100).toFixed(1)
  console.log(JSON.stringify({ vp, runs, scrollSpreadPct: spreadPct, ...medians(all) }))
}
await browser.close()

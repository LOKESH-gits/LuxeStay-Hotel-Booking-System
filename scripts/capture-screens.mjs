/**
 * Captures the five key LuxeStay screens as PNGs in docs/screenshots/.
 *
 *   npm i -D playwright && npx playwright install chromium     (one time)
 *   npm run build && npm run preview                            (in another terminal)
 *   npm run screenshots                                         (local preview)
 *   BASE_URL=https://luxestay-hotel-booking-system.vercel.app npm run screenshots   (live site)
 *
 * Works in demo mode (demo accounts). Real photos load from the Unsplash CDN, so
 * run it on a machine with internet access to get photographs in the shots.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const BASE = (process.env.BASE_URL || 'http://localhost:4173').replace(/\/$/, '')
const OUT = process.env.OUT_DIR || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../docs/screenshots')
const BLOCK_EXTERNAL = process.env.BLOCK_EXTERNAL === '1'

let chromium
try {
  ;({ chromium } = await import(process.env.PLAYWRIGHT_PATH || 'playwright'))
} catch {
  console.error('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium')
  process.exit(1)
}

fs.mkdirSync(OUT, { recursive: true })
const iso = (d) => d.toISOString().slice(0, 10)
const plus = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d) }

const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
if (BLOCK_EXTERNAL) await ctx.route(/^https?:\/\/(?!localhost)/, (r) => r.abort())
const page = await ctx.newPage()

async function settle() {
  await page.waitForLoadState('networkidle').catch(() => {})
  await page.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r })))))
  await page.waitForTimeout(500)
}
const shot = async (name, opts = {}) => {
  await settle()
  await page.waitForTimeout(Number(opts.wait ?? 0)); delete opts.wait
  await page.screenshot({ path: path.join(OUT, name), ...opts })
  console.log('saved', name)
}

// 1. Homepage
await page.goto(BASE + '/')
await page.waitForSelector('a[href^="/hotel/"]')
await shot('01-homepage.png', { fullPage: true })

// 2. Hotel search results
await page.goto(`${BASE}/search?city=&checkIn=${plus(14)}&checkOut=${plus(16)}&guests=2`)
await page.waitForSelector('a[href^="/hotel/"]')
await shot('02-search-results.png')

// 3. Hotel details + room selection
await page.goto(`${BASE}/hotel/palm-cove-resort?checkIn=${plus(14)}&checkOut=${plus(16)}&guests=2`)
await page.waitForSelector('text=Available rooms')
await page.locator('h3:has-text("Deluxe Room")').locator('xpath=ancestor::div[contains(@class,"rounded-xl2")][1]').locator('button:has-text("Select Room")').click()
await page.evaluate(() => window.scrollTo(0, 0))
await shot('03-hotel-details-room-selection.png', { fullPage: true })

// 4. Booking + confirmation (signs in with the demo guest account)
await page.click('button:has-text("Continue to book")')
await page.waitForURL('**/login')
await page.click('[data-testid="demo-login-guest"]')
await page.waitForURL('**/booking?**')
await page.waitForSelector('text=Confirm your booking')
await page.fill('input[placeholder="e.g. SUMMER20"]', 'LOKESH10')
await page.click('button:has-text("Apply")')
await page.waitForSelector('text=/LOKESH10 applied/')
await shot('04a-booking.png', { wait: 4000 })
await page.click('button:has-text("Confirm Booking")')
await page.waitForURL('**/confirmation/**')
await page.waitForSelector('text=Booking Reference')
await shot('04b-booking-confirmation.png', { fullPage: true, wait: 4000 })
await page.click('button:has-text("Logout")')

// 5. Admin dashboard
await page.goto(BASE + '/login')
await page.click('[data-testid="demo-login-admin"]')
await page.waitForURL('**/admin')
await page.waitForSelector('text=Most popular hotels')
await shot('05-admin-dashboard.png', { wait: 4000 }) // let the login toast fade

await browser.close()
console.log('Done ->', OUT)

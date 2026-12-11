import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const base = 'http://127.0.0.1:5178'
const out = 'shots'
const errors = []
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none', '--lang=ar'],
})
const page = await browser.newPage()
page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()) })
page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message))
page.on('requestfailed', r => errors.push('REQFAIL: ' + r.url() + ' ' + (r.failure()?.errorText || '')))

const wait = ms => new Promise(r => setTimeout(r, ms))
async function go(path, name, opts = {}) {
  await page.goto(base + path, { waitUntil: 'networkidle0' })
  await page.evaluate(() => document.fonts.ready)
  await wait(350)
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: opts.full !== false })
  const info = await page.evaluate(() => ({
    title: document.title,
    h1: document.querySelector('h1')?.innerText?.slice(0, 80) ?? '',
    dir: document.documentElement.dir,
  }))
  console.log(name, JSON.stringify(info))
}
async function clickText(text, sel = 'button, a') {
  const ok = await page.evaluate((t, s) => {
    const el = [...document.querySelectorAll(s)].find(e => (e.innerText || '').trim().includes(t))
    if (el) { el.click(); return true }
    return false
  }, text, sel)
  if (!ok) errors.push('CLICK MISS: ' + text)
  await wait(500)
}

await page.setViewport({ width: 1440, height: 980, deviceScaleFactor: 1 })
await go('/', '01-home-ar')
await go('/shop', '02-browse')
await go('/vendor/beit-el-tin', '03-storefront')
await go('/product/fakhkhar-cups', '04-product')
await page.click('button.btn--primary.grow')
await wait(400)
await go('/cart', '05-cart')
await go('/checkout', '06-checkout', { full: true })

// fill checkout and place the order (scope to the form, the header has an input too)
const fields = await page.$$('form.cart-layout input.input')
await fields[0].type('سلمى منصور')
await fields[1].type('01001234567')
await fields[2].type('القاهرة')
await fields[3].type('١٢ شارع الجيش، المعادي')
await page.type('form.cart-layout textarea', 'يا ريت تتصلوا قبل التسليم')
await clickText('تأكيد الطلب')
await wait(900)
await page.screenshot({ path: `${out}/07-order-confirmed.png`, fullPage: true })
console.log('order-url', page.url())
if (!page.url().includes('/order/')) errors.push('CHECKOUT DID NOT COMPLETE: ' + page.url())

// merchant
await go('/login', '08-login', { full: false })
const personas = await page.$$('.persona')
await personas[1].click()
await wait(900)
await go('/dashboard', '09-dash-overview')
await go('/dashboard/products', '10-dash-products')
await clickText('منتج جديد')
await wait(500)
await page.screenshot({ path: `${out}/11-dash-product-editor.png`, fullPage: false })
await clickText('إلغاء')
await go('/dashboard/orders', '12-dash-orders')
await clickText('تفاصيل الطلب')
await wait(400)
await page.screenshot({ path: `${out}/13-dash-order-detail.png`, fullPage: false })
await page.keyboard.press('Escape')
await go('/dashboard/payouts', '14-dash-payouts')
await go('/dashboard/settings', '15-dash-settings')

// admin
await go('/login', '16-login-again', { full: false })
const p2 = await page.$$('.persona')
await p2[2].click()
await wait(900)
await go('/admin', '17-admin-overview')
await go('/admin/merchants', '18-admin-merchants')
await go('/admin/orders', '19-admin-orders')
await go('/admin/payouts', '20-admin-payouts')

// english + mobile
await go('/', '21-home-ar-again', { full: false })
await clickText('EN', '.lang-toggle button')
await wait(600)
await go('/shop', '22-browse-en', { full: false })
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 })
await clickText('ع', '.lang-toggle button')
await wait(500)
await go('/', '23-home-mobile', { full: true })
await page.setViewport({ width: 1440, height: 980, deviceScaleFactor: 1 })
await go('/about', '24-about', { full: false })

fs.writeFileSync('shots/console.json', JSON.stringify(errors, null, 2))
console.log('ERRORS', errors.length)
console.log(errors.slice(0, 20).join('\n'))
await browser.close()

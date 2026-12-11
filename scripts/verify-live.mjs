import puppeteer from 'puppeteer-core'
const base = 'https://instinctai-dev.github.io/hanut'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p = await b.newPage()
const errs = []
p.on('pageerror', e => errs.push('PAGEERROR ' + e.message))
p.on('requestfailed', r => errs.push('REQFAIL ' + r.url()))
const wait = ms => new Promise(r => setTimeout(r, ms))
const out = []
const check = (n, ok, extra='') => out.push(`${ok?'PASS':'FAIL'} ${n} ${extra}`)
await p.setViewport({width:1440,height:1000})

// 1. home / catalogue
await p.goto(base + '/', { waitUntil:'networkidle0' }); await wait(600)
const home = await p.evaluate(()=>({ h1: document.querySelector('h1')?.innerText, cards: document.querySelectorAll('.pcard').length }))
check('home renders with catalogue', home.cards >= 4, `cards=${home.cards}`)
await p.screenshot({path:'shots/live-home.png'})

// 2. shop page (direct deep link -> Pages 404 fallback)
await p.goto(base + '/vendor/beit-el-tin', { waitUntil:'networkidle0' }); await wait(500)
const shop = await p.evaluate(()=>({ h1: document.querySelector('h1')?.innerText, cards: document.querySelectorAll('.pcard').length }))
check('shop deep link works', shop.h1?.includes('بيت الطين') && shop.cards > 0, JSON.stringify(shop))

// 3. product + add to cart + checkout
await p.goto(base + '/product/fakhkhar-cups', { waitUntil:'networkidle0' }); await wait(400)
const title = await p.evaluate(()=>document.querySelector('h1')?.innerText)
await p.click('button.btn--primary.grow'); await wait(400)
await p.goto(base + '/cart', { waitUntil:'networkidle0' }); await wait(400)
const cart = await p.evaluate(()=>document.body.innerText.includes('سلة التسوق') && document.querySelectorAll('.cart-line').length)
check('product page + cart holds the item', !!title && cart >= 1, `lines=${cart}`)
await p.goto(base + '/checkout', { waitUntil:'networkidle0' }); await wait(400)
const fields = await p.$$('form.cart-layout input.input')
await fields[0].type('سلمى منصور'); await fields[1].type('01001234567'); await fields[2].type('القاهرة'); await fields[3].type('١٢ شارع الجيش')
await p.evaluate(()=>{ const btn=[...document.querySelectorAll('button')].find(x=>x.innerText.includes('تأكيد الطلب')); btn.click() })
await wait(1200)
const order = await p.evaluate(()=>({ url: location.pathname, h1: document.querySelector('h1')?.innerText, number: document.body.innerText.match(/HN-\d+/)?.[0] }))
check('checkout places an order', order.url.includes('/order/') && !!order.number, JSON.stringify(order))
await p.screenshot({path:'shots/live-order.png'})

// 4. merchant login -> dashboard
await p.goto(base + '/login', { waitUntil:'networkidle0' }); await wait(400)
let personas = await p.$$('.persona'); await personas[1].click(); await wait(1200)
await p.goto(base + '/dashboard', { waitUntil:'networkidle0' }); await wait(600)
const dash = await p.evaluate(()=>({ h1: document.querySelector('h1')?.innerText, stats: document.querySelectorAll('.stat').length, chart: !!document.querySelector('.chart') }))
check('merchant hub loads', dash.stats === 4 && dash.chart, JSON.stringify(dash))
await p.screenshot({path:'shots/live-merchant.png'})

// 5. admin login
await p.goto(base + '/login', { waitUntil:'networkidle0' }); await wait(300)
personas = await p.$$('.persona'); await personas[2].click(); await wait(1200)
await p.goto(base + '/admin', { waitUntil:'networkidle0' }); await wait(600)
const admin = await p.evaluate(()=>({ h1: document.querySelector('h1')?.innerText, stats: document.querySelectorAll('.stat').length, rows: document.querySelectorAll('table tbody tr').length }))
check('admin console loads', admin.stats === 4 && admin.rows > 3, JSON.stringify(admin))
await p.screenshot({path:'shots/live-admin.png'})

console.log(out.join('\n'))
console.log('ERRORS', errs.length, errs.slice(0,6).join(' | '))
await b.close()

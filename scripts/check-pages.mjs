import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p = await b.newPage()
const errs = []
p.on('pageerror', e => errs.push('PAGEERROR ' + e.message))
p.on('requestfailed', r => errs.push('REQFAIL ' + r.url()))
await p.setViewport({width:1440,height:1000})
const base = 'http://127.0.0.1:5180/hanut'
for (const [path, sel] of [['/', 'h1'], ['/shop', 'h1'], ['/vendor/beit-el-tin', 'h1'], ['/product/fakhkhar-cups', 'h1'], ['/cart', 'h1'], ['/dashboard', '.card'], ['/admin', '.card']]) {
  await p.goto(base + path, { waitUntil: 'networkidle0' })
  await new Promise(r => setTimeout(r, 350))
  const info = await p.evaluate(s => ({ h: document.querySelector(s)?.innerText?.slice(0, 50) ?? '', dir: document.documentElement.dir }), sel)
  console.log(path.padEnd(26), JSON.stringify(info))
}
await p.goto(base + '/', { waitUntil: 'networkidle0' })
await p.screenshot({ path: 'shots/pages-sim.png' })
console.log('ERRORS', errs.length, errs.slice(0,5).join(' | '))
await b.close()

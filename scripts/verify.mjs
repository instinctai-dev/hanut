import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const p = await b.newPage()
const wait = ms => new Promise(r=>setTimeout(r,ms))
const results = []
const check = (name, ok, extra='') => { results.push(`${ok?'PASS':'FAIL'} ${name} ${extra}`) }
await p.setViewport({width:1440,height:1000})
await p.goto('http://127.0.0.1:5178/login',{waitUntil:'networkidle0'})
const personas = await p.$$('.persona')
await personas[1].click(); await wait(900)

// 1. merchant confirms a pending order
await p.goto('http://127.0.0.1:5178/dashboard/orders',{waitUntil:'networkidle0'}); await wait(400)
const pendingCount = await p.evaluate(()=>document.body.innerText.includes('قيد المراجعة'))
check('orders page lists a pending order', pendingCount)
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim().includes('تفاصيل الطلب')); b && b.click() })
await wait(500)
const confirmed = await p.evaluate(()=>{
  const btn=[...document.querySelectorAll('.modal button')].find(x=>x.innerText.includes('تأكيد الطلب'))
  if(!btn) return false
  btn.click(); return true
})
await wait(600)
const statusNow = await p.evaluate(()=>document.querySelector('.modal')?.innerText.includes('تم التأكيد') ?? false)
check('merchant confirms order -> status becomes confirmed', confirmed && statusNow)
await p.evaluate(()=>document.querySelector('.modal .icon-btn')?.click()); await wait(300)

// 2. merchant creates a product
await p.goto('http://127.0.0.1:5178/dashboard/products',{waitUntil:'networkidle0'}); await wait(400)
const before = await p.evaluate(()=>document.querySelectorAll('table tbody tr').length)
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>x.innerText.includes('منتج جديد')); b.click() })
await wait(500)
await p.type('.modal input.input', 'إناء اختبار من المتصفح')
await p.evaluate(()=>{ const b=[...document.querySelectorAll('.modal__foot button')].find(x=>x.innerText.includes('حفظ')); b.click() })
await wait(700)
const after = await p.evaluate(()=>document.querySelectorAll('table tbody tr').length)
const hasNew = await p.evaluate(()=>document.body.innerText.includes('إناء اختبار من المتصفح'))
check('product editor creates a product', after === before + 1 && hasNew, `${before} -> ${after}`)

// 3. merchant settings persist
await p.goto('http://127.0.0.1:5178/dashboard/settings',{waitUntil:'networkidle0'}); await wait(300)
await p.evaluate(()=>{ const i=document.querySelector('input.input'); i.value=''; })
await p.click('input.input',{clickCount:3})
await p.keyboard.type('بيت الطين ٢')
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='حفظ'); b.click() })
await wait(600)
const saved = await p.evaluate(()=>document.body.innerText.includes('تم الحفظ'))
check('settings save shows confirmation', saved)

// 4. admin approves pending merchant
await p.goto('http://127.0.0.1:5178/login',{waitUntil:'networkidle0'}); await wait(300)
const p2 = await p.$$('.persona'); await p2[2].click(); await wait(900)
await p.goto('http://127.0.0.1:5178/admin/merchants',{waitUntil:'networkidle0'}); await wait(400)
const pendingRow = await p.evaluate(()=>document.body.innerText.includes('ورشة النحاس') && document.body.innerText.includes('قيد المراجعة'))
check('admin sees pending shop', pendingRow)
const approved = await p.evaluate(()=>{
  const rows=[...document.querySelectorAll('table tbody tr')]
  const row=rows.find(r=>r.innerText.includes('ورشة النحاس'))
  const btn=row && [...row.querySelectorAll('button')].find(x=>x.innerText.includes('قبول'))
  if(!btn) return false; btn.click(); return true
})
await wait(700)
const nowActive = await p.evaluate(()=>{
  const row=[...document.querySelectorAll('table tbody tr')].find(r=>r.innerText.includes('ورشة النحاس'))
  return row ? row.innerText.includes('نشط') : false
})
check('admin approves shop -> active', approved && nowActive)

// 5. commission edit reflects
const commSet = await p.evaluate(()=>{
  const row=[...document.querySelectorAll('table tbody tr')].find(r=>r.innerText.includes('تمور سيوة'))
  const input=row && row.querySelector('input')
  if(!input) return false
  const setter=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set
  setter.call(input,'11'); input.dispatchEvent(new Event('input',{bubbles:true})); return true
})
await wait(500)
const commNow = await p.evaluate(()=>{
  const row=[...document.querySelectorAll('table tbody tr')].find(r=>r.innerText.includes('تمور سيوة'))
  return row ? row.querySelector('input').value : ''
})
check('admin edits commission rate', commSet && commNow === '11', `value=${commNow}`)

console.log(results.join('\n'))
await b.close()

import React, { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useApp } from '../data/store'
import { money } from '../lib/format'
import { stockOf } from '../data/select'
import { Icon } from '../components/icons'
import { ProductCard } from '../components/ProductCard'
import { Empty } from '../components/ui'

type Sort = 'new' | 'priceAsc' | 'priceDesc' | 'rating'

export default function Browse() {
  const { db, lang, t } = useApp()
  const [params, setParams] = useSearchParams()
  const cat = params.get('cat') ?? ''
  const q = params.get('q') ?? ''
  const [vendor, setVendor] = useState('')
  const [sort, setSort] = useState<Sort>('new')
  const [min, setMin] = useState('')
  const [max, setMax] = useState('')
  const [inStock, setInStock] = useState(false)

  const results = useMemo(() => {
    let list = db.products.filter(p => p.status === 'active')
    if (cat) list = list.filter(p => db.categories.find(c => c.id === p.categoryId)?.slug === cat)
    if (vendor) list = list.filter(p => p.merchantId === vendor)
    if (q.trim()) {
      const needle = q.trim().toLowerCase()
      list = list.filter(p => [p.titleAr, p.titleEn, p.descAr, p.descEn].join(' ').toLowerCase().includes(needle))
    }
    if (min) list = list.filter(p => p.price >= Number(min))
    if (max) list = list.filter(p => p.price <= Number(max))
    if (inStock) list = list.filter(p => stockOf(db, p.id) > 0)
    const sorted = [...list]
    if (sort === 'priceAsc') sorted.sort((a, b) => a.price - b.price)
    if (sort === 'priceDesc') sorted.sort((a, b) => b.price - a.price)
    if (sort === 'rating') sorted.sort((a, b) => b.rating - a.rating)
    if (sort === 'new') sorted.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    return sorted
  }, [db, cat, vendor, q, min, max, inStock, sort])

  const activeCat = db.categories.find(c => c.slug === cat)

  return (
    <div className="container section--tight" style={{ paddingBlock: 32 }}>
      <div className="page-head">
        <div>
          <span className="eyebrow">{lang === 'ar' ? 'السوق' : 'Market'}</span>
          <h1 className="h1" style={{ marginTop: 6 }}>{activeCat ? (lang === 'ar' ? activeCat.nameAr : activeCat.nameEn) : t('browse.title')}</h1>
          <p>{t('browse.results', { n: results.length })}{q ? ` · “${q}”` : ''}</p>
        </div>
        <div className="row">
          <span className="label">{t('browse.sort')}</span>
          <select className="select" value={sort} onChange={e => setSort(e.target.value as Sort)} style={{ width: 180 }}>
            <option value="new">{t('browse.sort.new')}</option>
            <option value="priceAsc">{t('browse.sort.priceAsc')}</option>
            <option value="priceDesc">{t('browse.sort.priceDesc')}</option>
            <option value="rating">{t('browse.sort.rating')}</option>
          </select>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '236px minmax(0,1fr)', alignItems: 'start', gap: 28 }}>
        <aside className="card card--pad" style={{ position: 'sticky', top: 92 }}>
          <div className="row row--between mb-16">
            <strong className="small">{t('browse.filters')}</strong>
            <button className="btn btn--quiet btn--sm" onClick={() => { setParams({}); setVendor(''); setMin(''); setMax(''); setInStock(false) }}>{t('browse.clear')}</button>
          </div>
          <div className="field mb-16">
            <span className="label">{t('browse.category')}</span>
            <div className="filter-list">
              <button className={`filter-item ${!cat ? 'on' : ''}`} onClick={() => setParams(q ? { q } : {})}>{t('browse.all')}</button>
              {db.categories.map(c => (
                <button key={c.id} className={`filter-item ${cat === c.slug ? 'on' : ''}`}
                  onClick={() => { const next: Record<string, string> = { cat: c.slug }; if (q) next.q = q; setParams(next) }}>
                  {lang === 'ar' ? c.nameAr : c.nameEn}
                </button>
              ))}
            </div>
          </div>
          <div className="field mb-16">
            <span className="label">{t('browse.vendor')}</span>
            <select className="select" value={vendor} onChange={e => setVendor(e.target.value)}>
              <option value="">{t('browse.all')}</option>
              {db.merchants.filter(m => m.status === 'active').map(m => (
                <option key={m.id} value={m.id}>{lang === 'ar' ? m.nameAr : m.nameEn}</option>
              ))}
            </select>
          </div>
          <div className="field mb-16">
            <span className="label">{t('browse.price')}</span>
            <div className="row" style={{ gap: 8 }}>
              <input className="input" placeholder={t('common.from')} value={min} onChange={e => setMin(e.target.value.replace(/\D/g, ''))} />
              <input className="input" placeholder={t('common.to')} value={max} onChange={e => setMax(e.target.value.replace(/\D/g, ''))} />
            </div>
          </div>
          <label className="row small" style={{ gap: 8, cursor: 'pointer' }}>
            <input type="checkbox" checked={inStock} onChange={e => setInStock(e.target.checked)} style={{ accentColor: 'var(--pine)' }} />
            {t('browse.inStockOnly')}
          </label>
        </aside>

        <div>
          {results.length === 0 ? (
            <div className="card"><Empty icon="search" title={t('browse.empty')} hint={lang === 'ar' ? 'جرّب تقلل الفلاتر أو تدوّر بكلمة تانية.' : 'Try fewer filters or another search word.'}
              action={<Link to="/shop" className="btn btn--ghost btn--sm mt-8">{t('browse.clear')}</Link>} /></div>
          ) : (
            <div className="grid grid-3">
              {results.map(p => <ProductCard key={p.id} productId={p.id} />)}
            </div>
          )}
          <div className="row muted small mt-24" style={{ justifyContent: 'space-between' }}>
            <span>{t('browse.results', { n: results.length })}</span>
            <span className="num">{money(results.reduce((s, p) => s + p.price, 0), lang)} {lang === 'ar' ? 'إجمالي القيمة' : 'total value'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

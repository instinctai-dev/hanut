import React, { useState } from 'react'
import { useApp, type ProductDraft } from '../../data/store'
import type { Motif, Product } from '../../data/types'
import { Art } from '../../components/art'
import { Field, Modal } from '../../components/ui'
import { Icon } from '../../components/icons'

const motifs: Motif[] = ['bowl', 'vase', 'plate', 'textile', 'rug', 'cushion', 'abaya', 'scarf', 'bottle', 'incense', 'dates', 'jar', 'headphone', 'speaker', 'charger', 'cable', 'copper']

export function ProductEditor({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { db, lang, t, merchant, saveProduct } = useApp()
  const variants = product ? db.variants.filter(v => v.productId === product.id) : []
  const [form, setForm] = useState({
    titleAr: product?.titleAr ?? '',
    titleEn: product?.titleEn ?? '',
    descAr: product?.descAr ?? '',
    descEn: product?.descEn ?? '',
    categoryId: product?.categoryId ?? db.categories[0].id,
    price: product?.price ?? 0,
    compareAt: product?.compareAt ?? null,
    motif: product?.motif ?? ('bowl' as Motif),
    tone: product?.tone ?? 1,
    status: product?.status ?? 'draft',
  })
  const [rows, setRows] = useState(variants.length
    ? variants.map(v => ({ id: v.id, labelAr: v.labelAr, labelEn: v.labelEn, sku: v.sku, price: v.price, stock: v.stock }))
    : [{ id: '', labelAr: 'افتراضي', labelEn: 'Default', sku: '', price: form.price, stock: 10 }])
  const [error, setError] = useState('')

  const submit = () => {
    if (!form.titleAr.trim()) { setError(lang === 'ar' ? 'اسم المنتج مطلوب.' : 'Product name is required.'); return }
    const draft: ProductDraft = {
      id: product?.id, merchantId: merchant!.id, categoryId: form.categoryId,
      titleAr: form.titleAr, titleEn: form.titleEn || form.titleAr,
      descAr: form.descAr, descEn: form.descEn || form.descAr,
      price: Number(form.price) || 0, compareAt: form.compareAt ? Number(form.compareAt) : null,
      motif: form.motif, tone: form.tone, status: form.status as 'active' | 'draft',
      variants: rows.map(r => ({ ...r, price: Number(r.price) || Number(form.price) || 0, stock: Number(r.stock) || 0 })),
    }
    saveProduct(draft)
    onClose()
  }

  return (
    <Modal title={product ? t('dash.editProduct') : t('dash.addProduct')} onClose={onClose} wide
      footer={<>
        <button className="btn btn--ghost" onClick={onClose}>{t('cta.cancel')}</button>
        <button className="btn btn--primary" onClick={submit}>{t('cta.save')}</button>
      </>}>
      {error && <div className="notice" style={{ background: 'var(--red-50)', borderColor: '#ecd2cb', color: 'var(--red)' }}>{error}</div>}
      <div className="grid grid-2" style={{ gap: 16 }}>
        <Field label={`${t('dash.productTitle')} (ع)`}><input className="input" value={form.titleAr} onChange={e => setForm({ ...form, titleAr: e.target.value })} /></Field>
        <Field label={`${t('dash.productTitle')} (EN)`}><input className="input" value={form.titleEn} onChange={e => setForm({ ...form, titleEn: e.target.value })} /></Field>
      </div>
      <div className="grid grid-2" style={{ gap: 16 }}>
        <Field label={`${t('dash.productDesc')} (ع)`}><textarea className="textarea" value={form.descAr} onChange={e => setForm({ ...form, descAr: e.target.value })} /></Field>
        <Field label={`${t('dash.productDesc')} (EN)`}><textarea className="textarea" value={form.descEn} onChange={e => setForm({ ...form, descEn: e.target.value })} /></Field>
      </div>
      <div className="grid grid-3" style={{ gap: 16 }}>
        <Field label={t('dash.category')}>
          <select className="select" value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}>
            {db.categories.map(c => <option key={c.id} value={c.id}>{lang === 'ar' ? c.nameAr : c.nameEn}</option>)}
          </select>
        </Field>
        <Field label={t('dash.price')}><input className="input" inputMode="numeric" value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value.replace(/\D/g, '')) })} /></Field>
        <Field label={t('dash.compareAt')}><input className="input" inputMode="numeric" value={form.compareAt ?? ''} onChange={e => setForm({ ...form, compareAt: e.target.value ? Number(e.target.value.replace(/\D/g, '')) : null })} /></Field>
      </div>

      <div>
        <span className="label">{lang === 'ar' ? 'شكل المنتج' : 'Product art'}</span>
        <div className="row mt-8" style={{ gap: 12 }}>
          <div style={{ width: 120, borderRadius: 10, overflow: 'hidden', border: '1px solid var(--line)' }}><Art motif={form.motif} tone={form.tone} /></div>
          <div className="grow">
            <select className="select" value={form.motif} onChange={e => setForm({ ...form, motif: e.target.value as Motif })}>
              {motifs.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            <div className="row mt-8" style={{ gap: 6 }}>
              {[0, 1, 2, 3, 4, 5].map(tn => (
                <button key={tn} onClick={() => setForm({ ...form, tone: tn })} aria-label={`tone ${tn}`}
                  style={{ width: 24, height: 24, borderRadius: 6, border: form.tone === tn ? '2px solid var(--ink)' : '1px solid var(--line)', background: ['#9FC4B7', '#C9B79A', '#D8C79A', '#B9C7A8', '#D3B3AC', '#D6BC9B'][tn] }} />
              ))}
            </div>
          </div>
          <label className="row small" style={{ gap: 8, alignSelf: 'flex-end' }}>
            <input type="checkbox" checked={form.status === 'active'} onChange={e => setForm({ ...form, status: e.target.checked ? 'active' : 'draft' })} style={{ accentColor: 'var(--pine)' }} />
            {t('dash.publish')}
          </label>
        </div>
      </div>

      <div>
        <div className="row row--between mb-8">
          <span className="label">{t('dash.variants')}</span>
          <button className="btn btn--ghost btn--sm" onClick={() => setRows([...rows, { id: '', labelAr: '', labelEn: '', sku: '', price: form.price, stock: 0 }])}>
            <Icon name="plus" size={14} />{t('dash.addVariant')}
          </button>
        </div>
        <div className="stack" style={{ gap: 8 }}>
          {rows.map((r, i) => (
            <div className="grid" key={i} style={{ gridTemplateColumns: '1.3fr 1.3fr 1fr .8fr .7fr auto', gap: 8 }}>
              <input className="input" placeholder="الاختيار" value={r.labelAr} onChange={e => setRows(rows.map((x, j) => j === i ? { ...x, labelAr: e.target.value } : x))} />
              <input className="input" placeholder="Option" value={r.labelEn} onChange={e => setRows(rows.map((x, j) => j === i ? { ...x, labelEn: e.target.value } : x))} />
              <input className="input" placeholder="SKU" value={r.sku} onChange={e => setRows(rows.map((x, j) => j === i ? { ...x, sku: e.target.value } : x))} />
              <input className="input" placeholder="Price" inputMode="numeric" value={r.price} onChange={e => setRows(rows.map((x, j) => j === i ? { ...x, price: Number(e.target.value.replace(/\D/g, '')) } : x))} />
              <input className="input" placeholder="Stock" inputMode="numeric" value={r.stock} onChange={e => setRows(rows.map((x, j) => j === i ? { ...x, stock: Number(e.target.value.replace(/\D/g, '')) } : x))} />
              <button className="icon-btn" onClick={() => setRows(rows.filter((_, j) => j !== i))} aria-label="remove"><Icon name="trash" size={15} /></button>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  )
}

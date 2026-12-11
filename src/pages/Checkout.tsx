import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../data/store'
import { cartTotals } from '../data/select'
import { money } from '../lib/format'
import { Icon } from '../components/icons'
import { Empty, Field } from '../components/ui'
import type { Order } from '../data/types'
import { config } from '../config'

export default function Checkout() {
  const { db, lang, t, placeOrder } = useApp()
  const nav = useNavigate()
  const { groups, subtotal, shipping, total, count } = cartTotals(db)
  const [form, setForm] = useState({ name: '', phone: '', city: '', address: '', notes: '' })
  const [method, setMethod] = useState<Order['paymentMethod']>('card')
  const [error, setError] = useState('')

  if (!count) {
    return <div className="container section"><div className="card"><Empty title={t('cart.empty')} action={<Link className="btn btn--primary mt-8" to="/shop">{t('cta.browse')}</Link>} /></div></div>
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.phone.trim() || !form.city.trim() || !form.address.trim()) {
      setError(lang === 'ar' ? 'كمّل بيانات التوصيل الأول.' : 'Fill in the delivery details first.')
      return
    }
    const order = placeOrder({ customerName: form.name, phone: form.phone, city: form.city, address: form.address, notes: form.notes, paymentMethod: method })
    nav(`/order/${order.id}`)
  }

  const methods: Array<{ id: Order['paymentMethod']; label: string; icon: string; hint: string }> = [
    { id: 'card', label: t('checkout.card'), icon: 'card', hint: lang === 'ar' ? 'فيزا / ماستركارد — تجريبي' : 'Visa / Mastercard — demo' },
    { id: 'wallet', label: t('checkout.wallet'), icon: 'wallet', hint: lang === 'ar' ? 'فودافون كاش — تجريبي' : 'Mobile wallet — demo' },
    { id: 'cod', label: t('checkout.cod'), icon: 'bag', hint: lang === 'ar' ? 'بتدفع للمندوب' : 'Pay the courier' },
  ]

  return (
    <div className="container" style={{ paddingBlock: 32 }}>
      <div className="page-head">
        <div>
          <span className="eyebrow">{t('checkout.title')}</span>
          <h1 className="h1" style={{ marginTop: 6 }}>{t('checkout.title')}</h1>
          <p>{t('checkout.splitNote', { n: groups.length })}</p>
        </div>
      </div>

      <form className="cart-layout" onSubmit={submit}>
        <div className="stack" style={{ gap: 16 }}>
          <div className="card card--pad">
            <h3 className="h3 mb-16">{t('checkout.contact')}</h3>
            <div className="grid grid-2">
              <Field label={t('checkout.name')}><input className="input" value={form.name} onChange={set('name')} placeholder={lang === 'ar' ? 'مثال: سلمى منصور' : 'e.g. Salma Mansour'} /></Field>
              <Field label={t('checkout.phone')}><input className="input" value={form.phone} onChange={set('phone')} placeholder="01xxxxxxxxx" inputMode="tel" /></Field>
              <Field label={t('checkout.city')}><input className="input" value={form.city} onChange={set('city')} placeholder={lang === 'ar' ? 'القاهرة' : 'Cairo'} /></Field>
              <Field label={t('checkout.address')}><input className="input" value={form.address} onChange={set('address')} placeholder={lang === 'ar' ? 'شارع، رقم العمارة، الدور' : 'Street, building, floor'} /></Field>
            </div>
            <div className="mt-16">
              <Field label={t('checkout.notes')}><textarea className="textarea" value={form.notes} onChange={set('notes')} /></Field>
            </div>
          </div>

          <div className="card card--pad">
            <h3 className="h3 mb-16">{t('checkout.payment')}</h3>
            {methods.map(m => (
              <label className={`pay-option ${method === m.id ? 'on' : ''}`} key={m.id}>
                <input type="radio" name="pay" checked={method === m.id} onChange={() => setMethod(m.id)} />
                <Icon name={m.icon} size={18} />
                <span className="grow">
                  <span style={{ display: 'block', fontWeight: 600, fontSize: '.9rem' }}>{m.label}</span>
                  <span className="tiny muted">{m.hint}</span>
                </span>
              </label>
            ))}
            <div className="notice mt-16"><Icon name="shield" size={16} />{t('checkout.demoNote')}{config.payments.live ? '' : ` (${config.payments.provider})`}</div>
          </div>

          <div className="card card--pad">
            <h3 className="h3 mb-16">{t('order.items')}</h3>
            {groups.map(g => (
              <div key={g.merchant.id} className="mb-16">
                <div className="row small mb-8" style={{ gap: 8 }}>
                  <span className="avatar" style={{ width: 22, height: 22, fontSize: '.7rem' }}>{g.merchant.letter}</span>
                  <strong>{lang === 'ar' ? g.merchant.nameAr : g.merchant.nameEn}</strong>
                  <span className="spacer" />
                  <span className="tiny muted">{g.freeShipping ? t('cart.free') : money(g.shipping, lang)}</span>
                </div>
                {g.lines.map(l => (
                  <div className="ticket-line" key={l.variant.id}>
                    <span>{lang === 'ar' ? l.product.titleAr : l.product.titleEn} × {l.qty}</span>
                    <span className="leader" />
                    <span className="num">{money(l.lineTotal, lang)}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <aside className="card card--pad summary">
          <h3 className="h3 mb-16">{t('checkout.summary')}</h3>
          <div className="summary__row"><span className="muted">{t('cart.subtotal')}</span><span className="num">{money(subtotal, lang)}</span></div>
          <div className="summary__row"><span className="muted">{t('cart.shipping')}</span><span className="num">{money(shipping, lang)}</span></div>
          <div className="summary__total"><span>{t('cart.total')}</span><strong className="num">{money(total, lang)}</strong></div>
          {error && <div className="notice mt-16" style={{ background: 'var(--red-50)', borderColor: '#ecd2cb', color: 'var(--red)' }}>{error}</div>}
          <button className="btn btn--primary btn--block mt-16" type="submit">{t('checkout.place')}<Icon name="arrow" size={15} /></button>
          <p className="tiny muted mt-8 text-center">{lang === 'ar' ? 'بالضغط على التأكيد بتوافق على سياسة الشحن والإرجاع لكل تاجر.' : 'Placing the order accepts each merchant’s shipping and returns policy.'}</p>
        </aside>
      </form>
    </div>
  )
}

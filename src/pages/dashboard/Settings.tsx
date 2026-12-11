import React, { useState } from 'react'
import { useApp } from '../../data/store'
import { CoverBand } from '../../components/art'
import { Field } from '../../components/ui'
import { Icon } from '../../components/icons'

export default function Settings() {
  const { lang, t, merchant, updateMerchant } = useApp()
  const [form, setForm] = useState({
    nameAr: merchant!.nameAr, nameEn: merchant!.nameEn, taglineAr: merchant!.taglineAr, taglineEn: merchant!.taglineEn,
    aboutAr: merchant!.aboutAr, aboutEn: merchant!.aboutEn, cityAr: merchant!.cityAr, cityEn: merchant!.cityEn,
    shippingFee: merchant!.shippingFee, freeShippingOver: merchant!.freeShippingOver, returnsDays: merchant!.returnsDays,
  })
  const [saved, setSaved] = useState(false)

  const save = () => {
    updateMerchant(merchant!.id, {
      ...form, shippingFee: Number(form.shippingFee), freeShippingOver: Number(form.freeShippingOver), returnsDays: Number(form.returnsDays),
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2200)
  }

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">{t('dash.settings')}</span>
          <h1>{t('dash.settings')}</h1>
          <p>{lang === 'ar' ? 'الاسم والوصف والشحن — كل حاجة بتظهر في صفحة الدكان على طول.' : 'Name, copy and shipping, all reflected on your storefront immediately.'}</p>
        </div>
        <div className="row">
          {saved && <span className="badge badge--pine">{t('dash.saved')}</span>}
          <button className="btn btn--primary" onClick={save}>{t('cta.save')}</button>
        </div>
      </div>

      <div className="card card--flush mb-24">
        <div style={{ height: 120, overflow: 'hidden' }}><CoverBand tone={merchant!.tone} /></div>
        <div className="card-body row" style={{ gap: 14 }}>
          <span className="avatar avatar--xl" style={{ background: '#fff' }}>{merchant!.letter}</span>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>{form.nameAr}</div>
            <div className="small muted">{form.taglineAr}</div>
            <div className="tiny muted">/vendor/{merchant!.slug}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <div className="card card--pad stack" style={{ gap: 14 }}>
          <h3 className="h3">{lang === 'ar' ? 'الهوية' : 'Identity'}</h3>
          <div className="grid grid-2" style={{ gap: 12 }}>
            <Field label={`${t('dash.storeName')} (ع)`}><input className="input" value={form.nameAr} onChange={e => setForm({ ...form, nameAr: e.target.value })} /></Field>
            <Field label={`${t('dash.storeName')} (EN)`}><input className="input" value={form.nameEn} onChange={e => setForm({ ...form, nameEn: e.target.value })} /></Field>
          </div>
          <div className="grid grid-2" style={{ gap: 12 }}>
            <Field label={`${t('dash.storeTagline')} (ع)`}><input className="input" value={form.taglineAr} onChange={e => setForm({ ...form, taglineAr: e.target.value })} /></Field>
            <Field label={`${t('dash.storeTagline')} (EN)`}><input className="input" value={form.taglineEn} onChange={e => setForm({ ...form, taglineEn: e.target.value })} /></Field>
          </div>
          <Field label={`${t('dash.storeAbout')} (ع)`}><textarea className="textarea" value={form.aboutAr} onChange={e => setForm({ ...form, aboutAr: e.target.value })} /></Field>
          <Field label={`${t('dash.storeAbout')} (EN)`}><textarea className="textarea" value={form.aboutEn} onChange={e => setForm({ ...form, aboutEn: e.target.value })} /></Field>
        </div>

        <div className="card card--pad stack" style={{ gap: 14 }}>
          <h3 className="h3">{lang === 'ar' ? 'الشحن والمدينة' : 'Shipping & city'}</h3>
          <div className="grid grid-2" style={{ gap: 12 }}>
            <Field label={`${t('dash.storeCity')} (ع)`}><input className="input" value={form.cityAr} onChange={e => setForm({ ...form, cityAr: e.target.value })} /></Field>
            <Field label={`${t('dash.storeCity')} (EN)`}><input className="input" value={form.cityEn} onChange={e => setForm({ ...form, cityEn: e.target.value })} /></Field>
          </div>
          <div className="grid grid-2" style={{ gap: 12 }}>
            <Field label={t('dash.shippingFee')}><input className="input" inputMode="numeric" value={form.shippingFee} onChange={e => setForm({ ...form, shippingFee: Number(e.target.value.replace(/\D/g, '')) })} /></Field>
            <Field label={t('dash.freeOver')}><input className="input" inputMode="numeric" value={form.freeShippingOver} onChange={e => setForm({ ...form, freeShippingOver: Number(e.target.value.replace(/\D/g, '')) })} /></Field>
          </div>
          <Field label={t('dash.returnsDays')}><input className="input" inputMode="numeric" value={form.returnsDays} onChange={e => setForm({ ...form, returnsDays: Number(e.target.value.replace(/\D/g, '')) })} /></Field>
          <div className="notice"><Icon name="shield" size={16} />{lang === 'ar'
            ? `عمولة المنصة على دكانك ${merchant!.commissionRate}%، وبتتحدد من الإدارة.`
            : `Your platform commission is ${merchant!.commissionRate}%, set by admin.`}</div>
        </div>
      </div>
    </>
  )
}

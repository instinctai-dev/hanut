import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../data/store'
import { Icon } from '../components/icons'
import { Field } from '../components/ui'

export default function Sell() {
  const { t, lang, applyVendor } = useApp()
  const [form, setForm] = useState({ name: '', phone: '', city: '', about: '' })
  const [sent, setSent] = useState(false)
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return
    applyVendor({ nameAr: form.name, nameEn: form.name, phone: form.phone, city: form.city || 'القاهرة', about: form.about })
    setSent(true)
  }

  const perks = [
    { icon: 'chart', title: t('vendor.perk1'), body: lang === 'ar' ? 'منتجات باختيارات ومخزون، طلبات بحالات، وإحصائيات مبيعات.' : 'Products with variants and stock, orders with statuses, sales stats.' },
    { icon: 'store', title: t('vendor.perk2'), body: lang === 'ar' ? 'صفحة دكان بهوية بسيطة ولينك تقدر تبعته لأي حد.' : 'A storefront with its own link you can share anywhere.' },
    { icon: 'wallet', title: t('vendor.perk3'), body: lang === 'ar' ? 'كل طلب بيحسب عمولته، والمستحق بيظهر قبل التحويل.' : 'Every order carries its commission, and your balance is visible before payout.' },
  ]

  return (
    <div className="container" style={{ paddingBlock: 40 }}>
      <div className="grid grid-2" style={{ gap: 40, alignItems: 'start' }}>
        <div>
          <span className="eyebrow">{t('nav.sell')}</span>
          <h1 className="display" style={{ fontSize: 'clamp(2rem,3.4vw,2.9rem)', marginBlock: '12px 14px' }}>{t('vendor.become')}</h1>
          <p className="lead">{t('vendor.becomeSub')}</p>
          <div className="stack mt-24" style={{ gap: 18 }}>
            {perks.map(p => (
              <div className="row" key={p.title} style={{ alignItems: 'flex-start', gap: 14 }}>
                <span className="empty__ico" style={{ width: 40, height: 40, borderRadius: 12, flex: 'none' }}><Icon name={p.icon} size={18} /></span>
                <div>
                  <div style={{ fontWeight: 600 }}>{p.title}</div>
                  <div className="small muted">{p.body}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="card card--pad mt-24" style={{ background: 'var(--pine)', color: '#dcebe4', border: 0 }}>
            <div className="row row--between">
              <div>
                <div className="tiny" style={{ color: '#a9c6b9' }}>{t('admin.rate')}</div>
                <div className="num" style={{ fontSize: '1.6rem', color: '#fff' }}>8% – 15%</div>
              </div>
              <div>
                <div className="tiny" style={{ color: '#a9c6b9' }}>{lang === 'ar' ? 'التحويل' : 'Payouts'}</div>
                <div style={{ color: '#fff' }}>{lang === 'ar' ? 'كل أسبوعين' : 'Every two weeks'}</div>
              </div>
              <div>
                <div className="tiny" style={{ color: '#a9c6b9' }}>{lang === 'ar' ? 'الاشتراك' : 'Monthly fee'}</div>
                <div style={{ color: '#fff' }}>{lang === 'ar' ? 'مفيش' : 'None'}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card card--pad">
          {sent ? (
            <div className="text-center" style={{ paddingBlock: 30 }}>
              <span className="empty__ico" style={{ marginInline: 'auto', background: 'var(--pine)', color: 'var(--saffron)' }}><Icon name="check" size={24} /></span>
              <h2 className="h2 mt-16">{t('vendor.submitted')}</h2>
              <p className="muted small mt-8">{t('vendor.submittedHint')}</p>
              <div className="row mt-24" style={{ justifyContent: 'center' }}>
                <Link to="/admin" className="btn btn--primary btn--sm">{lang === 'ar' ? 'شوفها في الإدارة' : 'See it in admin'}</Link>
                <Link to="/" className="btn btn--ghost btn--sm">{t('brand.name')}</Link>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="stack" style={{ gap: 14 }}>
              <h3 className="h3">{lang === 'ar' ? 'بيانات الدكان' : 'Shop details'}</h3>
              <Field label={t('vendor.formName')}><input className="input" value={form.name} onChange={set('name')} placeholder={lang === 'ar' ? 'مثال: ورشة النحاس' : 'e.g. El-Nohas Workshop'} /></Field>
              <Field label={t('vendor.formPhone')}><input className="input" value={form.phone} onChange={set('phone')} placeholder="01xxxxxxxxx" inputMode="tel" /></Field>
              <Field label={t('vendor.formCity')}><input className="input" value={form.city} onChange={set('city')} placeholder={lang === 'ar' ? 'القاهرة' : 'Cairo'} /></Field>
              <Field label={t('vendor.formAbout')} hint={lang === 'ar' ? 'سطرين عن اللي بتصنعه أو بتبيعه.' : 'Two lines about what you make or sell.'}>
                <textarea className="textarea" value={form.about} onChange={set('about')} />
              </Field>
              <button className="btn btn--primary btn--block" type="submit">{t('vendor.submit')}</button>
              <p className="tiny muted text-center">{lang === 'ar' ? 'الطلب بيروح للإدارة للمراجعة، وبعدها الدكان بيتفتح وتبدأ تنشر منتجاتك.' : 'Applications go to admin review, then the shop opens and you start publishing.'}</p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

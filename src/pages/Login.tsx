import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../data/store'
import { Icon } from '../components/icons'

export default function Login() {
  const { t, lang, db, login } = useApp()
  const nav = useNavigate()
  const personas = [
    { id: 'u-shopper', icon: 'bag', title: t('login.shopper'), desc: t('login.shopperDesc'), to: '/shop' },
    { id: 'u-merchant', icon: 'store', title: t('login.merchant'), desc: t('login.merchantDesc'), to: '/dashboard' },
    { id: 'u-admin', icon: 'shield', title: t('login.admin'), desc: t('login.adminDesc'), to: '/admin' },
  ]
  return (
    <div className="container container--narrow">
      <div className="login-wrap">
        <div style={{ width: '100%' }}>
          <div className="text-center mb-24">
            <span className="eyebrow">{t('login.title')}</span>
            <h1 className="h1 mt-8">{t('login.title')}</h1>
            <p className="muted small mt-8" style={{ maxWidth: 460, marginInline: 'auto' }}>{t('login.sub')}</p>
          </div>
          <div className="grid grid-3">
            {personas.map(p => {
              const user = db.users.find(u => u.id === p.id)!
              return (
                <button key={p.id} className="persona" onClick={() => { login(p.id); nav(p.to) }}>
                  <span className="persona__ico"><Icon name={p.icon} size={20} /></span>
                  <div>
                    <div style={{ fontWeight: 600 }}>{p.title}</div>
                    <div className="tiny muted">{user.nameAr} · {user.phone}</div>
                  </div>
                  <p className="tiny muted">{p.desc}</p>
                  <span className="btn btn--ghost btn--sm" style={{ alignSelf: 'flex-start' }}>{t('login.enter')}<Icon name="arrow" size={13} /></span>
                </button>
              )
            })}
          </div>
          <div className="text-center mt-24">
            <button className="btn btn--quiet" onClick={() => nav('/shop')}>{t('login.guest')}</button>
          </div>
        </div>
      </div>
    </div>
  )
}

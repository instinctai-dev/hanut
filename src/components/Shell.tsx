import React from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useApp } from '../data/store'
import { Icon, BrandMark } from './icons'

const dashLinks = [
  { to: '/dashboard', end: true, icon: 'grid', key: 'dash.overview' },
  { to: '/dashboard/products', icon: 'box', key: 'dash.products' },
  { to: '/dashboard/orders', icon: 'bag', key: 'dash.orders' },
  { to: '/dashboard/payouts', icon: 'wallet', key: 'dash.payouts' },
  { to: '/dashboard/settings', icon: 'settings', key: 'dash.settings' },
]
const adminLinks = [
  { to: '/admin', end: true, icon: 'grid', key: 'admin.overview' },
  { to: '/admin/merchants', icon: 'store', key: 'admin.merchants' },
  { to: '/admin/orders', icon: 'bag', key: 'admin.orders' },
  { to: '/admin/payouts', icon: 'wallet', key: 'admin.payouts' },
]

export function DashboardShell() {
  const { t, lang, user, merchant, logout } = useApp()
  const nav = useNavigate()
  if (!user || user.role !== 'merchant' || !merchant) {
    return (
      <div className="container section">
        <div className="card card--pad text-center">
          <h2 className="h2">{lang === 'ar' ? 'محتاج تسجل دخول كتاجر' : 'Sign in as a merchant'}</h2>
          <p className="muted small mt-8">{lang === 'ar' ? 'اللوحة دي خاصة بأصحاب الدكاكين.' : 'This hub belongs to shop owners.'}</p>
          <Link to="/login" className="btn btn--primary mt-16">{t('nav.login')}</Link>
        </div>
      </div>
    )
  }
  return (
    <div className="shell">
      <aside className="side">
        <div className="side__brand">
          <BrandMark size={30} />
          <div><div className="side__name">{lang === 'ar' ? 'لوحة التاجر' : 'Merchant hub'}</div><div className="side__sub">{t('brand.name')}</div></div>
        </div>
        <div className="side__group">{lang === 'ar' ? 'الدكان' : 'Shop'}</div>
        {dashLinks.map(l => (
          <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'active' : '')}>
            <Icon name={l.icon} size={17} />{t(l.key)}
          </NavLink>
        ))}
        <div className="side__group">{lang === 'ar' ? 'روابط' : 'Links'}</div>
        <Link to={`/vendor/${merchant.slug}`}><Icon name="store" size={17} />{t('dash.storefront')}</Link>
        <Link to="/shop"><Icon name="search" size={17} />{t('nav.shop')}</Link>
        <div className="side__foot">
          <div className="side__store">
            <span className="avatar">{merchant.letter}</span>
            <div style={{ minWidth: 0 }}>
              <div style={{ color: '#fff', fontSize: '.86rem', fontWeight: 600 }}>{lang === 'ar' ? merchant.nameAr : merchant.nameEn}</div>
              <div className="side__sub">{lang === 'ar' ? merchant.cityAr : merchant.cityEn}</div>
            </div>
          </div>
          <button className="btn btn--ghost btn--sm btn--block mt-8" onClick={() => { logout(); nav('/') }}>
            <Icon name="logout" size={15} />{t('nav.logout')}
          </button>
        </div>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  )
}

export function AdminShell() {
  const { t, lang, user, logout } = useApp()
  const nav = useNavigate()
  if (!user || user.role !== 'admin') {
    return (
      <div className="container section">
        <div className="card card--pad text-center">
          <h2 className="h2">{lang === 'ar' ? 'الدخول ده لإدارة المنصة' : 'Admin access only'}</h2>
          <Link to="/login" className="btn btn--primary mt-16">{t('nav.login')}</Link>
        </div>
      </div>
    )
  }
  return (
    <div className="shell">
      <aside className="side side--admin">
        <div className="side__brand">
          <BrandMark size={30} />
          <div><div className="side__name">{t('nav.admin')}</div><div className="side__sub">{t('brand.name')}</div></div>
        </div>
        <div className="side__group">{lang === 'ar' ? 'المنصة' : 'Platform'}</div>
        {adminLinks.map(l => (
          <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'active' : '')}>
            <Icon name={l.icon} size={17} />{t(l.key)}
          </NavLink>
        ))}
        <div className="side__foot">
          <button className="btn btn--ghost btn--sm btn--block" onClick={() => { logout(); nav('/') }}>
            <Icon name="logout" size={15} />{t('nav.logout')}
          </button>
        </div>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  )
}

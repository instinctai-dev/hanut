import React, { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../data/store'
import { cartTotals } from '../data/select'
import { Icon, BrandMark } from './icons'

function LangToggle() {
  const { lang, setLang } = useApp()
  return (
    <div className="lang-toggle" role="group" aria-label="language">
      <button className={lang === 'ar' ? 'on' : ''} onClick={() => setLang('ar')}>ع</button>
      <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
    </div>
  )
}

export function Header() {
  const { t, db, user, logout, lang } = useApp()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const cart = cartTotals(db)

  return (
    <>
      <div className="topbar">
        <div className="container topbar__inner">
          <div className="topbar__items">
            <span>{lang === 'ar' ? 'توصيل لكل محافظات مصر' : 'Delivery across Egypt'}</span>
            <span>{lang === 'ar' ? 'شحن مجاني فوق ٧٥٠ ج.م من نفس الدكان' : 'Free shipping over EGP 750 per shop'}</span>
            <span>{t('common.demo')}</span>
          </div>
          <Link to="/sell">{lang === 'ar' ? 'افتح دكانك على حانوت ←' : 'Open your shop on Hanut →'}</Link>
        </div>
      </div>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand">
            <BrandMark />
            <span>
              <span className="brand__name" style={{ display: 'block' }}>{t('brand.name')}</span>
              <span className="brand__sub">{t('brand.tagline')}</span>
            </span>
          </Link>
          <nav className="nav">
            <NavLink to="/shop" className={({ isActive }) => (isActive ? 'active' : '')}>{t('nav.shop')}</NavLink>
            <NavLink to="/vendors" className={({ isActive }) => (isActive ? 'active' : '')}>{t('nav.vendors')}</NavLink>
            <NavLink to="/sell" className={({ isActive }) => (isActive ? 'active' : '')}>{t('nav.sell')}</NavLink>
          </nav>
          <form
            className="searchbar grow"
            style={{ maxWidth: 340 }}
            onSubmit={e => { e.preventDefault(); nav(`/shop?q=${encodeURIComponent(q)}`) }}
          >
            <Icon name="search" size={16} />
            <input className="input" value={q} onChange={e => setQ(e.target.value)} placeholder={t('nav.search')} />
          </form>
          <div className="header-tools">
            <Link to="/shop" className="icon-btn mobile-only" aria-label={t('nav.shop')}><Icon name="search" size={17} /></Link>
            <LangToggle />
            {user?.role === 'merchant' && <Link to="/dashboard" className="btn btn--ghost btn--sm">{t('nav.dashboard')}</Link>}
            {user?.role === 'admin' && <Link to="/admin" className="btn btn--ghost btn--sm">{t('nav.admin')}</Link>}
            {user ? (
              <button className="icon-btn" title={t('nav.logout')} onClick={() => { logout(); nav('/') }}><Icon name="logout" size={17} /></button>
            ) : (
              <Link to="/login" className="btn btn--ghost btn--sm">{t('nav.login')}</Link>
            )}
            <Link to="/cart" className="icon-btn" aria-label={t('nav.cart')}>
              <Icon name="cart" size={18} />
              {cart.count > 0 && <span className="cart-count">{cart.count}</span>}
            </Link>
          </div>
        </div>
      </header>
    </>
  )
}

export function Footer() {
  const { t, lang } = useApp()
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <Link to="/" className="brand" style={{ marginBottom: 12 }}>
              <BrandMark />
              <span className="brand__name">{t('brand.name')}</span>
            </Link>
            <p style={{ maxWidth: 280 }}>{lang === 'ar'
              ? 'منصة واحدة فيها دكاكين كتير: كل تاجر بيدير منتجاته وشحنه من لوحة تحكم، والمتسوق بيلاقي كل حاجة في مكان واحد.'
              : 'One platform, many shops: each merchant runs products and shipping from a dashboard, and shoppers find everything in one place.'}</p>
          </div>
          <div>
            <h4>{t('footer.shop')}</h4>
            <Link to="/shop">{t('browse.title')}</Link>
            <Link to="/vendors">{t('nav.vendors')}</Link>
            <Link to="/cart">{t('nav.cart')}</Link>
          </div>
          <div>
            <h4>{t('footer.sell')}</h4>
            <Link to="/sell">{t('nav.sell')}</Link>
            <Link to="/login">{t('nav.dashboard')}</Link>
          </div>
          <div>
            <h4>{t('footer.about')}</h4>
            <Link to="/about">{lang === 'ar' ? 'إزاي حانوت بيشتغل' : 'How Hanut works'}</Link>
            <Link to="/about">{lang === 'ar' ? 'العمولة والتحويلات' : 'Commission and payouts'}</Link>
          </div>
        </div>
        <div className="footer__bottom">
          <span>{t('footer.rights')}</span>
          <span className="num">{lang === 'ar' ? 'صُنع في مصر' : 'Built in Egypt'}</span>
        </div>
      </div>
    </footer>
  )
}

export function SiteLayout() {
  const { pathname } = useLocation()
  const inApp = pathname.startsWith('/dashboard') || pathname.startsWith('/admin')
  return (
    <>
      <Header />
      <main style={{ flex: 1 }}><Outlet /></main>
      {!inApp && <Footer />}
    </>
  )
}

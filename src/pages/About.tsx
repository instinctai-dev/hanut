import React from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../data/store'
import { Icon } from '../components/icons'

export default function About() {
  const { lang, t } = useApp()
  const steps = [
    { n: '01', title: lang === 'ar' ? 'التاجر بيفتح دكان' : 'A merchant opens a shop', body: lang === 'ar' ? 'بيقدم طلب من صفحة "افتح دكانك"، والإدارة بتراجعه وبتفعّله بنسبة عمولة.' : 'They apply from the open-a-shop page; admin reviews it and activates it with a commission rate.' },
    { n: '02', title: lang === 'ar' ? 'بينشر منتجاته' : 'They publish products', body: lang === 'ar' ? 'من لوحة التاجر: منتجات، اختيارات، مخزون، وأسعار. كل حاجة بتظهر في السوق على طول.' : 'From the merchant hub: products, variants, stock and prices, live in the market immediately.' },
    { n: '03', title: lang === 'ar' ? 'المتسوق بيشتري من كذا دكان' : 'A shopper buys across shops', body: lang === 'ar' ? 'سلة واحدة بتتقسم على الدكاكين، وكل شحنة ليها شحنها وحالتها.' : 'One cart splits by shop; each parcel carries its own shipping and status.' },
    { n: '04', title: lang === 'ar' ? 'العمولة والمستحقات' : 'Commission and payouts', body: lang === 'ar' ? 'العمولة بتتحسب على كل بند طلب، والمستحق بيظهر للتاجر وبالإدارة.' : 'Commission is computed per order line, visible to the merchant and to admin.' },
  ]
  return (
    <div className="container container--narrow" style={{ paddingBlock: 48 }}>
      <span className="eyebrow">{t('footer.about')}</span>
      <h1 className="display" style={{ fontSize: 'clamp(2rem,3.6vw,3rem)', marginBlock: '10px 14px' }}>
        {lang === 'ar' ? 'سوق واحد، حسابات منفصلة' : 'One market, separate accounts'}
      </h1>
      <p className="lead">{lang === 'ar'
        ? 'حانوت منصة متاجر متعددة البائعين: المتسوق بيشوف كل الدكاكين، وكل تاجر بيدير دكانه لوحده، والإدارة بتراقب العمولة والتحويلات.'
        : 'Hanut is a multi-vendor marketplace: shoppers see every shop, each merchant runs their own, and admin watches commission and payouts.'}</p>

      <div className="grid grid-2 mt-32">
        {steps.map(s => (
          <div className="card card--pad" key={s.n}>
            <span className="mono-label">{s.n}</span>
            <h3 className="h3 mt-8">{s.title}</h3>
            <p className="small muted mt-8">{s.body}</p>
          </div>
        ))}
      </div>

      <div className="card card--pad mt-24">
        <h3 className="h3">{lang === 'ar' ? 'العمولة' : 'Commission'}</h3>
        <table className="table mt-8">
          <thead><tr><th>{t('admin.merchantCol')}</th><th>{t('admin.rate')}</th><th>{lang === 'ar' ? 'ملاحظة' : 'Note'}</th></tr></thead>
          <tbody>
            <tr><td>{lang === 'ar' ? 'تمور ومأكولات' : 'Pantry'}</td><td className="num">8%</td><td className="small muted">{lang === 'ar' ? 'منتجات سريعة الدوران' : 'Fast-moving goods'}</td></tr>
            <tr><td>{lang === 'ar' ? 'منسوجات وأقمشة' : 'Textiles'}</td><td className="num">10%</td><td className="small muted">{lang === 'ar' ? 'شحن أتقل' : 'Heavier shipping'}</td></tr>
            <tr><td>{lang === 'ar' ? 'خزف وصوتيات' : 'Ceramics & audio'}</td><td className="num">12%</td><td className="small muted">{lang === 'ar' ? 'النسبة الافتراضية' : 'Default rate'}</td></tr>
            <tr><td>{lang === 'ar' ? 'أزياء' : 'Fashion'}</td><td className="num">14%</td><td className="small muted">{lang === 'ar' ? 'معدل إرجاع أعلى' : 'Higher returns'}</td></tr>
            <tr><td>{lang === 'ar' ? 'عطور' : 'Fragrance'}</td><td className="num">15%</td><td className="small muted">{lang === 'ar' ? 'هامش أعلى' : 'Higher margin'}</td></tr>
          </tbody>
        </table>
      </div>

      <div className="notice mt-24">
        <Icon name="shield" size={16} />
        <span>{lang === 'ar'
          ? 'النسخة دي بتشتغل على بيانات تجريبية محلية. مخطط قاعدة البيانات وبيانات البداية موجودين في مجلد supabase وجاهزين لمشروع Supabase، والدفع متوقف على مفاتيح حقيقية.'
          : 'This build runs on local demo data. The database schema and seed live in the supabase folder, ready for a Supabase project; payments wait on real keys.'}</span>
      </div>

      <div className="row mt-24">
        <Link to="/shop" className="btn btn--primary">{t('cta.browse')}</Link>
        <Link to="/sell" className="btn btn--ghost">{t('nav.sell')}</Link>
      </div>
    </div>
  )
}

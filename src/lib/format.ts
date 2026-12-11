import type { Lang } from '../data/types'

const monthsAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function money(n: number, lang: Lang, withCurrency = true) {
  const v = Math.round(n).toLocaleString('en-US')
  if (!withCurrency) return v
  return lang === 'ar' ? `${v} ج.م` : `EGP ${v}`
}

export function shortDate(iso: string, lang: Lang) {
  const d = new Date(iso)
  const m = lang === 'ar' ? monthsAr[d.getMonth()] : monthsEn[d.getMonth()]
  return `${d.getDate()} ${m}`
}

export function fullDate(iso: string, lang: Lang) {
  const d = new Date(iso)
  const m = lang === 'ar' ? monthsAr[d.getMonth()] : monthsEn[d.getMonth()]
  return `${d.getDate()} ${m} ${d.getFullYear()}`
}

export function timeAgo(iso: string, lang: Lang) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.round(diff / 60000)
  if (mins < 60) return lang === 'ar' ? `قبل ${mins} دقيقة` : `${mins} min ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return lang === 'ar' ? `قبل ${hrs} ساعة` : `${hrs} h ago`
  const days = Math.round(hrs / 24)
  return lang === 'ar' ? `قبل ${days} يوم` : `${days} d ago`
}

export function pct(n: number) {
  return `${Math.round(n * 10) / 10}%`
}

export function ratingText(n: number) {
  return n.toFixed(1)
}

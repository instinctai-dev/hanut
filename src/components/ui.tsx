import React from 'react'
import { useApp } from '../data/store'
import { money, shortDate } from '../lib/format'
import { Icon, Star } from './icons'

export function StatusBadge({ status }: { status: string }) {
  const { t } = useApp()
  const map: Record<string, string> = {
    pending: 'badge--saffron', confirmed: 'badge--pine', shipped: 'badge--ink',
    delivered: 'badge--pine', cancelled: 'badge--red', active: 'badge--pine',
    suspended: 'badge--red', processing: 'badge--saffron', paid: 'badge--pine', draft: 'badge--muted',
  }
  return <span className={`badge ${map[status] ?? 'badge--muted'}`}>{t(`status.${status}`)}</span>
}

export function Money({ value, className = '' }: { value: number; className?: string }) {
  const { lang } = useApp()
  return <span className={`num ${className}`}>{money(value, lang)}</span>
}

export function Stat({ label, value, delta, icon }: { label: string; value: React.ReactNode; delta?: string; icon?: string }) {
  return (
    <div className="card stat">
      <span className="stat__label">{icon && <Icon name={icon} size={14} />}{label}</span>
      <span className="stat__value">{value}</span>
      {delta && <span className="stat__delta"><Icon name="arrow" size={12} />{delta}</span>}
    </div>
  )
}

export function AreaChart({ data, format }: { data: Array<{ date: string; value: number }>; format?: (n: number) => string }) {
  const { lang } = useApp()
  const w = 640, h = 170, pad = 8
  const max = Math.max(...data.map(d => d.value), 1)
  const step = data.length > 1 ? (w - pad * 2) / (data.length - 1) : 0
  const pts = data.map((d, i) => [pad + i * step, h - pad - (d.value / max) * (h - pad * 2 - 14)] as const)
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)} ${h - pad} L${pts[0][0].toFixed(1)} ${h - pad} Z`
  return (
    <div>
      <svg className="chart" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0E3D33" stopOpacity=".22" />
            <stop offset="100%" stopColor="#0E3D33" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g className="chart__grid">
          {[0.25, 0.5, 0.75].map(f => <line key={f} x1="0" y1={h * f} x2={w} y2={h * f} />)}
        </g>
        <path d={area} className="chart__area" />
        <path d={line} className="chart__line" />
        {pts.map((p, i) => (i === pts.length - 1 ? <circle key={i} cx={p[0]} cy={p[1]} r="4" className="chart__dot" /> : null))}
      </svg>
      <div className="chart__labels">
        <span>{shortDate(data[0].date, lang)}</span>
        <span className="muted">{format ? format(max) : max}</span>
        <span>{shortDate(data[data.length - 1].date, lang)}</span>
      </div>
    </div>
  )
}

export function BarList({ rows }: { rows: Array<{ label: string; value: string; pct: number; alt?: boolean }> }) {
  return (
    <div className="barlist">
      {rows.map((r, i) => (
        <div className="barlist__row" key={i}>
          <span className="small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.label}</span>
          <span className="num small">{r.value}</span>
          <span className="barlist__bar"><span className={r.alt ? 'alt' : ''} style={{ width: `${Math.max(4, r.pct)}%` }} /></span>
        </div>
      ))}
    </div>
  )
}

export function Empty({ title, hint, action, icon = 'box' }: { title: string; hint?: string; action?: React.ReactNode; icon?: string }) {
  return (
    <div className="empty">
      <span className="empty__ico"><Icon name={icon} size={24} /></span>
      <h3 className="h3">{title}</h3>
      {hint && <p className="muted small" style={{ maxWidth: 360 }}>{hint}</p>}
      {action}
    </div>
  )
}

export function Modal({ title, onClose, children, footer, wide }: { title: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{ width: wide ? 'min(880px, 100%)' : undefined }} onClick={e => e.stopPropagation()}>
        <div className="modal__head">
          <h3 className="h3">{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="close"><Icon name="x" size={16} /></button>
        </div>
        <div className="modal__body">{children}</div>
        {footer && <div className="modal__foot">{footer}</div>}
      </div>
    </div>
  )
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="field">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="hint">{hint}</span>}
    </label>
  )
}

export function Rating({ value, count }: { value: number; count?: number }) {
  return (
    <span className="rating">
      <Star />
      {value.toFixed(1)}
      {count !== undefined && <span className="muted">({count})</span>}
    </span>
  )
}

export function Toast({ message }: { message: string }) {
  return <div className="toast">{message}</div>
}

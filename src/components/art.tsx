import React from 'react'
import type { Motif } from '../data/types'

export const tones = [
  { bg: '#E4EDEA', mid: '#9FC4B7', deep: '#2C5C4E', accent: '#E8A33D' },
  { bg: '#EDE6DA', mid: '#C9B79A', deep: '#6B5A3E', accent: '#D9A05B' },
  { bg: '#F0E9D8', mid: '#D8C79A', deep: '#8A6A2F', accent: '#B4762C' },
  { bg: '#E6EBE1', mid: '#B9C7A8', deep: '#4F6142', accent: '#C98B3A' },
  { bg: '#EFE6E4', mid: '#D3B3AC', deep: '#7A4A41', accent: '#C2705A' },
  { bg: '#F1E7DA', mid: '#D6BC9B', deep: '#6E4B2E', accent: '#9C6B3F' },
]

function Shape({ motif, c }: { motif: Motif; c: typeof tones[number] }) {
  switch (motif) {
    case 'bowl':
      return (<>
        <path d="M112 146a88 60 0 0 0 176 0z" fill={c.deep} />
        <ellipse cx="200" cy="146" rx="88" ry="18" fill={c.mid} />
        <ellipse cx="200" cy="146" rx="66" ry="12" fill={c.bg} opacity=".55" />
        <path d="M124 170a76 46 0 0 0 152 0" stroke={c.accent} strokeWidth="5" fill="none" opacity=".8" />
      </>)
    case 'vase':
      return (<>
        <path d="M172 84h56l-8 34c20 16 30 38 30 62 0 26-22 44-50 44s-50-18-50-44c0-24 10-46 30-62z" fill={c.mid} />
        <ellipse cx="200" cy="84" rx="28" ry="8" fill={c.deep} />
        <path d="M162 186h76" stroke={c.accent} strokeWidth="8" opacity=".7" />
      </>)
    case 'plate':
      return (<>
        <ellipse cx="200" cy="154" rx="116" ry="74" fill={c.mid} />
        <ellipse cx="200" cy="154" rx="90" ry="56" fill={c.bg} opacity=".6" />
        <ellipse cx="200" cy="154" rx="58" ry="35" fill={c.deep} opacity=".85" />
        <ellipse cx="200" cy="154" rx="26" ry="15" fill={c.accent} opacity=".9" />
      </>)
    case 'textile':
      return (<>
        <rect x="100" y="86" width="200" height="130" fill={c.mid} />
        {Array.from({ length: 9 }).map((_, i) => <line key={'v' + i} x1={112 + i * 22} y1="86" x2={112 + i * 22} y2="216" stroke={c.deep} strokeWidth="2" opacity=".16" />)}
        {Array.from({ length: 6 }).map((_, i) => <line key={'h' + i} x1="100" y1={98 + i * 22} x2="300" y2={98 + i * 22} stroke={c.deep} strokeWidth="2" opacity=".22" />)}
        <rect x="100" y="140" width="200" height="14" fill={c.accent} opacity=".85" />
        <rect x="100" y="86" width="200" height="130" fill="none" stroke={c.deep} strokeWidth="4" opacity=".45" />
        {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={108 + i * 17} y1="216" x2={108 + i * 17} y2="236" stroke={c.deep} strokeWidth="3" opacity=".45" />)}
      </>)
    case 'rug':
      return (<>
        <rect x="96" y="96" width="208" height="112" fill={c.deep} />
        <rect x="112" y="110" width="176" height="84" fill={c.mid} />
        <path d="M200 118l24 34-24 34-24-34z" fill={c.accent} opacity=".9" />
        <path d="M112 152h176" stroke={c.bg} strokeWidth="3" opacity=".7" />
        {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={104 + i * 22} y1="208" x2={104 + i * 22} y2="224" stroke={c.deep} strokeWidth="3" opacity=".5" />)}
      </>)
    case 'cushion':
      return (<>
        <rect x="122" y="96" width="156" height="116" rx="24" fill={c.mid} />
        <rect x="122" y="96" width="156" height="116" rx="24" fill="none" stroke={c.deep} strokeWidth="5" />
        <path d="M140 114l120 80M260 114l-120 80" stroke={c.bg} strokeWidth="3" opacity=".6" />
        <circle cx="200" cy="154" r="9" fill={c.accent} />
      </>)
    case 'abaya':
      return (<>
        <path d="M176 96l24-14 24 14 22 34-14 10-14-16 4 128h-44l4-128-14 16-14-10z" fill={c.mid} />
        <path d="M176 96l24-14 24 14-6 10-18-8-18 8z" fill={c.deep} opacity=".75" />
        <path d="M200 106v142" stroke={c.deep} strokeWidth="2" opacity=".3" />
        <path d="M176 176h48" stroke={c.accent} strokeWidth="7" />
        <path d="M160 130c-10 14-16 40-16 76h14l8-62z" fill={c.deep} opacity=".28" />
        <path d="M240 130c10 14 16 40 16 76h-14l-8-62z" fill={c.deep} opacity=".28" />
      </>)
    case 'scarf':
      return (<>
        <path d="M92 128q54-38 108 0t108 0" stroke={c.mid} strokeWidth="30" fill="none" strokeLinecap="round" />
        <path d="M92 168q54-38 108 0t108 0" stroke={c.deep} strokeWidth="18" fill="none" strokeLinecap="round" opacity=".75" />
        <path d="M92 128q54-38 108 0t108 0" stroke={c.accent} strokeWidth="4" fill="none" strokeDasharray="3 12" />
      </>)
    case 'bottle':
      return (<>
        <rect x="182" y="88" width="36" height="18" rx="4" fill={c.deep} />
        <rect x="188" y="106" width="24" height="18" fill={c.mid} />
        <rect x="158" y="124" width="84" height="112" rx="16" fill={c.mid} />
        <rect x="158" y="124" width="84" height="112" rx="16" fill="none" stroke={c.deep} strokeWidth="4" opacity=".6" />
        <rect x="174" y="160" width="52" height="34" rx="4" fill={c.bg} opacity=".85" />
        <path d="M182 178h36" stroke={c.accent} strokeWidth="4" />
      </>)
    case 'incense':
      return (<>
        <ellipse cx="200" cy="206" rx="62" ry="16" fill={c.deep} />
        <path d="M162 200l10-42h56l10 42z" fill={c.mid} />
        <ellipse cx="200" cy="158" rx="28" ry="8" fill={c.accent} opacity=".9" />
        <path d="M200 146c-14-16 12-22 0-40s14-20 2-36" stroke={c.deep} strokeWidth="4" fill="none" opacity=".55" />
        <path d="M214 146c-10-14 10-20 0-34" stroke={c.deep} strokeWidth="3" fill="none" opacity=".35" />
      </>)
    case 'dates':
      return (<>
        <path d="M200 88v30" stroke={c.deep} strokeWidth="6" />
        <path d="M200 104c-26 6-40 24-42 44" stroke={c.deep} strokeWidth="3" fill="none" opacity=".6" />
        {[[176, 150], [200, 156], [224, 150], [186, 180], [214, 182], [200, 204]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx="16" ry="21" fill={i % 2 ? c.deep : c.mid} transform={`rotate(${i % 2 ? -12 : 10} ${x} ${y})`} />
        ))}
        <path d="M200 92c18-16 34-18 44-14-10 16-26 22-44 14z" fill={c.accent} opacity=".85" />
      </>)
    case 'jar':
      return (<>
        <rect x="168" y="96" width="64" height="20" rx="6" fill={c.deep} />
        <path d="M164 118h72v88a18 18 0 0 1-18 18h-36a18 18 0 0 1-18-18z" fill={c.mid} />
        <rect x="176" y="150" width="48" height="34" rx="4" fill={c.bg} opacity=".85" />
        <path d="M186 168h28" stroke={c.accent} strokeWidth="4" />
      </>)
    case 'headphone':
      return (<>
        <path d="M126 168v-20a74 74 0 0 1 148 0v20" stroke={c.deep} strokeWidth="16" fill="none" strokeLinecap="round" />
        <rect x="108" y="158" width="34" height="58" rx="14" fill={c.mid} />
        <rect x="258" y="158" width="34" height="58" rx="14" fill={c.mid} />
        <rect x="116" y="170" width="18" height="34" rx="9" fill={c.accent} opacity=".9" />
        <rect x="266" y="170" width="18" height="34" rx="9" fill={c.accent} opacity=".9" />
      </>)
    case 'speaker':
      return (<>
        <rect x="146" y="92" width="108" height="120" rx="26" fill={c.deep} />
        <circle cx="200" cy="152" r="36" fill={c.mid} />
        <circle cx="200" cy="152" r="18" fill={c.bg} opacity=".8" />
        <circle cx="200" cy="152" r="7" fill={c.accent} />
        <circle cx="200" cy="108" r="4" fill={c.bg} opacity=".7" />
      </>)
    case 'charger':
      return (<>
        <rect x="152" y="104" width="96" height="96" rx="24" fill={c.mid} />
        <rect x="176" y="86" width="10" height="22" rx="3" fill={c.deep} />
        <rect x="214" y="86" width="10" height="22" rx="3" fill={c.deep} />
        <rect x="176" y="152" width="20" height="12" rx="4" fill={c.bg} opacity=".8" />
        <rect x="204" y="152" width="20" height="12" rx="4" fill={c.bg} opacity=".8" />
        <path d="M200 104v-14" stroke={c.accent} strokeWidth="6" />
      </>)
    case 'cable':
      return (<>
        <path d="M120 190c40 0 40-80 80-80s40 80 80 80" stroke={c.mid} strokeWidth="14" fill="none" strokeLinecap="round" />
        <rect x="104" y="178" width="30" height="24" rx="6" fill={c.deep} />
        <rect x="266" y="178" width="30" height="24" rx="6" fill={c.deep} />
        <path d="M120 190c40 0 40-80 80-80s40 80 80 80" stroke={c.accent} strokeWidth="3" fill="none" strokeDasharray="4 10" />
      </>)
    default:
      return (<>
        <circle cx="200" cy="152" r="86" fill={c.mid} />
        <circle cx="200" cy="152" r="62" fill="none" stroke={c.deep} strokeWidth="3" opacity=".5" />
        <circle cx="200" cy="152" r="34" fill={c.deep} opacity=".8" />
        <circle cx="200" cy="152" r="12" fill={c.accent} />
      </>)
  }
}

export function Art({ motif, tone, tag, sale }: { motif: Motif; tone: number; tag?: string; sale?: string }) {
  const c = tones[tone % tones.length]
  return (
    <div className="art">
      <svg viewBox="0 0 400 300" role="img" aria-label={tag ?? motif}>
        <rect width="400" height="300" fill={c.bg} />
        <g opacity=".14" stroke={c.deep}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map(i => <line key={i} x1={50 * i} y1="0" x2={50 * i} y2="300" strokeWidth="1" />)}
        </g>
        <circle cx="200" cy="150" r="118" fill="#fff" opacity=".35" />
        <g transform="translate(0,4)"><Shape motif={motif} c={c} /></g>
        <rect x="18" y="18" width="364" height="264" fill="none" stroke={c.deep} strokeWidth="1" opacity=".18" />
      </svg>
      {tag && <span className="art__tag">{tag}</span>}
      {sale && <span className="art__sale">{sale}</span>}
    </div>
  )
}

export function CoverBand({ tone }: { tone: number }) {
  const c = tones[tone % tones.length]
  return (
    <svg viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true">
      <rect width="1200" height="200" fill={c.deep} />
      <g opacity=".22" stroke={c.bg} strokeWidth="1.5">
        {Array.from({ length: 26 }).map((_, i) => <line key={i} x1={i * 48} y1="0" x2={i * 48 - 90} y2="200" />)}
      </g>
      <circle cx="980" cy="40" r="150" fill={c.mid} opacity=".28" />
      <circle cx="140" cy="180" r="110" fill={c.accent} opacity=".18" />
    </svg>
  )
}

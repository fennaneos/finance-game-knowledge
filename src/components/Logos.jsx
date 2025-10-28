import React from 'react'
import { getSymbolMeta } from '../lib/symbols'

// Clearbit for stocks (by company domain), Cryptoicons for coins.
const cryptoUrl = (slug, size = 200) => `https://cryptoicons.org/api/icon/${slug}/${size}`
const stockUrl  = (domain) => `https://logo.clearbit.com/${domain}`

function pastelBg(symbol) {
  let hash = 0
  for (let i = 0; i < symbol.length; i++) hash = symbol.charCodeAt(i) + ((hash << 5) - hash)
  const hue = Math.abs(hash) % 360
  return `hsl(${hue} 70% 25%)`
}

export function SymbolLogo({ symbol, size = 36, className = '' }) {
  const meta = getSymbolMeta(symbol)
  let src = null
  if (meta.type === 'stock' && meta.domain) src = stockUrl(meta.domain)
  if (meta.type === 'crypto' && meta.slug) src = cryptoUrl(meta.slug)

  const initials = (meta.symbol || symbol).replace(/[^A-Z]/g, '').slice(0, 3) || '•'

  if (!src) {
    return (
      <div
        className={`rounded-full flex items-center justify-center text-white font-bold ${className}`}
        style={{ width: size, height: size, background: pastelBg(meta.symbol) }}
        title={meta.name}
      >
        {initials}
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={`${meta.name} logo`}
      width={size}
      height={size}
      className={`rounded-full object-contain bg-white ${className}`}
      referrerPolicy="no-referrer"
      onError={(e) => {
        e.currentTarget.outerHTML = `<div style="width:${size}px;height:${size}px;border-radius:9999px;display:flex;align-items:center;justify-content:center;background:${pastelBg(
          meta.symbol
        )};color:#fff;font-weight:700;" title="${meta.name}">${initials}</div>`
      }}
    />
  )
}

// Small label block (logo + name + ticker), handy in headers/sheets
export function SymbolBadge({ symbol, size = 20, showName = true, className = '' }) {
  const meta = getSymbolMeta(symbol)
  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <SymbolLogo symbol={symbol} size={size} />
      <div className="flex flex-col leading-tight">
        {showName && <span className="text-sm text-slate-100">{meta.name}</span>}
        <span className="text-[11px] text-slate-400">{meta.symbol.replace('_','.')}</span>
      </div>
    </div>
  )
}

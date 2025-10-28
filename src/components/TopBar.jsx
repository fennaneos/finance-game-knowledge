import React from 'react'

export default function TopBar({ title }) {
  return (
    <div className="flex items-center justify-between px-4 pt-4 pb-2">
      <div className="text-slate-100 font-bold text-xl tracking-wide">{title || '$ 100,000.00'}</div>
      <span className="text-xs font-semibold bg-rose-500/20 text-rose-300 px-2.5 py-1 rounded-full border border-rose-400/40">PRO</span>
    </div>
  )
}

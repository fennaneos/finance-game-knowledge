// src/components/SymbolPicker.jsx
import React, { useEffect, useMemo, useState } from 'react'
import { searchSymbols, getSymbolMeta } from '../lib/symbols'
import { SymbolLogo } from './Logos'
import { getFavorites, toggleFavorite } from '../lib/favorites'
import { Star } from 'lucide-react'

export default function SymbolPicker({ onSelect, onClose }) {
  const [scope, setScope] = useState('all') // 'all' | 'stocks' | 'crypto'
  const [q, setQ] = useState('')
  const [favorites, setFavorites] = useState([])

  useEffect(() => {
    setFavorites(getFavorites())
  }, [])

  const results = useMemo(() => searchSymbols(q, scope), [q, scope])

  const handleToggleFav = (sym) => {
    const next = toggleFavorite(sym)
    setFavorites(next)
  }

  const favChips = favorites.map((sym) => getSymbolMeta(sym))

  return (
    <div className="max-w-sm mx-auto text-slate-200">
      <div className="flex items-center justify-between">
        <div className="text-lg font-extrabold">Select symbol</div>
        <button onClick={onClose} className="text-sky-300 text-sm underline">Close</button>
      </div>

      {/* Tabs */}
      <div className="mt-3 grid grid-cols-3 gap-2 bg-slate-800 rounded-xl p-1 border border-slate-700">
        {[
          {k:'all', label:'All'},
          {k:'stocks', label:'Stocks'},
          {k:'crypto', label:'Crypto'},
        ].map(t => (
          <button
            key={t.k}
            onClick={() => setScope(t.k)}
            className={`py-2 rounded-lg text-sm font-semibold transition ${
              scope===t.k ? 'bg-slate-700 text-white shadow-inner' : 'text-slate-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="mt-3">
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search symbol or name (e.g. AAPL, Tesla)"
          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
      </div>

      {/* Favorites row */}
      {favChips.length > 0 && (
        <div className="mt-3">
          <div className="text-xs uppercase tracking-wide text-slate-400 mb-2">Favorites</div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {favChips.map((m) => (
              <button
                key={m.symbol}
                onClick={() => { onSelect(m.symbol); onClose?.() }}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700/70"
                title={m.name}
              >
                <SymbolLogo symbol={m.symbol} size={20} />
                <span className="text-sm">{m.symbol.replace('_','.')}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      <div className="mt-3 max-h-[50vh] overflow-y-auto divide-y divide-slate-800">
        {results.map(sym => {
          const m = getSymbolMeta(sym)
          const starred = favorites.includes(m.symbol)
          return (
            <div key={m.symbol} className="w-full flex items-center justify-between py-3 px-1 hover:bg-slate-800/60 rounded-lg">
              <button
                onClick={() => { onSelect(m.symbol); onClose?.() }}
                className="flex items-center gap-3 text-left"
                title={m.name}
              >
                <SymbolLogo symbol={m.symbol} size={28} />
                <div>
                  <div className="text-slate-100 font-semibold">{m.name}</div>
                  <div className="text-slate-400 text-xs">{m.symbol.replace('_','.')}</div>
                </div>
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleToggleFav(m.symbol)}
                  className={`p-1.5 rounded-lg border ${
                    starred
                      ? 'text-yellow-300 border-yellow-400/40 bg-yellow-400/10'
                      : 'text-slate-400 border-slate-700 hover:bg-slate-800'
                  }`}
                  title={starred ? 'Remove from favorites' : 'Add to favorites'}
                >
                  <Star className="h-4 w-4" strokeWidth={2.5} {...(starred ? { fill: 'currentColor' } : {})} />
                </button>
                <button
                  onClick={() => { onSelect(m.symbol); onClose?.() }}
                  className="px-2.5 py-1 rounded-lg text-sm bg-slate-700 text-slate-100 hover:bg-slate-600"
                >
                  Select
                </button>
              </div>
            </div>
          )
        })}
        {results.length === 0 && (
          <div className="py-6 text-center text-slate-500 text-sm">No matches</div>
        )}
      </div>
    </div>
  )
}

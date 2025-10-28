// src/components/TradingViewWidget.jsx
import React, { useEffect, useRef } from 'react'

// One-time tv.js loader shared across the app
function loadTV() {
  if (!window.__tvScriptPromise) {
    window.__tvScriptPromise = new Promise((resolve) => {
      if (window.TradingView) return resolve()
      const s = document.createElement('script')
      s.src = 'https://s3.tradingview.com/tv.js'
      s.async = true
      s.onload = () => resolve()
      document.body.appendChild(s)
    })
  }
  return window.__tvScriptPromise
}

/**
 * Advanced TradingView widget with toolbar & indicators.
 * Will only re-initialize when `symbol` or core options actually change.
 */
function TradingViewWidget({
  symbol = 'AAPL',
  interval = '1',
  theme = 'dark',
  height = 560,
  studies = ['Volume@tv-basicstudies'],
  allowSymbolChange = false,
}) {
  const containerRef = useRef(null)
  // Stable container id across renders to avoid widget churn
  const containerIdRef = useRef(`tv_${Math.random().toString(36).slice(2)}`)
  const widgetRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    loadTV().then(() => {
      if (cancelled) return
      if (!containerRef.current) return

      // If a widget already exists AND only height changed, just let TV resize; no re-create.
      // We re-create only when core inputs change (symbol, interval, theme, studies, allowSymbolChange).
      if (widgetRef.current) {
        // Remove the old widget’s container content before re-creating
        const node = document.getElementById(containerIdRef.current)
        if (node) node.innerHTML = ''
        widgetRef.current = null
      }

      // eslint-disable-next-line no-undef
      widgetRef.current = new window.TradingView.widget({
        autosize: true,
        symbol,
        interval,
        timezone: 'Etc/UTC',
        theme,
        locale: 'en',
        container_id: containerIdRef.current,

        // Show full UI
        hide_top_toolbar: false,
        hide_legend: false,
        withdateranges: true,
        allow_symbol_change: allowSymbolChange,
        details: true,
        calendar: true,
        studies,

        toolbar_bg: theme === 'dark' ? '#0f172a' : '#ffffff',
        loading_screen: { backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff' },
        enable_publishing: false,
        save_image: false,
      })
    })

    return () => {
      cancelled = true
      // Best effort cleanup: clear the container so TV doesn't flash old frame
      const node = document.getElementById(containerIdRef.current)
      if (node) node.innerHTML = ''
      widgetRef.current = null
    }
    // Only re-run when these props change (NOT on parent re-renders)
  }, [symbol, interval, theme, allowSymbolChange, JSON.stringify(studies)])

  return (
    <div className="rounded-xl overflow-hidden border border-slate-700" style={{ height }}>
      <div id={containerIdRef.current} ref={containerRef} style={{ height: '100%' }} />
    </div>
  )
}

export default React.memo(TradingViewWidget)

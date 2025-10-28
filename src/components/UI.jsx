import React from 'react'

export const Card = ({ className = '', children }) => (
  <div className={`rounded-2xl bg-slate-800/60 border border-slate-700/40 shadow-sm ${className}`}>
    {children}
  </div>
)

export const CardContent = ({ className = '', children }) => (
  <div className={`p-4 ${className}`}>{children}</div>
)

export const Button = ({ className = '', children, ...props }) => (
  <button
    {...props}
    className={`rounded-xl px-4 py-2 font-semibold transition-all active:scale-95 ${className}`}
  >
    {children}
  </button>
)

export const Dot = ({ active }) => (
  <div
    className={`h-2 w-2 rounded-full ${active ? 'bg-teal-400' : 'bg-slate-600'}`}
  ></div>
)

export const ProgressBar = ({ value = 0 }) => (
  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
    <div
      className="h-full bg-teal-400 rounded-full transition-all"
      style={{ width: `${value}%` }}
    />
  </div>
)

import React from 'react'

/**
 * Original vector mascot (bearded trader).
 * Usage: <Mascot className="h-28 w-28" mood="thumbs" />
 */
export default function Mascot({ className = 'h-28 w-28', mood = 'thumbs' }) {
  return (
    <svg viewBox="0 0 200 200" className={className} xmlns="http://www.w3.org/2000/svg">
      {/* head */}
      <circle cx="100" cy="85" r="45" fill="#f5d0a6" />
      {/* hair + beard */}
      <path d="M60 70c10-18 28-28 40-28s30 10 40 28v8c0 24-18 44-40 44s-40-20-40-44v-8z" fill="#2f2f33"/>
      <path d="M70 95c8 14 22 20 30 20s22-6 30-20v10c0 20-16 34-30 34s-30-14-30-34V95z" fill="#222226"/>
      {/* glasses */}
      <rect x="68" y="80" width="28" height="16" rx="6" fill="#ffffff" opacity="0.9" stroke="#2f2f33" />
      <rect x="104" y="80" width="28" height="16" rx="6" fill="#ffffff" opacity="0.9" stroke="#2f2f33" />
      <rect x="96" y="86" width="8" height="4" fill="#2f2f33" />
      {/* eyes */}
      <circle cx="82" cy="88" r="3" fill="#222" />
      <circle cx="118" cy="88" r="3" fill="#222" />
      {/* smile */}
      <path d="M85 104c6 6 24 6 30 0" stroke="#b45309" strokeWidth="4" fill="none" strokeLinecap="round"/>
      {/* suit */}
      <path d="M42 150c8-24 33-36 58-36s50 12 58 36v26H42V150z" fill="#1f2937"/>
      <path d="M92 120l8 14 8-14" fill="none" stroke="#9ca3af" strokeWidth="4" />
      <path d="M100 132l10 20H90l10-20z" fill="#ef4444"/>
      {/* hand / thumbs-up option */}
      {mood === 'thumbs' && (
        <>
          <rect x="132" y="132" width="22" height="14" rx="7" fill="#0ea5a4" />
          <path d="M150 132c10-2 14 14 2 14h-8" fill="#f5d0a6" />
          <rect x="120" y="138" width="26" height="18" rx="9" fill="#f5d0a6" />
        </>
      )}
    </svg>
  )
}

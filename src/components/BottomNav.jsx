import React from 'react'
import { NavLink } from 'react-router-dom'

const Tab = ({ to, label }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `text-center ${isActive ? 'text-slate-100' : 'text-slate-400'}`
    }
  >
    <div className="text-xs">{label}</div>
  </NavLink>
)

export default function BottomNav() {
  return (
    <div className="fixed bottom-0 inset-x-0 bg-slate-900/70 backdrop-blur border-t border-slate-800">
      <div className="grid grid-cols-5 py-3">
        <Tab to="/home" label="Home" />
        <Tab to="/portfolio" label="Portfolio" />
        <Tab to="/trade" label="Trade" />
        <Tab to="/profile" label="Profile" />
        <Tab to="/leaderboard" label="Leaderboard" />
      </div>
    </div>
  )
}

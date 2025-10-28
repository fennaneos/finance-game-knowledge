import React, { useEffect, useState } from 'react'
import BottomNav from '../components/BottomNav'
import TopBar from '../components/TopBar'
import { Card, CardContent, Button } from '../components/UI'
import { X, ChevronLeft, ChevronRight, Info } from 'lucide-react'
import useAuth from '../hooks/useAuth'
import { subscribeCurrentTop, getLastWeekWinners, currentWeekKey } from '../services/leaderboard'
import { firebaseReady } from '../firebase'
import Countdown from '../components/Countdown'

const MockRows = [
  { id:'m1', displayName: 'kautilya soi', score: 1200516.4, country: 'IN' },
  { id:'m2', displayName: 'meenaben…',  score: 1284169.0, country: 'IN' },
  { id:'m3', displayName: 'Zoli Polony', score: 1109459.5, country: 'US' },
  { id:'m4', displayName: 'Aiki Bro', score: 935107.8, country: 'DE' },
  { id:'m5', displayName: 'AbdulMoiz Gamer', score: 807182.5, country: 'PK' },
  { id:'m6', displayName: 'jeremy west', score: 768253.25, country: 'US' },
]
const MockWinners = { week: 'last-week', top: [
  { uid: 'w1', displayName:'Dylan San…', score:4455366 },
  { uid: 'w2', displayName:'Calvin Fra…', score:5161676.5 },
  { uid: 'w3', displayName:'Shubham', score:4159539.5 },
]}

const Podium = ({ rows }) => {
  const top3 = rows.slice(0,3)
  const medals = ['🥇','🥈','🥉']
  if (!top3.length) return <div className="px-6 py-10 text-center text-slate-400">No entries yet</div>
  return (
    <div className="px-6 grid grid-cols-3 gap-6 py-4">
      {top3.map((p, idx) => (
        <div key={p.id} className="flex flex-col items-center">
          <div className="h-20 w-20 rounded-full bg-slate-700/60 flex items-center justify-center text-2xl">
            {medals[idx]}
          </div>
          <div className="mt-4 text-slate-100 font-semibold max-w-[120px] truncate text-center">{p.displayName || 'Trader'}</div>
          <div className="text-slate-300/80 text-sm">${(p.score || 0).toLocaleString()}</div>
        </div>
      ))}
    </div>
  )
}

const Row = ({ rank, row }) => (
  <div className="flex items-center justify-between py-3">
    <div className="flex items-center gap-3">
      <div className="w-6 text-slate-400 font-semibold">{rank}</div>
      <div className="h-10 w-10 rounded-full bg-slate-700/60 flex items-center justify-center">
        {(row.displayName || 'T')[0].toUpperCase()}
      </div>
      <div>
        <div className="font-semibold text-slate-100">{row.displayName || 'Trader'}</div>
        <div className="text-slate-400 text-sm">{row.country || '—'}</div>
      </div>
    </div>
    <div className="text-slate-100 font-semibold">${(row.score || 0).toLocaleString()}</div>
  </div>
)

export default function Leaderboard() {
  useAuth() // keeps anonymous auth when Firebase is present
  const [tab, setTab] = useState('global')
  const [top, setTop] = useState({ week: currentWeekKey(), rows: [] })
  const [showWinners, setShowWinners] = useState(true)
  const [winners, setWinners] = useState(null)

  useEffect(() => {
    if (firebaseReady) {
      const unsub = subscribeCurrentTop(setTop, 100)
      getLastWeekWinners().then(setWinners).catch(() => setWinners(null))
      return () => unsub && unsub()
    } else {
      // mock fallback
      setTop({ week: currentWeekKey(), rows: MockRows })
      setWinners(MockWinners)
    }
  }, [])

  return (
    <div className="min-h-[100svh] bg-slate-900 text-slate-200 pb-24">
      <div className="mx-auto max-w-sm relative">
        <TopBar />

        <div className="flex items-center px-4 mt-1 border-b border-slate-800">
          <button className={`px-4 py-3 font-semibold text-sm border-b-2 ${tab==='global'?'text-slate-100 border-slate-100':'text-slate-400 border-transparent'}`} onClick={()=>setTab('global')}>Global</button>
          <button className={`px-4 py-3 font-semibold text-sm border-b-2 ${tab==='friends'?'text-slate-100 border-slate-100':'text-slate-400 border-transparent'}`} onClick={()=>setTab('friends')}>Friends</button>
        </div>

        <div className="mt-3 bg-slate-800/70 border-y border-slate-700 py-4">
          <div className="flex items-center justify-between px-3 text-slate-300">
            <ChevronLeft className="h-6 w-6 opacity-80" />
            <div className="text-center">
              <div className="text-xs opacity-75">Time till this week’s top closes</div>
<div className="text-lg font-bold text-slate-100">
  <Countdown showSeconds />
</div>
            </div>
            <ChevronRight className="h-6 w-6 opacity-80" />
          </div>
        </div>

        <div className="flex items-center gap-2 px-4 py-3 text-slate-300">
          <Info className="h-4 w-4 opacity-80" />
          <span className="font-medium">Leaderboard rules</span>
        </div>

        <Podium rows={top.rows} />

        <div className="px-4 divide-y divide-slate-800 bg-slate-900">
          {top.rows.slice(3).map((r, i) => (
            <Row key={r.id} rank={i+4} row={r} />
          ))}
          {top.rows.length <= 3 && <div className="py-10 text-center text-slate-400">Be the first to climb the board this week!</div>}
        </div>
      </div>

      <BottomNav />

      {showWinners && winners && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" />
          <div className="absolute inset-x-0 bottom-0 md:bottom-auto md:top-1/2 md:-translate-y-1/2 mx-auto max-w-sm">
            <div className="mx-3 md:mx-0 rounded-3xl bg-[#6d63c6] text-white shadow-2xl border border-white/10">
              <div className="relative px-6 pt-6 pb-4">
                <button onClick={() => setShowWinners(false)} className="absolute right-3 top-3 p-2 rounded-full bg-white/10 hover:bg-white/20" aria-label="Close winners modal">
                  <X className="h-5 w-5" />
                </button>
                <h2 className="text-2xl font-extrabold text-center">Congrats to last week’s winners! 🎉</h2>
                <p className="mt-3 text-center text-white/90">We hope you had a great time playing and we are excited to see what comes next week.</p>
                <div className="mt-6 grid grid-cols-3 gap-4">
                  {winners.top.slice(0,3).map((w,i)=>(
                    <div key={w.uid} className={`flex flex-col items-center ${i===0?'':'opacity-90'}`}>
                      <div className="h-16 w-16 rounded-full bg-white/20 flex items-center justify-center">{i+1}</div>
                      <div className="mt-2 text-sm font-medium truncate w-20 text-center">{w.displayName||'Trader'}</div>
                      <div className="text-xs opacity-90">${(w.score||0).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
                <Button onClick={() => setShowWinners(false)} className="mt-6 mb-4 w-full rounded-2xl bg-teal-400 text-slate-900 font-bold py-3">
                  Go to weekly leaderboard
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

import React, { useEffect, useRef, useState } from 'react'

function nextMondayUTC(from = new Date()) {
  const d = new Date(from)
  const day = d.getUTCDay() // 0..6, Sun=0
  const add = (8 - (day || 7)) % 7 || 7 // days until next Monday
  const n = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
  n.setUTCDate(n.getUTCDate() + add)
  n.setUTCHours(0, 0, 0, 0)
  return n
}

export default function Countdown({ showSeconds = true, tickMs = 1000 }) {
  const targetRef = useRef(nextMondayUTC())
  const [leftMs, setLeftMs] = useState(() => targetRef.current - new Date())

  // keep ticking every second (or tickMs)
  useEffect(() => {
    const tick = () => setLeftMs(targetRef.current - new Date())
    tick()
    const id = setInterval(tick, tickMs)
    return () => clearInterval(id)
  }, [tickMs])

  // resync when tab visibility changes
  useEffect(() => {
    const onVis = () => setLeftMs(targetRef.current - new Date())
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  if (leftMs <= 0) return <span>Closing…</span>

  const totalSec = Math.floor(leftMs / 1000)
  const sec = totalSec % 60
  const min = Math.floor(totalSec / 60) % 60
  const hr  = Math.floor(totalSec / 3600) % 24
  const day = Math.floor(totalSec / 86400)

  return showSeconds
    ? <span>{day} days, {hr} hours, {min} minutes, {sec} seconds</span>
    : <span>{day} days, {hr} hours and {min} minutes</span>
}

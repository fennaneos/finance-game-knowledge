import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore'
import { app, firebaseReady } from '../firebase'

let db = null
if (firebaseReady && app) {
  try {
    db = getFirestore(app)
  } catch (e) {
    console.warn('[firestore] getFirestore failed:', e)
    db = null
  }
}

// Helper: current week key YYYY-WW
export function currentWeekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7)
  return `${d.getUTCFullYear()}-${String(weekNo).padStart(2, '0')}`
}

// Record score delta for the current week
export async function addScore({ uid, displayName = 'Trader', delta = 0 }) {
  if (!db) return // silently no-op until Firebase configured
  const wk = currentWeekKey()
  const ref = doc(db, 'leaderboards', wk, 'players', uid)
  const snap = await getDoc(ref)
  const base = snap.exists()
    ? snap.data()
    : { uid, displayName, score: 0, country: 'US', createdAt: serverTimestamp() }

  await setDoc(
    ref,
    { ...base, score: (base.score || 0) + delta, updatedAt: serverTimestamp() },
    { merge: true }
  )
}

// Subscribe to top players in the current week
export function subscribeCurrentTop(onChange, topN = 100) {
  // if no DB yet, return empty and a dummy unsub
  if (!db) {
    onChange({ week: currentWeekKey(), rows: [] })
    return () => {}
  }
  const wk = currentWeekKey()
  const q = query(
    collection(db, 'leaderboards', wk, 'players'),
    orderBy('score', 'desc'),
    limit(topN)
  )
  return onSnapshot(q, (snap) => {
    const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    onChange({ week: wk, rows })
  })
}

// Get last week’s winners (for modal)
export async function getLastWeekWinners() {
  if (!db) return null
  const wk = currentWeekKey()
  const ref = doc(db, 'winners', wk)
  const snap = await getDoc(ref)
  if (snap.exists()) return snap.data()
  return null
}

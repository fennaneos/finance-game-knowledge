import { useEffect, useState } from 'react'
import { getAuth, onAuthStateChanged, signInAnonymously } from 'firebase/auth'
import { app, firebaseReady } from '../firebase'

export default function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // If Firebase isn’t ready (missing keys), don’t try Auth — keep app running.
    if (!firebaseReady || !app) {
      setLoading(false)
      setError('Firebase not configured')
      return
    }

    const auth = getAuth(app)
    let unsub = () => {}

    try {
      unsub = onAuthStateChanged(auth, async (u) => {
        try {
          if (!u) {
            await signInAnonymously(auth)
          } else {
            setUser(u)
            setLoading(false)
          }
        } catch (e) {
          console.error('[auth] signInAnonymously failed:', e)
          setError(e?.message || 'Auth error')
          setLoading(false)
        }
      })
    } catch (e) {
      console.error('[auth] onAuthStateChanged failed:', e)
      setError(e?.message || 'Auth init error')
      setLoading(false)
    }

    return () => unsub && unsub()
  }, [])

  return { user, loading, error, ready: firebaseReady }
}

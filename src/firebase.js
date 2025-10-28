// src/firebase.js
import { initializeApp } from 'firebase/app'

const cfg = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// quick sanity: if any required key is missing/placeholder, mark not ready
function looksValid(c) {
  return !!(c.apiKey && c.projectId && c.appId)
}

export let firebaseReady = false
export let app = null

try {
  if (!looksValid(cfg)) {
    console.warn('[firebase] Missing or invalid config (check .env.local). Skipping Firebase init for now.')
  } else {
    app = initializeApp(cfg)
    firebaseReady = true
  }
} catch (e) {
  console.error('[firebase] initializeApp failed:', e)
  firebaseReady = false
}

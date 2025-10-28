// src/lib/quizSession.js
const KEY = "quiz.cooldownEndsAt";
export const COOLDOWN_MS = 0;//60 * 60 * 1000; // 1 hour

export function now() {
  return Date.now();
}

export function getCooldownEndsAt() {
  const raw = localStorage.getItem(KEY);
  const n = raw ? Number(raw) : 0;
  return isFinite(n) ? n : 0;
}

export function setCooldownEndsAt(ts) {
  if (!ts || !isFinite(ts)) return;
  localStorage.setItem(KEY, String(ts));
}

export function clearCooldown() {
  localStorage.removeItem(KEY);
}

export function isLocked() {
  return now() < getCooldownEndsAt();
}

export function getRemainingMs() {
  const rem = getCooldownEndsAt() - now();
  return Math.max(0, rem);
}

export function formatHHMMSS(ms) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (v) => String(v).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(sec)}`;
}

/** Call when a session completes successfully. */
export function startCooldown() {
  setCooldownEndsAt(now() + COOLDOWN_MS);
}

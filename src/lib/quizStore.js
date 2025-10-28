// src/lib/quizStore.js
// Centralized quiz state, cooldown, PRO, XP, and utility helpers.
// This file intentionally exports a broad API to avoid missing-import errors across components.

// -----------------------------
// Safe LocalStorage helpers
// -----------------------------
function lsRead(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    try { return JSON.parse(raw); } catch { return raw; }
  } catch { return fallback; }
}
function lsWrite(key, value) {
  try {
    if (typeof value === "string") localStorage.setItem(key, value);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}
function lsRemove(key) {
  try { localStorage.removeItem(key); } catch {}
}

// -----------------------------
// Constants / Config
// -----------------------------
export const COOLDOWN_MINUTES = 60;       // default cooldown for free sessions
export const DEFAULT_COOLDOWN_MINUTES = 60;
export const SESSION_QUESTION_CAP = 10;   // questions per free session

// allow overriding via localStorage ("quiz.cooldownMinutes")
export function getCooldownMinutes() {
  const v = Number(localStorage.getItem("quiz.cooldownMinutes"));
  return Number.isFinite(v) && v > 0 ? v : DEFAULT_COOLDOWN_MINUTES;
}
export function setCooldownMinutes(mins) {
  const n = Math.max(0, Number(mins) || 0);
  localStorage.setItem("quiz.cooldownMinutes", String(n));
  return n;
}

// -----------------------------
// Track selection
// -----------------------------
const K_TRACK = "quiz.track";
export function getTrack() {
  const v = lsRead(K_TRACK, "mixed-beginner");
  if (v && typeof v === "object" && v.name) return v.name;
  return typeof v === "string" ? v : "mixed-beginner";
}
export function setTrack(track) {
  lsWrite(K_TRACK, String(track || "mixed-beginner"));
  return track;
}

// -----------------------------
// Quiz session minimal API
// (If you already manage session elsewhere, you can ignore these.)
// -----------------------------
const K_SESSION = "quiz.session";
export function startQuiz(total, questions = null) {
  const s = { idx: 0, correct: 0, total: Number(total)||0, startedAt: Date.now(), questions };
  lsWrite(K_SESSION, s);
  return s;
}
export function getQuiz() {
  const s = lsRead(K_SESSION, null);
  return s && typeof s === "object" ? s : null;
}
export function recordAnswer(isCorrect) {
  const s = getQuiz(); if (!s) return;
  s.correct = Number(s.correct || 0) + (isCorrect ? 1 : 0);
  lsWrite(K_SESSION, s);
}
export function advance() {
  const s = getQuiz(); if (!s) return;
  s.idx = Math.min(Number(s.idx || 0) + 1, Number(s.total || 0));
  lsWrite(K_SESSION, s);
}
export function resetQuiz() {
  lsRemove(K_SESSION);
}

// Save/Load partial progress (for quit/restore flows)
const K_PROGRESS = "quiz.progress";
export function saveProgress(obj = {}) { lsWrite(K_PROGRESS, obj); }
export function loadProgress() {
  const p = lsRead(K_PROGRESS, null);
  return p && typeof p === "object" ? p : null;
}

// -----------------------------
// XP & Rewards
// -----------------------------
const K_XP = "user.xp";
export function getXP() {
  return Number(localStorage.getItem(K_XP) || "0");
}
export function addXP(amount = 0) {
  const cur = getXP();
  const next = cur + Math.max(0, Number(amount) || 0);
  localStorage.setItem(K_XP, String(next));
  return next;
}
export function resetXP() { lsRemove(K_XP); return 0; }

export function getStars() {
  const xp = getXP();
  if (xp < 100)  return 1;
  if (xp < 300)  return 2;
  if (xp < 700)  return 3;
  if (xp < 1500) return 4;
  return 5;
}

// -----------------------------
// PRO flag
// -----------------------------
const K_PRO = "user.pro";
export function setPro(flag = true) {
  lsWrite(K_PRO, Boolean(flag));
  return Boolean(flag);
}
export function isPro() {
  try { return !!JSON.parse(localStorage.getItem(K_PRO) || "false"); }
  catch { return false; }
}

// -----------------------------
// Cooldown (“next free session”)
// -----------------------------
const K_NEXT_FREE = "quiz.nextFree";

// set exact timestamp or schedule from minutes/hours
export function setCooldown(msFromNow) {
  const until = Date.now() + Math.max(0, Number(msFromNow) || 0);
  lsWrite(K_NEXT_FREE, String(until));
  return until;
}
export function scheduleNextFree(hours = 1) {
  const until = Date.now() + Math.max(0, Number(hours)||0) * 60 * 60 * 1000;
  lsWrite(K_NEXT_FREE, String(until));
  return until;
}
export function getNextFreeAt() {
  const raw = lsRead(K_NEXT_FREE, 0);
  const ts = Number(raw) || 0;
  return ts;
}
export function getCooldownRemaining() {
  const left = Math.max(0, getNextFreeAt() - Date.now());
  return left;
}
export function msUntilFree() { return getCooldownRemaining(); }

// A convenience to compute and schedule using current policy
export function consumeFreeSessionAndStartCooldown() {
  const mins = getCooldownMinutes(); // could be user-override
  const until = Date.now() + mins * 60 * 1000;
  lsWrite(K_NEXT_FREE, String(until));
  return until;
}

// -----------------------------
// Question picking (hook up your own bank/filter later)
// -----------------------------
export function pickQuestionsForTrack(track, catalog, n = SESSION_QUESTION_CAP) {
  const list = Array.isArray(catalog) ? catalog.slice() : [];
  // TODO: add real filtering by `track` tags/difficulty if needed.
  return list.slice(0, Math.max(0, Number(n)||0));
}

// -----------------------------
// Formatting helpers (optional)
// -----------------------------
export function fmtCountdown(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2,"0")}m : ${String(r).padStart(2,"0")}s`;
}

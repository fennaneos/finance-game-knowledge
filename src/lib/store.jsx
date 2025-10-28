// src/lib/store.js

// ---- existing ----
export const getBalance = () => {
  const v = localStorage.getItem('balance');
  return v ? Number(v) : 100000;
};
export const setBalance = (n) => {
  localStorage.setItem('balance', String(n));
};

export const getPositions = () => {
  const v = localStorage.getItem('positions');
  return v ? JSON.parse(v) : [];
};
export const setPositions = (arr) => {
  localStorage.setItem('positions', JSON.stringify(arr));
};

// ---- NEW: lightweight profile/XP/session state ----
const PROF_KEY = 'profile';

function readProfile() {
  const raw = localStorage.getItem(PROF_KEY);
  if (!raw) return { xp: 0, sessions: 0, pro: false };
  try {
    const p = JSON.parse(raw);
    return {
      xp: Number(p?.xp) || 0,
      sessions: Number(p?.sessions) || 0,
      pro: !!p?.pro,
    };
  } catch {
    return { xp: 0, sessions: 0, pro: false };
  }
}
function writeProfile(p) {
  localStorage.setItem(PROF_KEY, JSON.stringify(p));
}

export function getProfile() {
  return readProfile();
}
export function addXp(points = 0) {
  const p = readProfile();
  p.xp = Math.max(0, (p.xp || 0) + Number(points || 0));
  writeProfile(p);
  return p.xp;
}
export function incSessions(delta = 1) {
  const p = readProfile();
  p.sessions = Math.max(0, (p.sessions || 0) + Number(delta || 0));
  writeProfile(p);
  return p.sessions;
}
export function setPro(enabled = true) {
  const p = readProfile();
  p.pro = !!enabled;
  writeProfile(p);
  return p.pro;
}

// ---- Optional: onboarding flag to control redirects ----
const ONB_KEY = 'onboarding.done';
export function markOnboardingDone() {
  localStorage.setItem(ONB_KEY, '1');
}
export function isOnboardingDone() {
  return localStorage.getItem(ONB_KEY) === '1';
}

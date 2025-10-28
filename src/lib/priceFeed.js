// src/lib/priceFeed.js
// Lightweight live price feed with WS (Finnhub) + graceful fallback.

const subs = new Map();          // symbol -> Set(callback)
const last = new Map();          // symbol -> last numeric price
let ws = null;
let wsReady = false;
let fallbackTimer = null;

const KEY = import.meta.env.VITE_FINNHUB_KEY || "";
const USE_WS = !!KEY; // turn off if no key

// --- helpers
const emit = (symbol, price) => {
  if (typeof price !== "number" || !isFinite(price)) return;
  last.set(symbol, price);
  const set = subs.get(symbol);
  if (set) [...set].forEach((fn) => fn(price));
};

// crude starting prices if we have nothing yet
const seedPrice = (symbol) => {
  if (last.has(symbol)) return last.get(symbol);
  // seed close to your screenshots
  if (symbol === "AAPL") return 265.9 + Math.random() * 0.3 - 0.15;
  if (symbol.includes("BTC")) return 115000 + Math.random() * 800 - 400;
  return 100 + Math.random() * 50;
};

// --- WS (Finnhub)
const ensureWS = () => {
  if (!USE_WS || ws || typeof WebSocket === "undefined") return;

  ws = new WebSocket(`wss://ws.finnhub.io?token=${KEY}`);
  ws.onopen = () => {
    wsReady = true;
    // subscribe current symbols
    for (const symbol of subs.keys()) {
      try { ws.send(JSON.stringify({ type: "subscribe", symbol })); } catch {}
    }
  };
  ws.onmessage = (e) => {
    try {
      const msg = JSON.parse(e.data);
      if (msg.type === "trade") {
        // format: { data: [{ p: price, s: symbol, ... }]}
        for (const t of msg.data || []) {
          emit(t.s, t.p);
        }
      }
    } catch {}
  };
  ws.onclose = () => { ws = null; wsReady = false; };
  ws.onerror = () => { ws = null; wsReady = false; };
};

// --- fallback random-walk tick
const startFallback = () => {
  if (fallbackTimer) return;
  fallbackTimer = setInterval(() => {
    for (const symbol of subs.keys()) {
      const p = seedPrice(symbol);
      const drift = symbol.includes("BTC") ? 0.001 : 0.02;
      const next = p + (Math.random() - 0.5) * drift;
      emit(symbol, next);
    }
  }, 1000);
};

export function subscribePrice(symbol, cb) {
  if (!subs.has(symbol)) subs.set(symbol, new Set());
  subs.get(symbol).add(cb);

  // seed immediately
  emit(symbol, seedPrice(symbol));

  if (USE_WS) {
    ensureWS();
    if (ws && wsReady) {
      try { ws.send(JSON.stringify({ type: "subscribe", symbol })); } catch {}
    }
  } else {
    startFallback();
  }

  return () => {
    const set = subs.get(symbol);
    if (set) {
      set.delete(cb);
      if (set.size === 0) subs.delete(symbol);
    }
    if (USE_WS && ws && wsReady) {
      try { ws.send(JSON.stringify({ type: "unsubscribe", symbol })); } catch {}
    }
    if (!USE_WS && subs.size === 0 && fallbackTimer) {
      clearInterval(fallbackTimer);
      fallbackTimer = null;
    }
  };
}

export const getLastPrice = (symbol) => last.get(symbol) ?? seedPrice(symbol);
export const getLiveMap = () => Object.fromEntries(last.entries());

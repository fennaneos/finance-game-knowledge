// src/lib/trendEngine.js
import { getLastPrice } from "./priceFeed";

const KEY = "trend_price_db_v1"; // { [symbol]: { baselineTs, baselinePrice, lastPrice } }
let LOOKBACK_HOURS = 24;         // ← default 24h
const h2ms = (h) => h * 60 * 60 * 1000;

function load() {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
}
function save(db) { localStorage.setItem(KEY, JSON.stringify(db)); }

/** Optionally change lookback at runtime (e.g., 24h vs 7d) */
export function setLookbackHours(h) {
  LOOKBACK_HOURS = Math.max(1, Number(h) || 24);
}

/** Ensure a lookback baseline exists for symbol, update lastPrice */
export function touchSymbol(symbol, price, now = Date.now()) {
  if (price == null || isNaN(price)) return;
  const db = load();
  const row = db[symbol] || {};
  if (!row.baselineTs || now - row.baselineTs > h2ms(LOOKBACK_HOURS) || !row.baselinePrice) {
    row.baselineTs = now;
    row.baselinePrice = price;
  }
  row.lastPrice = price;
  db[symbol] = row;
  save(db);
}

/** Full list with {symbol, change, lastPrice} for current lookback */
export function computeChanges(symbols, now = Date.now()) {
  const db = load();

  // ensure we have baselines & lastPrice for all symbols
  for (const s of symbols) {
    const p = getLastPrice(s);
    if (p != null) {
      const row = db[s] || {};
      if (!row.baselineTs || now - row.baselineTs > h2ms(LOOKBACK_HOURS) || !row.baselinePrice) {
        db[s] = { baselineTs: now, baselinePrice: p, lastPrice: p };
      } else {
        row.lastPrice = p;
        db[s] = row;
      }
    }
  }
  save(db);

  const out = [];
  for (const s of symbols) {
    const r = db[s];
    if (!r || !r.baselinePrice || !r.lastPrice) continue;
    const change = ((r.lastPrice - r.baselinePrice) / r.baselinePrice) * 100;
    out.push({ symbol: s, change, lastPrice: r.lastPrice });
  }
  return out;
}

/** Top-N by absolute move (used for “Trending this week/24h”) */
export function computeTrending(symbols, limit = 6, now = Date.now()) {
  const all = computeChanges(symbols, now);
  return all.sort((a, b) => Math.abs(b.change) - Math.abs(a.change)).slice(0, limit);
}

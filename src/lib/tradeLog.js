// src/lib/tradeLog.js

// Local storage key
const KEY = "trade_log_v1";

/**
 * Return the full list of stored trades
 */
export function getTrades() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

/**
 * Append a new trade record
 * Example trade:
 * { symbol: "AAPL", side: "BUY", entry: 172.1, exit: 185.5, pnl: 1340 }
 */
export function recordTrade(t) {
  if (!t || !t.symbol) return;
  const list = getTrades();
  t.id = t.id || Date.now().toString(36);
  t.timestamp = Date.now();
  list.push(t);
  localStorage.setItem(KEY, JSON.stringify(list));
}

/**
 * Simple filters for last 7 days
 */
function weekAgo() {
  return Date.now() - 7 * 24 * 60 * 60 * 1000;
}

/**
 * Get trades in the past 7 days
 */
function getRecentTrades() {
  const since = weekAgo();
  return getTrades().filter((t) => t.timestamp >= since);
}

/**
 * Trades sorted by number of times traded per symbol (for Trending)
 */
export function weeklyTrending(limit = 6) {
  const trades = getRecentTrades();
  const counts = {};
  for (const t of trades) {
    counts[t.symbol] = (counts[t.symbol] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([symbol, count]) => ({ symbol, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

/**
 * Best closed trades in the past week (positive PnL)
 */
export function weeklyBestClosed(limit = 6) {
  const trades = getRecentTrades()
    .filter((t) => typeof t.pnl === "number" && t.pnl > 0)
    .sort((a, b) => b.pnl - a.pnl);
  return trades.slice(0, limit);
}

/**
 * Worst closed trades in the past week (negative PnL)
 */
export function weeklyWorstClosed(limit = 6) {
  const trades = getRecentTrades()
    .filter((t) => typeof t.pnl === "number" && t.pnl < 0)
    .sort((a, b) => a.pnl - b.pnl);
  return trades.slice(0, limit);
}

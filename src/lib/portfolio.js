import { getBalance, getPositions } from "./store";
import { getLastPrice } from "./priceFeed";

const usd = (n, { min = 2, max = 2 } = {}) => {
  if (min > max) min = max;
  return (n ?? 0).toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: min,
    maximumFractionDigits: max,
  });
};


// Safe USD formatter (fixes maximumFractionDigits error)
export function fmtUsd(n, opts = {}) {
  const v = Number.isFinite(n) ? n : 0;
  const min = Math.max(0, Math.min(2, opts.minimumFractionDigits ?? 2));
  const max = Math.max(min, Math.min(2, opts.maximumFractionDigits ?? 2));
  return v.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: min,
    maximumFractionDigits: max,
  });
}

export function startOfWeek(ts = Date.now()) {
  const d = new Date(ts);
  const day = d.getDay(); // 0..6, Sun = 0
  const diff = (day + 6) % 7; // Monday as start
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - diff);
  return d.getTime();
}

export function selectBalance() {
  return getBalance();
}

export function selectOpenTrades() {
  const pos = getPositions() || [];
  return pos.filter((p) => p.exit === undefined);
}

export function selectClosedTrades() {
  const pos = getPositions() || [];
  return pos
    .filter((p) => p.exit !== undefined)
    .sort((a, b) => (b.ts ?? 0) - (a.ts ?? 0));
}

export function selectWeeklyPerformance() {
  const from = startOfWeek();
  const closed = selectClosedTrades();
  let sum = 0;
  for (const t of closed) {
    if ((t.ts ?? 0) >= from) sum += Number(t.pnl || 0);
  }
  return sum;
}


export function selectSnapshot() {
  const balance = getBalance();
  const positions = getPositions() || [];

  const open = positions.filter((p) => p && p.exit === undefined);
  const closed = positions.filter((p) => p && p.exit !== undefined);

  // 🔴 LIVE open P/L using last price per symbol
  const openPL = open.reduce((s, p) => {
    const mkt = getLastPrice(p.symbol || "AAPL");
    if (!mkt) return s;
    const dir = p.side === "BUY" ? 1 : -1;
    const pnl = ((mkt - p.entry) / p.entry) * (p.amount || 0) * Math.max(1, p.lev || 1) * dir;
    return s + pnl;
  }, 0);

  const usedMargin = open.reduce(
    (s, p) => s + (p.amount || 0) / Math.max(1, p.lev || 1),
    0
  );
  const freeMargin = Math.max(0, balance - usedMargin);

  const now = Date.now();
  const weekAgo = now - 7 * 24 * 3600 * 1000;
  const weeklyPnl = closed.reduce((s, p) => {
    const ts = typeof p.ts === "number" ? p.ts : now;
    return ts >= weekAgo ? s + (p.pnl || 0) : s;
  }, 0);

  const profitableTrades = closed.filter((p) => (p.pnl || 0) > 0).length;
  const losingTrades = closed.filter((p) => (p.pnl || 0) < 0).length;

  return {
    balance,
    positions,
    openPL,
    usedMargin,
    freeMargin,
    availableCash: balance,
    weeklyPnl,
    totalTrades: closed.length,
    profitableTrades,
    losingTrades,
    f: {
      balance: usd(balance),
      openPL: `${openPL >= 0 ? "+" : "-"}${usd(Math.abs(openPL))}`,
      usedMargin: usd(usedMargin),
      freeMargin: usd(freeMargin, { min: 0, max: 0 }),
      availableCash: usd(balance),
      weeklyPnl: `${weeklyPnl >= 0 ? "+" : "-"}${usd(Math.abs(weeklyPnl))}`,
      totalTrades: String(closed.length),
      profitableTrades: String(profitableTrades),
      losingTrades: String(losingTrades),
    },
  };
}

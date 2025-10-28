// src/pages/Portfolio.jsx
import React, { useEffect, useMemo, useState } from "react";
import TopBar from "../components/TopBar";
import BottomNav from "../components/BottomNav";
import WeeklyPerformanceCard from "../components/WeeklyPerformanceCard";
import EmptyState from "../components/EmptyState";
import { fmtUsd, selectBalance, selectOpenTrades, selectClosedTrades, selectWeeklyPerformance } from "../lib/portfolio";
import { getSymbolMeta } from "../lib/symbols";
import { getLastPrice, subscribePrice } from "../lib/priceFeed";
import { SymbolBadge } from "../components/Logos";

 import { weeklyTrending, weeklyBestClosed, weeklyWorstClosed, recordTrade } from "../lib/tradeLog";
import { computeTrending, computeChanges, touchSymbol, setLookbackHours } from "../lib/trendEngine";



if (!localStorage.getItem("demo_trades_injected")) {
  recordTrade({
    symbol: "AAPL",
    side: "BUY",
    entry: 172.1,
    exit: 185.5,
    pnl: 1340.0,
  });
  recordTrade({
    symbol: "TSLA",
    side: "SELL",
    entry: 260.4,
    exit: 270.8,
    pnl: -640.0,
  });
  localStorage.setItem("demo_trades_injected", "1");
}

const tabs = ["Trending", "Open trades", "Closed trades"];

// Market symbols to watch for Trending (weekly movers)
const TREND_POOL = [
  "AAPL","TSLA","MSFT","AMZN","META","NVDA","GOOG","NFLX",
  "GM","F","BAC","WMT","TSM",
  "BTCUSD","ETHUSD","BCHUSD","TRXUSD",
  "EURUSD","GBPUSD",
  "GOLD","SILVER","OIL","OILB","VIX","APA","PLUG","AAL"
];


// a handful of items for Trending/Gainers/Losers sections
//const TREND_LIST = ["AAPL", "BCHUSD", "BTCUSD", "ETHUSD", "EURUSD", "GM", "AAL", "F", "OIL", "OILB", "APA", "PLUG", "VIX", "SILVER", "NFLX", "TRXUSD", "GOLD", "LHA"];

function RowTrending({ symbol, change }) {
  const meta = getSymbolMeta(symbol);
  const [price, setPrice] = useState(() => getLastPrice(symbol));

  useEffect(() => subscribePrice(symbol, setPrice), [symbol]);

  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-3">
        <SymbolBadge symbol={symbol} size={40} />
        <div>
          <div className="text-slate-200 font-semibold">{meta.tickerLabel ?? meta.ticker ?? symbol}</div>
          <div className="text-slate-400 text-sm">{meta.name}</div>
        </div>
      </div>
      <div className="text-right">
        <div className="text-slate-100 font-semibold">{price ? fmtUsd(price) : "--"}</div>
        <div className={`text-sm ${change >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
          {(change >= 0 ? "+" : "-") + Math.abs(change).toFixed(2)}%
        </div>
      </div>
    </div>
  );
}

function RowClosed({ t }) {
  const meta = getSymbolMeta(t.symbol);
  const pos = (t.pnl ?? 0) >= 0;
  return (
    <div className="flex items-center justify-between py-4">
      <div className="flex items-center gap-3">
        <SymbolBadge symbol={t.symbol} size={48} />
        <div>
          <div className="text-slate-200 font-semibold">{meta.tickerLabel ?? meta.ticker ?? t.symbol}</div>
          <div className="text-slate-400 text-sm">
            <span className={t.side === "BUY" ? "text-emerald-400" : "text-rose-400"}>
              {t.side === "BUY" ? "▲ Buy" : "▼ Sell"}
            </span>{" "}
            @ {t.entry?.toFixed?.(2)}
          </div>
        </div>
      </div>
      <div className="text-right">
        <div className={`font-bold ${pos ? "text-emerald-400" : "text-rose-400"}`}>
          {pos ? "+" : "-"}{fmtUsd(Math.abs(t.pnl ?? 0))}
        </div>
        {t.entry && t.exit && (
          <div className={`text-sm ${pos ? "text-emerald-400" : "text-rose-400"}`}>
            {(( (t.exit - t.entry) / t.entry) * 100 * (t.side === "BUY" ? 1 : -1) ).toFixed(2)}%
          </div>
        )}
      </div>
    </div>
  );
}

export default function Portfolio() {
  const [activeTab, setActiveTab] = useState(0);

  // balance + weekly performance synced with store
  const [balance, setBalanceState] = useState(() => selectBalance());
  const [weekly, setWeekly] = useState(() => selectWeeklyPerformance());
  const [openTrades, setOpenTrades] = useState(() => selectOpenTrades());
  const [closedTrades, setClosedTrades] = useState(() => selectClosedTrades());

const [marketRows, setMarketRows] = useState([]);   // for “Trending this week”
const [topGainers, setTopGainers] = useState([]);   // positive movers
const [topLosers,  setTopLosers]  = useState([]);   // negative movers




  // Real activity → Trending/Best/Worst, recompute periodically
const [trendRows, setTrendRows] = useState([]);
const [bestRows, setBestRows] = useState([]);
const [worstRows, setWorstRows] = useState([]);

useEffect(() => {
  // switch lookback to 24h
  setLookbackHours(24);

  // subscribe to prices; recompute on each tick
  const unsubs = TREND_POOL.map((sym) =>
    subscribePrice(sym, (p) => {
      touchSymbol(sym, p);
      setMarketRows(computeTrending(TREND_POOL, 6));
      const all = computeChanges(TREND_POOL);
      setTopGainers(all.filter(r => r.change > 0).sort((a,b) => b.change - a.change).slice(0, 7));
      setTopLosers(all.filter(r => r.change < 0).sort((a,b) => a.change - b.change).slice(0, 7));
    })
  );

  // initial compute (cached)
  setMarketRows(computeTrending(TREND_POOL, 6));
  const all0 = computeChanges(TREND_POOL);
  setTopGainers(all0.filter(r => r.change > 0).sort((a,b) => b.change - a.change).slice(0, 7));
  setTopLosers(all0.filter(r => r.change < 0).sort((a,b) => a.change - b.change).slice(0, 7));

  return () => unsubs.forEach((u) => u && u());
}, []);



/*
  // Refresh store-driven values when navigating here
  useEffect(() => {
    const id = setInterval(() => {
      setBalanceState(selectBalance());
      setWeekly(selectWeeklyPerformance());
      setOpenTrades(selectOpenTrades());
      setClosedTrades(selectClosedTrades());
    }, 800);
    return () => clearInterval(id);
  }, []);
  */

  // Fake changes for trending sections to resemble screenshots
  /*
  const trending = useMemo(() => {
    return TREND_LIST.slice(0, 6).map((s, i) => ({
      symbol: s,
      change: [1.19, 1.46, 1.81, 3.59, 0.09, 0.45][i % 6],
    }));
  }, []);
  const gainers = useMemo(() => {
    return ["GM", "BCHUSD", "AAL", "F", "OIL", "OILB", "APA"].map((s, i) => ({
      symbol: s,
      change: [16.57, 14.38, 10.31, 10.20, 8.39, 7.68, 7.23][i],
    }));
  }, []);
  const losers = useMemo(() => {
    return ["PLUG", "VIX", "SILVER", "NFLX", "TRXUSD", "GOLD", "LHA"].map((s, i) => ({
      symbol: s,
      change: [-15.58, -10.82, -10.53, -9.43, -8.00, -6.91, -5.75][i],
    }));
  }, []);
  */

  return (
    <div className="min-h-[100svh] bg-slate-900 text-slate-100 pb-28">
      <TopBar
        title={fmtUsd(balance)}
        right={<span className="bg-rose-500/20 text-rose-300 text-xs px-2 py-1 rounded-lg border border-rose-400/30">PRO</span>}
      />

      {/* Weekly Performance */}
      <div className="px-4 pt-4">
        <WeeklyPerformanceCard value={weekly} />
      </div>

      {/* Tabs */}
      <div className="mt-4 px-4">
        <div className="flex items-center border-b border-slate-800">
          {tabs.map((t, i) => (
            <button
              key={t}
              onClick={() => setActiveTab(i)}
              className={`px-4 py-3 -mb-px font-medium ${
                i === activeTab
                  ? "text-slate-100 border-b-2 border-indigo-500"
                  : "text-slate-400"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="px-4">
{activeTab === 0 && (
  <>
    <div className="mt-6 text-xl font-bold text-slate-100">Trending (last 24h)</div>
    <div className="mt-2 divide-y divide-slate-800">
      {marketRows.length === 0 ? (
        <div className="text-slate-400 py-6">Gathering market moves…</div>
      ) : (
        marketRows.map((r) => (
          <RowTrending key={r.symbol} symbol={r.symbol} change={r.change} />
        ))
      )}
    </div>

    <div className="mt-8 text-xl font-bold text-slate-100">Top gainers (24h)</div>
    <div className="mt-2 divide-y divide-slate-800">
      {topGainers.length === 0 ? (
        <div className="text-slate-400 py-6">No data yet.</div>
      ) : (
        topGainers.map((r) => (
          <RowTrending key={`g-${r.symbol}`} symbol={r.symbol} change={r.change} />
        ))
      )}
    </div>

    <div className="mt-8 text-xl font-bold text-slate-100">Top losers (24h)</div>
    <div className="mt-2 divide-y divide-slate-800">
      {topLosers.length === 0 ? (
        <div className="text-slate-400 py-6">No data yet.</div>
      ) : (
        topLosers.map((r) => (
          <RowTrending key={`l-${r.symbol}`} symbol={r.symbol} change={r.change} />
        ))
      )}
    </div>
  </>
)}




        {activeTab === 1 && (
          <div className="mt-4">
            {openTrades.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="divide-y divide-slate-800">
                {openTrades.map((t, idx) => (
                  <RowClosed key={idx} t={t} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 2 && (
          <div className="mt-4">
            {closedTrades.length === 0 ? (
              <div className="text-slate-400 text-center py-10">No closed trades yet.</div>
            ) : (
              <div className="divide-y divide-slate-800">
                {closedTrades.map((t, idx) => (
                  <RowClosed key={idx} t={t} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

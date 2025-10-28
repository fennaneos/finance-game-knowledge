// src/pages/Trade.jsx
import React, { useEffect, useMemo, useState } from "react";
import TopBar from "../components/TopBar";
import BottomNav from "../components/BottomNav";
import TradingViewWidget from "../components/TradingViewWidget";
import SymbolPicker from "../components/SymbolPicker";
import { subscribePrice, getLastPrice } from "../lib/priceFeed";
import { getBalance, setBalance, getPositions, setPositions } from "../lib/store";
import { getSymbolMeta } from "../lib/symbols";
import { SymbolBadge } from "../components/Logos";

// ✅ unified trade logger (closed trades only for gainers/losers)
import { recordTrade } from "../lib/tradeLog";

// Reusable bottom sheet (light/dark)
const BottomSheet = ({ open, onClose, children, mode = "light" }) => {
  if (!open) return null;
  const isDark = mode === "dark";
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-slate-900/60" onClick={onClose} />
      <div
        className={
          "absolute inset-x-0 bottom-0 rounded-t-3xl p-5 " +
          (isDark
            ? "bg-slate-900 text-slate-200 border-t border-slate-800"
            : "bg-white text-slate-900")
        }
      >
        {children}
      </div>
    </div>
  );
};

export default function Trade() {
  // State
  const [symbol, setSymbol] = useState("AAPL");
  const [pickSheet, setPickSheet] = useState(false);
  const [openSheet, setOpenSheet] = useState(null); // 'BUY' | 'SELL' | null

  const [balance, setBal] = useState(() => getBalance());
  const [positions, setPos] = useState(() => getPositions() || []);
  const [lastPrice, setLastPrice] = useState(() => getLastPrice(symbol));

  // Active open position for the selected symbol (simplified: one-at-a-time per symbol)
  const active = useMemo(
    () => positions.find((p) => p.symbol === symbol && p.exit === undefined) || null,
    [positions, symbol]
  );

  // Subscribe to live price of current symbol
  useEffect(() => {
    const unsub = subscribePrice(symbol, setLastPrice);
    return () => unsub();
  }, [symbol]);

  // Derived info
  const meta = getSymbolMeta(symbol);
  const livePnl = useMemo(() => {
    if (!active || !lastPrice) return null;
    const dir = active.side === "BUY" ? 1 : -1;
    const pnl =
      ((lastPrice - active.entry) / active.entry) *
      active.amount *
      Math.max(1, active.lev || 1) *
      dir;
    const pct = ((lastPrice - active.entry) / active.entry) * 100 * dir;
    return { pnl, pct };
  }, [active, lastPrice]);

  // Open trade
  const openTrade = (side, amount = 500, lev = 1) => {
    if (active) return; // prevent multiple for demo
    const entry = lastPrice || getLastPrice(symbol);
    const next = [
      ...positions,
      { symbol, side, entry, amount, lev, tsOpen: Date.now() }, // open trade
    ];
    setPos(next);
    setPositions(next);
    setOpenSheet(null);
  };

  const undo = () => {
    if (!active) return;
    const next = positions.filter(
      (p) => !(p.symbol === symbol && p.exit === undefined)
    );
    setPos(next);
    setPositions(next);
  };

  // Confirmation sheet after closing a trade
  const [summary, setSummary] = useState(null);

  const closeTrade = () => {
    if (!active) return;
    const exit = lastPrice || getLastPrice(symbol);
    const dir = active.side === "BUY" ? 1 : -1;
    const pnlRaw =
      ((exit - active.entry) / active.entry) *
      active.amount *
      Math.max(1, active.lev || 1) *
      dir;
    const commission = active.amount * 0.000045;
    const pnl = pnlRaw - commission;

    // ✅ log the closed trade for Portfolio gainers/losers
    recordTrade({
      symbol,
      side: active.side,
      entry: active.entry,
      exit,
      pnl,
      commission,
    });

    // update balance
    const newBal = balance + pnl;
    setBal(newBal);
    setBalance(newBal);

    // persist closed trade with ts (for weekly performance)
    const next = positions.map((p) =>
      p === active ? { ...p, exit, pnl, commission, ts: Date.now() } : p
    );
    setPos(next);
    setPositions(next);

    // show summary
    setSummary({
      symbol,
      side: active.side,
      pnl,
      commission,
      newBal,
    });
  };

  // Dark summary sheet
  const SummarySheet = ({ data, onClose }) => {
    if (!data) return null;
    const gain = data.pnl >= 0;
    return (
      <div className="fixed inset-0 z-50">
        <div
          className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm"
          onClick={onClose}
        />
        <div className="absolute inset-x-0 bottom-0 bg-slate-900 text-slate-100 rounded-t-3xl p-6 border-t border-slate-700">
          <div className="text-center text-xl font-bold mb-2">
            {gain ? "✅ Trade Closed" : "📉 Trade Closed"}
          </div>
          <div className="text-center text-sm text-slate-400 mb-4">
            {data.side} {data.symbol}
          </div>
          <div
            className={`text-center text-3xl font-bold mb-1 ${
              gain ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            {gain ? "+" : "-"}${Math.abs(data.pnl).toFixed(2)}
          </div>
          <div className="text-center text-sm text-slate-400 mb-3">
            Commission: ${data.commission.toFixed(2)}
          </div>
          <div className="text-center text-slate-200 text-sm">
            New Balance:{" "}
            <span className="font-semibold">
              ${data.newBal.toLocaleString()}
            </span>
          </div>
          <button
            onClick={onClose}
            className="mt-6 w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold"
          >
            Done
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-[100svh] bg-slate-900 text-slate-100 pb-28">
      <TopBar
        title={balance.toLocaleString(undefined, {
          style: "currency",
          currency: "USD",
        })}
        right={
          <span className="bg-rose-500/20 text-rose-300 text-xs px-2 py-1 rounded-lg border border-rose-400/30">
            PRO
          </span>
        }
      />

      {/* Header row: selected instrument + change + last price */}
      <div className="px-4 py-3 border-b border-slate-800 flex items-center gap-3">
        <SymbolBadge symbol={symbol} />
        <button
          onClick={() => setPickSheet(true)}
          className="ml-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700"
        >
          Change
        </button>
        <div className="ml-auto text-slate-200">
          {lastPrice ? lastPrice.toFixed(2) : "--"}
        </div>
      </div>

      {/* Chart — stable, won’t refresh unless symbol or core options change */}
      <div className="px-3 mt-3">
        <TradingViewWidget
          symbol={symbol}
          interval="1"
          theme="dark"
          height={560}
          allowSymbolChange={false}
          studies={["Volume@tv-basicstudies"]}
        />
      </div>

      {/* Live P/L chips */}
      {active && livePnl && (
        <div className="px-4 mt-3 grid grid-cols-2 gap-3">
          <div
            className={`px-3 py-2 rounded-lg text-sm font-semibold ${
              livePnl.pnl >= 0
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-rose-500/20 text-rose-300"
            }`}
          >
            {livePnl.pnl >= 0 ? "+" : "-"}$
            {Math.abs(livePnl.pnl).toFixed(2)}
          </div>
          <div
            className={`px-3 py-2 rounded-lg text-sm font-semibold ${
              livePnl.pct >= 0
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-rose-500/20 text-rose-300"
            }`}
          >
            {livePnl.pct >= 0 ? "+" : "-"}
            {Math.abs(livePnl.pct).toFixed(2)}%
          </div>
        </div>
      )}

      {/* Bottom action bar — mirrors your screenshots */}
      {!active ? (
        <div className="fixed bottom-0 inset-x-0 border-t border-slate-800 bg-slate-900">
          <div className="mx-auto max-w-sm px-3 py-3 grid grid-cols-2 gap-3">
            <button
              onClick={() => setOpenSheet("SELL")}
              className="rounded-2xl bg-rose-500 text-white py-4 text-lg font-bold"
            >
              Sell
            </button>
            <button
              onClick={() => setOpenSheet("BUY")}
              className="rounded-2xl bg-emerald-500 text-slate-900 py-4 text-lg font-bold"
            >
              Buy
            </button>
          </div>
        </div>
      ) : (
        <div className="fixed bottom-0 inset-x-0 border-t border-slate-800 bg-slate-900">
          <div className="mx-auto max-w-sm px-3 py-3 grid grid-cols-3 gap-3">
            <button className="rounded-2xl bg-slate-900 border border-slate-700 text-slate-100 py-4 text-lg font-bold">
              Stops
            </button>
            <div className="relative">
              <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[10px] bg-rose-500 text-white px-1.5 py-0.5 rounded-full">
                1 left
              </span>
              <button
                onClick={undo}
                className="w-full rounded-2xl bg-slate-900 border border-slate-700 text-slate-100 py-4 text-lg font-bold"
              >
                Undo
              </button>
            </div>
            <button
              onClick={closeTrade}
              className="rounded-2xl bg-rose-500 text-white py-4 text-lg font-bold"
            >
              Close
            </button>
          </div>
        </div>
      )}

      <BottomNav />

      {/* Symbol Picker (dark sheet) */}
      <BottomSheet
        open={pickSheet}
        onClose={() => setPickSheet(false)}
        mode="dark"
      >
        <SymbolPicker
          onSelect={(s) => setSymbol(s)}
          onClose={() => setPickSheet(false)}
        />
      </BottomSheet>

      {/* Open Trade sheet (dark) */}
      <BottomSheet open={!!openSheet} onClose={() => setOpenSheet(null)} mode="dark">
        <div className="max-w-sm mx-auto">
          <div className="text-lg font-bold mb-2">
            {openSheet === "BUY" ? "Buy" : "Sell"} {meta.name}
          </div>
          <div className="text-sm text-slate-400 mb-4">
            {symbol} • Last {lastPrice ? lastPrice.toFixed(2) : "--"}
          </div>
          <div className="text-sm text-slate-500 mb-1">Amount</div>
          <div className="grid grid-cols-4 gap-2 p-2 rounded-2xl border border-slate-700 bg-slate-800">
            {[100, 500, 1000, 5000].map((a) => (
              <button
                key={a}
                onClick={() => openTrade(openSheet, a, 1)}
                className="rounded-xl py-2 font-semibold bg-slate-900 hover:bg-slate-700 border border-slate-700 text-slate-100"
              >
                ${a.toLocaleString()}
              </button>
            ))}
          </div>
          <button
            onClick={() => openTrade(openSheet, 500, 1)}
            className="mt-5 w-full rounded-2xl bg-emerald-500 text-slate-900 font-bold py-3 hover:brightness-95"
          >
            Open trade
          </button>
        </div>
      </BottomSheet>

      {/* Summary after closing a trade (dark) */}
      <SummarySheet data={summary} onClose={() => setSummary(null)} />
    </div>
  );
}

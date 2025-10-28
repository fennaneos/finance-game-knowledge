// src/pages/Home.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Briefcase, LineChart } from "lucide-react";
import BottomNav from "../components/BottomNav";
import { Card, CardContent } from "../components/UI";
import Mascot from "../components/Mascot";
import { getBalance, getPositions } from "../lib/store";
import QuizSection from "../components/QuizSection";
import { getXP, getStars } from "../lib/quizStore";
import { useNavigate } from "react-router-dom";

// === Track Picker ===
function TracksCard() {
  const nav = useNavigate();
  const [track, setTrack] = useState(
    () => localStorage.getItem("quiz.track") || "mixed-beginner"
  );

  useEffect(() => {
    localStorage.setItem("quiz.track", track);
  }, [track]);

  const btn = "px-3 py-1.5 rounded-full border text-sm";
  const selected = "bg-slate-800 border-slate-600 text-slate-100";
  const unselected =
    "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800";

  return (
    <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-slate-200 font-semibold">Choose your Track</div>
          <div className="text-slate-400 text-sm">
            Tailor questions by difficulty & topic
          </div>
        </div>
        <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700">
          {track}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {[
          "mixed-beginner",
          "mixed-intermediate",
          "mixed-advanced",
          "beginner-tech",
          "intermediate-tech",
          "advanced-tech",
          "fundamentals",
          "macro",
          "risk",
        ].map((t) => (
          <button
            key={t}
            className={`${btn} ${
              track === t ? selected : unselected
            } capitalize`}
            onClick={() => setTrack(t)}
          >
            {t.replace("-", " · ")}
          </button>
        ))}
      </div>

      <div className="mt-4 flex justify-end">
        <button
          onClick={() => nav(`/quiz/start?track=${encodeURIComponent(track)}`)}
          className="rounded-2xl bg-emerald-500 text-slate-900 font-semibold px-4 py-2 hover:brightness-95"
        >
          Start quiz
        </button>
      </div>
    </div>
  );
}

// === Utility Components ===
const IconTile = ({ children }) => (
  <div className="w-11 h-11 rounded-xl bg-slate-800/80 border border-slate-700/60 grid place-items-center">
    {children}
  </div>
);
const IconImg = ({ emoji }) => (
  <span className="text-xl" role="img" aria-label="icon">
    {emoji}
  </span>
);
const Progress = ({ value = 0, max = 39 }) => {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
      <div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} />
    </div>
  );
};

// === Live Equity (unchanged from yours) ===
function useEquityLive() {
  const [equity, setEquity] = useState(0);
  const [pctChange, setPctChange] = useState(0);
  const baselineRef = useRef(null);

  useEffect(() => {
    let timer;
    const compute = () => {
      const cash = getBalance() || 0;
      const positions = (getPositions() || []).filter(
        (p) => p && p.exit === undefined
      );

      const unrealized = positions.reduce((sum, p) => {
        const last = p.entry; // Simplified since no live data here
        if (!last || !p.entry) return sum;
        const dir = p.side === "BUY" ? 1 : -1;
        const lev = Math.max(1, p.lev || 1);
        const pnl =
          ((last - p.entry) / p.entry) * (p.amount || 0) * lev * dir;
        return sum + pnl;
      }, 0);

      const eq = cash + unrealized;
      if (baselineRef.current == null) baselineRef.current = eq;
      const base = baselineRef.current || 1;
      const pct = ((eq - base) / Math.abs(base)) * 100;
      setEquity(eq);
      setPctChange(isFinite(pct) ? pct : 0);
    };

    compute();
    timer = setInterval(compute, 1000);
    return () => clearInterval(timer);
  }, []);

  return { equity, pctChange };
}

// === HOME ===
export default function Home() {
  const navigate = useNavigate();
  const { equity, pctChange } = useEquityLive();

  const [xp, setXP] = useState(getXP());
  const [stars, setStars] = useState(getStars());

  useEffect(() => {
    const t = setInterval(() => {
      setXP(getXP());
      setStars(getStars());
    }, 2000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-[100svh] bg-slate-900 text-slate-200 pb-28">
      {/* XP + Stars */}
      <div className="flex items-center justify-between px-4 pt-4">
        <div className="text-slate-100 font-bold text-xl tracking-wide">
          $100,000.00
        </div>
        <div className="flex flex-col items-end">
          <div className="flex gap-1">
            {Array.from({ length: stars }).map((_, i) => (
              <span key={i} className="text-yellow-400 text-lg">
                ★
              </span>
            ))}
          </div>
          <span className="text-emerald-400 text-sm font-semibold">
            {xp} XP
          </span>
        </div>
      </div>

      {/* Portfolio Section */}
      <section className="px-5 pt-3">
        <div className="text-slate-400 text-sm">Portfolio Value</div>
        <div className="mt-1 text-3xl font-extrabold">
          {equity
            ? `$${equity.toLocaleString(undefined, {
                maximumFractionDigits: 2,
              })}`
            : "$0.00"}
        </div>
        <div
          className={`mt-1 inline-flex items-center text-sm font-semibold ${
            pctChange >= 0 ? "text-emerald-400" : "text-rose-400"
          }`}
        >
          {pctChange >= 0 ? "▲" : "▼"} {pctChange >= 0 ? "+" : ""}
          {pctChange.toFixed(2)}%
        </div>
      </section>

      {/* Hero Card */}
      <div className="px-4 mt-2">
        <Card className="bg-gradient-to-br from-slate-800 to-slate-900 overflow-hidden">
          <CardContent className="py-6 flex items-center gap-4">
            <Mascot className="h-20 w-20" />
            <div>
              <div className="text-slate-100 text-lg font-semibold">
                Welcome back, Trader!
              </div>
              <div className="text-slate-400 text-sm">
                Practice, learn & compete globally
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 px-4 mt-4">
        <Card className="bg-violet-500/20 border-violet-400/30">
          <CardContent className="flex flex-col items-center py-4">
            <Briefcase className="text-violet-300 mb-2" />
            <div className="text-lg font-bold">$8,345</div>
            <div className="text-slate-400 text-xs">Portfolio Value</div>
          </CardContent>
        </Card>
        <Card className="bg-emerald-500/20 border-emerald-400/30">
          <CardContent className="flex flex-col items-center py-4">
            <LineChart className="text-emerald-300 mb-2" />
            <div className="text-lg font-bold">+12.4%</div>
            <div className="text-slate-400 text-xs">This week</div>
          </CardContent>
        </Card>
      </div>

      {/* Leaderboard + Market */}
      <section className="px-5 mt-8">
        <div className="rounded-3xl border border-slate-800 bg-slate-800/40 p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-lg font-semibold">Leaderboard</div>
              <div className="text-slate-400 text-sm">Top traders this week</div>
            </div>
            <button
              onClick={() => navigate("/Leaderboard")}
              className="text-emerald-400 text-sm font-semibold hover:underline"
            >
              View
            </button>
          </div>
        </div>
      </section>

      <section className="px-5 mt-6">
        <div className="rounded-3xl border border-slate-800 bg-slate-800/40 p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-lg font-semibold">Market Overview</div>
              <div className="text-slate-400 text-sm">
                Stocks & Crypto live charts
              </div>
            </div>
            <button
              onClick={() => navigate("/markets")}
              className="text-emerald-400 text-sm font-semibold hover:underline"
            >
              Open
            </button>
          </div>
        </div>
      </section>

      {/* Quiz + Crash Course */}
      <div className="px-4 mt-5">
        <QuizSection />


        <div className="mt-7 rounded-2xl bg-slate-800/40 border border-slate-700 p-4">
          <div className="flex items-center gap-4">
            <IconTile>
              <IconImg emoji="📘" />
            </IconTile>
            <div className="flex-1">
              <div className="font-semibold">Trading Crash Course</div>
              <div className="mt-2">
                <Progress value={0} max={39} />
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Chapters <span className="align-middle">0/39</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

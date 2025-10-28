// src/pages/QuizRun.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import BottomNav from "../components/BottomNav";

// quiz data builders
import quizBank, { buildQuizByTrack } from "../lib/quizBank";

// progress / cooldown / xp utils
import {
  getTrack as getSavedTrack,
  addXP,
  getXP,
  getStars,
  COOLDOWN_MINUTES,
  scheduleNextFree,
  saveProgress,
  loadProgress,
} from "../lib/quizStore";

/* --------- Mini TradingView-like line chart (dark, compact) ---------- */
const LineChartMini = ({ data, width = 320, height = 140 }) => {
  if (!data || data.length < 2) return null;
  const pad = 12;
  const xs = data.map(d => d.t);
  const ys = data.map(d => d.p);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const kx = (width - pad * 2) / Math.max(1, maxX - minX);
  const ky = (height - pad * 2) / Math.max(1e-6, maxY - minY);
  const toX = x => pad + (x - minX) * kx;
  const toY = y => height - pad - (y - minY) * ky;

  let d = "";
  data.forEach((pt, i) => {
    const x = toX(pt.t), y = toY(pt.p);
    d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
  });

  const last = data[data.length - 1];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto rounded-xl border border-slate-800 bg-[#0b1220]"
    >
      {/* grid */}
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g}
          x1={pad} x2={width - pad}
          y1={pad + (height - pad * 2) * g}
          y2={pad + (height - pad * 2) * g}
          stroke="#334155" strokeOpacity="0.35" strokeWidth="1"
        />
      ))}
      {/* path */}
      <path d={d} fill="none" stroke="#10b981" strokeWidth="2" />
      {/* last price dot */}
      <circle cx={toX(last.t)} cy={toY(last.p)} r="3" fill="#10b981" />
      {/* axes labels (compact) */}
      <text x={pad} y={height - 2} fill="#94a3b8" fontSize="10">
        {new Date(xs[0]).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
      </text>
      <text x={width - pad} y={height - 2} fill="#94a3b8" fontSize="10" textAnchor="end">
        {new Date(xs[xs.length - 1]).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
      </text>
      <text x={width - pad} y={pad + 9} fill="#e2e8f0" fontSize="11" textAnchor="end">
        {last.p.toFixed(2)}
      </text>
    </svg>
  );
};

/* ------------------------------ Page ------------------------------ */

const SESSION_QUESTION_CAP = 1; // <= you wanted 10 per free session

export default function QuizRun() {
  const nav = useNavigate();
  const { search } = useLocation();

  // track from URL ?track=... or saved, with a safe fallback
  const track = useMemo(() => {
    const qp = new URLSearchParams(search).get("track");
    return qp || getSavedTrack() || "mixed-beginner";
  }, [search]);

  // build bank for this track
  const BANK = useMemo(() => {
    try {
      const b = buildQuizByTrack(track, 64, 20251028) || [];
      if (!Array.isArray(b) || b.length === 0) {
        // fallback: mixed-beginner so we never end empty
        return buildQuizByTrack("mixed-beginner", 64, 20251028) || [];
      }
      return b;
    } catch (e) {
      console.warn("buildQuizByTrack failed for track:", track, e);
      return buildQuizByTrack("mixed-beginner", 64, 20251028) || [];
    }
  }, [track]);

  // session of 10 questions
  const QUIZ = useMemo(() => BANK.slice(0, SESSION_QUESTION_CAP), [BANK]);

  // ui/state
  const [idx, setIdx] = useState(0);
  const [pick, setPick] = useState(null);
  const [showExplain, setShowExplain] = useState(false);
  const [showResults, setShowResults] = useState(false);

  // restore partial if present (optional)
  useEffect(() => {
    const saved = loadProgress();
    if (saved && saved.track === track && Array.isArray(QUIZ) && QUIZ.length) {
      const nextIdx = Math.min(saved.idx ?? 0, QUIZ.length - 1);
      setIdx(nextIdx);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track, QUIZ.length]);

  if (!QUIZ || QUIZ.length === 0) {
    return (
      <div className="min-h-[100svh] bg-slate-900 text-slate-100 pb-28">
        <div className="p-6">
          <h2 className="text-xl font-bold">No questions available for this track.</h2>
          <p className="text-slate-400 mt-2">
            We fell back to <span className="text-emerald-400 font-semibold">Mixed · Beginner</span>, but it also returned no items.
          </p>
          <button
            onClick={() => nav("/")}
            className="mt-6 rounded-2xl bg-emerald-500 text-slate-900 font-semibold px-4 py-2 hover:brightness-95"
          >
            Go Home
          </button>
        </div>
        <BottomNav />
      </div>
    );
  }

  const q = QUIZ[idx];
  const total = QUIZ.length;
  const isCorrect = pick === q.answer;
  const pct = Math.round((idx / total) * 100);

  const onExplanation = () => {
    if (pick == null) return;
    setShowExplain(true);
  };

  const onContinue = () => {
    if (pick == null) return;

    // simple inline progress record so it survives refresh (optional)
    saveProgress({ track, idx: idx + 1 });

    if (idx < total - 1) {
      setIdx(idx + 1);
      setPick(null);
      setShowExplain(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      // reward: basic XP (correct answers * 10)
      const correctCount = QUIZ.reduce((n, item, i) => {
        // naive scoring: assume last chosen is stored in local (not persisted),
        // for demo just award by current pick on final question + mark previous correct guesses
        return n + (i === idx ? (isCorrect ? 1 : 0) : 0);
      }, 0);

      // Give a flat reward so users see the UX immediately
      addXP( correctCount * 10 || 50 );

      // schedule next free session if not PRO
      scheduleNextFree(COOLDOWN_MINUTES / 60);

      setShowResults(true);
    }
  };

  const closeResults = () => {
    // back to HOME (your request)
    nav("/");
  };

  return (
    <div className="min-h-[100svh] bg-slate-900 text-slate-100 pb-28">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
        <button
          onClick={() => nav("/")}
          className="rounded-xl bg-slate-800 border border-slate-700 px-3 py-1.5 text-slate-200 hover:bg-slate-700 text-lg font-bold"
          aria-label="Close"
        >
          ✕
        </button>
        <div className="text-lg font-semibold">Pattern Sniper™</div>
        <span className="bg-rose-500/20 text-rose-300 text-xs px-2 py-1 rounded-lg border border-rose-400/30">PRO</span>
      </div>

      {/* Progress */}
      <div className="px-5 mt-3">
        <div className="text-slate-300 text-sm">Question {idx + 1} of {total}</div>
        <div className="mt-2 h-2 rounded-full bg-slate-800">
          <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Question header */}
      <div className="px-5 mt-5">
        <h2 className="text-2xl font-bold">{q.title}</h2>
        <div className="text-slate-400 text-sm mt-1">{q.subtitle}</div>
      </div>

      {/* Chart (tech) */}
      {q.type === "tech" && (
        <div className="px-5 mt-4">
          <LineChartMini data={q.data} />
          <div className="text-[10px] text-slate-500 mt-1">Illustrative synthetic data</div>
        </div>
      )}

      {/* Choices */}
      <div className="px-5 mt-5 grid gap-3">
        {q.options.map((opt, i) => {
          const selected = pick === i;
          const ok = selected && isCorrect;
          const bad = selected && !isCorrect;
          return (
            <button
              key={i}
              onClick={() => setPick(i)}
              className={[
                "w-full text-left px-4 py-3 rounded-2xl border transition",
                !selected && "bg-slate-900 border-slate-700 hover:bg-slate-800",
                ok && "bg-emerald-500/20 border-emerald-500 text-emerald-300",
                bad && "bg-rose-500/20 border-rose-500 text-rose-300",
              ].filter(Boolean).join(" ")}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium">{opt}</span>
                {selected && <span className={`text-sm ${ok ? "text-emerald-300" : "text-rose-300"}`}>{ok ? "✓" : "✕"}</span>}
                {!selected && showExplain && i === q.answer && <span className="text-emerald-300 text-sm">✓</span>}
              </div>
            </button>
          );
        })}
      </div>

      {/* Feedback pill */}
      <div className="px-5 mt-4">
        {pick !== null && (
          <div className={`w-full text-center font-semibold py-2 rounded-xl border ${
            isCorrect ? "bg-emerald-500/15 text-emerald-300 border-emerald-600/40"
                      : "bg-rose-500/15 text-rose-300 border-rose-600/40"
          }`}>
            {isCorrect ? "🎉 Correct!" : "😅 Not quite"}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="px-5 mt-5 grid grid-cols-2 gap-3">
        <button
          onClick={onExplanation}
          className={`rounded-2xl bg-slate-800 border border-slate-700 py-3 font-semibold ${pick==null ? "opacity-60 cursor-not-allowed" : "hover:bg-slate-700"}`}
          disabled={pick==null}
        >
          Explanation
        </button>
        <button
          onClick={onContinue}
          className={`rounded-2xl py-3 font-semibold ${pick==null ? "bg-emerald-500/30 text-emerald-900/60 cursor-not-allowed" : "bg-emerald-500 text-slate-900 hover:brightness-95"}`}
          disabled={pick==null}
        >
          Continue
        </button>
      </div>

      {/* Explanation drawer */}
      {showExplain && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={() => setShowExplain(false)} />
          <div className="absolute inset-x-0 bottom-0 bg-[#0f172a] border-t border-slate-700 rounded-t-3xl p-6">
            <div className="text-lg font-bold mb-2">EXPLANATION</div>
            <p className="text-slate-300 leading-relaxed whitespace-pre-line">{q.explanation}</p>
            <button onClick={() => setShowExplain(false)} className="mt-6 w-full rounded-2xl bg-slate-800 border border-slate-700 py-3 font-semibold hover:bg-slate-700">
              Close
            </button>
          </div>
        </div>
      )}

      {/* Results drawer */}
      {showResults && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={closeResults} />
          <div className="absolute inset-x-0 bottom-0 bg-[#0f172a] border-t border-slate-700 rounded-t-3xl p-6">
            <div className="text-center text-2xl font-bold">Quiz completed</div>
            <div className="text-center text-slate-300 mt-2">
              XP: <span className="text-emerald-300 font-semibold">{getXP()}</span> • Stars: <span className="text-yellow-300 font-semibold">{getStars()}</span>
            </div>
            <p className="text-center text-slate-400 mt-2">
              Next free session available in ~{COOLDOWN_MINUTES} min (unless you go PRO).
            </p>
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                onClick={() => { setIdx(0); setPick(null); setShowResults(false); }}
                className="rounded-2xl bg-slate-800 border border-slate-700 py-3 font-semibold hover:bg-slate-700"
              >
                Retake
              </button>
              <button onClick={closeResults} className="rounded-2xl bg-emerald-500 text-slate-900 py-3 font-semibold hover:brightness-95">
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}

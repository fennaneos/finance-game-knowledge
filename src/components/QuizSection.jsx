// src/components/QuizSection.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getTrack, setTrack,
  getNextFreeAt, msUntilFree,
  SESSION_QUESTION_CAP, COOLDOWN_MINUTES,
  isPro
} from "../lib/quizStore";
import CooldownSheet from "./ColdownSheet";
import ProPaywall from "./ProPaywall";

const RadarLogo = ({ size = 72 }) => (
  <svg width={size} height={size} viewBox="0 0 96 96">
    <defs><radialGradient id="g" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#34d399"/><stop offset="100%" stopColor="#10b981" stopOpacity="0.1"/></radialGradient></defs>
    <circle cx="48" cy="48" r="44" fill="#0b1220" stroke="#1f2937" strokeWidth="2" />
    <circle cx="48" cy="48" r="30" fill="none" stroke="#334155" strokeDasharray="4 6" />
    <circle cx="48" cy="48" r="18" fill="none" stroke="#334155" strokeDasharray="4 6" />
    <circle cx="48" cy="48" r="8"  fill="none" stroke="#475569" />
    <path d="M48 48 L86 36" stroke="#34d399" strokeWidth="3" />
    <circle cx="48" cy="48" r="5" fill="url(#g)" stroke="#10b981" />
  </svg>
);

function fmt(ms) {
  const s = Math.max(0, Math.floor(ms/1000));
  const m = Math.floor(s/60);
  const r = s % 60;
  return `${m.toString().padStart(2,"0")}m ${r.toString().padStart(2,"0")}s`;
}

export default function QuizSection() {
  const nav = useNavigate();
  const [track, setTrackState] = useState(getTrack());
  const [leftMs, setLeftMs] = useState(msUntilFree());
  const [showLock, setShowLock] = useState(false);
  const [showPro, setShowPro] = useState(false);

  useEffect(() => {
    setTrack(track); // persist
  }, [track]);

  useEffect(() => {
    const t = setInterval(() => setLeftMs(msUntilFree()), 1000);
    return () => clearInterval(t);
  }, []);

  const locked = !isPro() && getNextFreeAt() > Date.now();

  const start = () => {
    if (locked) { setShowLock(true); return; }
    nav(`/quiz/start?track=${encodeURIComponent(track)}`);
  };

  const btn = "px-3 py-1.5 rounded-full border text-sm";
  const selected = "bg-slate-800 border-slate-600 text-slate-100";
  const unselected = "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800";

  return (
    <section className="px-4">
      <div className="rounded-3xl bg-slate-800/60 border border-slate-700 p-5">
        <div className="flex items-center gap-4">
          <RadarLogo />
          <div className="flex-1">
            <h3 className="text-xl font-extrabold">Pattern Sniper™ Quiz</h3>
            <p className="text-slate-300 text-sm mt-1">
              Improve your pattern recognition skills through interactive quizzes on technical & fundamental analysis.
            </p>
          </div>
        </div>

        {/* Tracks */}
        <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-slate-200 font-semibold">Choose your Track</div>
              <div className="text-slate-400 text-sm">Tailor questions by difficulty & topic</div>
            </div>
            {!isPro() && getNextFreeAt() > 0 && (
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700">
                Next free in {fmt(leftMs)}
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {[
              ["mixed-beginner","Mixed · Beginner"],
              ["mixed-intermediate","Mixed · Intermediate"],
              ["mixed-advanced","Mixed · Advanced"],
              ["beginner-tech","Tech · Beginner"],
              ["intermediate-tech","Tech · Intermediate"],
              ["advanced-tech","Tech · Advanced"],
              ["fundamentals","Fundamentals"],
              ["macro","Macro"],
              ["risk","Risk"],
            ].map(([val, label]) => (
              <button key={val}
                className={`${btn} ${track===val ? selected : unselected}`}
                onClick={() => setTrackState(val)}>
                {label}
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div className="text-xs text-slate-400">
              Free session: up to {SESSION_QUESTION_CAP} questions · cooldown {COOLDOWN_MINUTES}m
            </div>
            <button
              onClick={start}
              className={`rounded-2xl px-4 py-2 font-semibold ${locked
                ? "bg-slate-700 text-slate-300 cursor-not-allowed"
                : "bg-emerald-500 text-slate-900 hover:brightness-95"}`}
            >
              {locked ? `Locked (${fmt(leftMs)})` : "Start quiz"}
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CooldownSheet
        open={showLock}
        onClose={() => setShowLock(false)}
        onGoPro={() => { setShowLock(false); setShowPro(true); }}
      />
      <ProPaywall open={showPro} onClose={() => setShowPro(false)} />
    </section>
  );
}

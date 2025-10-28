// src/pages/QuizHome.jsx
import React from "react";
import { Link } from "react-router-dom";
import TopBar from "../components/TopBar";
import BottomNav from "../components/BottomNav";
import { useNavigate } from "react-router-dom";
import { resetQuiz } from "../lib/quizStore";



// ---- Inline dark logos (placeholders). Replace with your SVGs when ready ----
const RadarLogo = ({ size = 92 }) => (
  <svg width={size} height={size} viewBox="0 0 96 96" className="drop-shadow">
    <defs>
      <radialGradient id="g" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#34d399" stopOpacity="1" />
        <stop offset="100%" stopColor="#10b981" stopOpacity="0.1" />
      </radialGradient>
    </defs>
    <circle cx="48" cy="48" r="44" fill="#0b1220" stroke="#1f2937" strokeWidth="2" />
    <circle cx="48" cy="48" r="30" fill="none" stroke="#334155" strokeDasharray="4 6" />
    <circle cx="48" cy="48" r="18" fill="none" stroke="#334155" strokeDasharray="4 6" />
    <circle cx="48" cy="48" r="8"  fill="none" stroke="#475569" />
    <path d="M48 48 L86 36" stroke="#34d399" strokeWidth="3" />
    <circle cx="48" cy="48" r="5" fill="url(#g)" stroke="#10b981" />
    <path d="M22 70 C28 60, 40 58, 48 64 C57 70, 70 65, 76 52" fill="none" stroke="#22d3ee" strokeWidth="2"/>
  </svg>
);

const IconTile = ({ children }) => (
  <div className="w-11 h-11 rounded-xl bg-slate-800/80 border border-slate-700/60 grid place-items-center">
    {children}
  </div>
);

const IconImg = ({ emoji }) => (
  <span className="text-xl" role="img" aria-label="icon">{emoji}</span>
);

// Simple progress bar (0/39 like in screenshot)
const Progress = ({ value = 0, max = 39 }) => {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
      <div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} />
    </div>
  );
};

export default function QuizHome() {
      const navigate = useNavigate();

  const onStart = () => {
    resetQuiz();        // fresh start
    navigate("/quiz/start");
  };
  return (
    <div className="min-h-[100svh] bg-slate-900 text-slate-100 pb-28">
      {/* Top bar with balance + PRO pill like other screens */}
      <TopBar
        title="$ 100,000.02"
        right={
          <span className="bg-rose-500/20 text-rose-300 text-xs px-2 py-1 rounded-lg border border-rose-400/30">
            PRO
          </span>
        }
      />

      {/* Hero / Pattern Sniper header */}
      <section className="px-5 pt-6">
        <div className="mx-auto grid place-items-center">
          <RadarLogo />
        </div>

        <h1 className="text-3xl font-extrabold text-center mt-6 tracking-tight">
          Pattern Sniper™ Quiz
        </h1>
        <p className="text-center text-slate-300 mt-3 leading-relaxed max-w-xl mx-auto">
          Improve your pattern recognition skills through interactive quizzes on
          <span className="font-semibold"> technical</span> and{" "}
          <span className="font-semibold">fundamental</span> analysis.
        </p>

        {/* Feature list card */}
        <div className="mt-7 rounded-3xl bg-slate-800/60 border border-slate-700 px-5 py-6">
          <div className="flex items-start gap-4">
            <IconTile><IconImg emoji="🖼️" /></IconTile>
            <div>
              <div className="font-semibold">Learn technical analysis</div>
              <p className="text-slate-300 text-sm mt-1">
                Try to determine the price moves by analysing real historical
                chart patterns and indicators.
              </p>
            </div>
          </div>

          <div className="h-px bg-slate-700/60 my-5" />

          <div className="flex items-start gap-4">
            <IconTile><IconImg emoji="🧠" /></IconTile>
            <div>
              <div className="font-semibold">Master fundamental analysis</div>
              <p className="text-slate-300 text-sm mt-1">
                Discover how macroeconomics, politics and news influence various assets.
              </p>
            </div>
          </div>

          <div className="h-px bg-slate-700/60 my-5" />

          <div className="flex items-start gap-4">
            <IconTile><IconImg emoji="🧪" /></IconTile>
            <div>
              <div className="font-semibold">Test your knowledge</div>
              <p className="text-slate-300 text-sm mt-1">
                Assess and improve your knowledge of various theoretical terms.
              </p>
            </div>
          </div>
        </div>

        

        {/* CTA */}
        <Link
          to="/quiz/start"
          className="block mt-8 w-full rounded-2xl bg-emerald-500 text-slate-900 text-center font-semibold py-4 hover:brightness-95"
        >
          Let&apos;s go
        </Link>
      </section>

      <BottomNav />

              <button
          onClick={() => navigate("/home")}
          className="block mt-8 w-full rounded-2xl font-semibold bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200"
        >
          Go Home
        </button>
    </div>
  );
}

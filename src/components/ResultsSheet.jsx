// src/components/ResultsSheet.jsx
import React, { useEffect } from "react";
import { getQuiz } from "../lib/quizStore";
import { getBalance, setBalance } from "../lib/store";

export default function ResultsSheet({
  open,
  onDone,
  bonusPerCorrect = 1000, // $1,000 per correct (5/10 => $5,000) like your screenshot
}) {
  if (!open) return null;
  const s = getQuiz() || { correct: 0, total: 10 };
  const bonus = (s.correct || 0) * bonusPerCorrect;

  useEffect(() => {
    // credit once when opened
    const credited = sessionStorage.getItem("quiz.bonusCredited");
    if (!credited) {
      setBalance((getBalance() || 0) + bonus);
      sessionStorage.setItem("quiz.bonusCredited", "1");
    }
  }, [bonus]);

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" />
      <div className="absolute inset-x-0 bottom-0 bg-[#1a1f2e] text-slate-100 rounded-t-3xl p-6 border-t border-slate-700">
        <div className="flex items-center gap-4">
          {/* Mascot (dark) */}
          <div className="w-20 h-20 rounded-full bg-slate-800 grid place-items-center text-3xl">🏁</div>
          <div>
            <div className="text-2xl font-extrabold">Well done!</div>
            <div className="text-slate-400 text-sm">
              Practice pays: you just earned bonus game cash.
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-6">
          <div className="rounded-2xl bg-slate-800/60 border border-slate-700 p-4 text-center">
            <div className="text-slate-400 text-sm">Correct answers</div>
            <div className="text-3xl font-extrabold mt-1">{s.correct}/{s.total}</div>
          </div>
          <div className="rounded-2xl bg-slate-800/60 border border-slate-700 p-4 text-center">
            <div className="text-slate-400 text-sm">Bonus earned</div>
            <div className="text-3xl font-extrabold mt-1">${bonus.toLocaleString()}</div>
          </div>
        </div>

        <button
          onClick={onDone}
          className="mt-6 w-full rounded-2xl bg-emerald-500 text-slate-900 font-semibold py-3 hover:brightness-95"
        >
          Done
        </button>
      </div>
    </div>
  );
}

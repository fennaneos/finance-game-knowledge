// src/components/ProPaywall.jsx
import React from "react";
import { setPro } from "../lib/quizStore";

export default function ProPaywall({ open, onClose }) {
  if (!open) return null;
  const activate = (plan) => {
    // simulate purchase
    setPro(true);
    onClose?.(plan);
  };

  const Tile = ({ children, active }) => (
    <div className={`flex-1 rounded-2xl p-4 text-center border ${
      active ? "border-emerald-400 bg-emerald-400/10" : "border-slate-700 bg-slate-800/40"
    }`}>{children}</div>
  );

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md" onClick={() => onClose?.()} />
      <div className="absolute inset-x-0 bottom-0 bg-[#1b1f2d] text-slate-100 rounded-t-3xl p-6 border-t border-slate-700">
        {/* header */}
        <div className="flex items-center justify-between">
          <div className="text-xl font-extrabold">10X your trading skills with PRO</div>
          <button onClick={() => onClose?.()} className="h-9 w-9 grid place-items-center rounded-full bg-slate-800">✕</button>
        </div>

        {/* bullets */}
        <ul className="mt-4 space-y-2 text-slate-200">
          {[
            "Full School access",
            "Unlimited Pattern Sniper Quiz",
            "+$400,000 game money",
            "Unlimited x100 leverages",
            "Undo a losing trade 1x/week",
            "No ads",
          ].map((b, i) => (
            <li key={i} className="flex items-center gap-3">
              <span className="text-emerald-400">✔</span> {b}
            </li>
          ))}
        </ul>

        {/* plans */}
        <div className="mt-5 flex gap-3">
          <Tile><div className="text-sm text-slate-300">Monthly</div><div className="text-xl font-bold mt-1">$2.99</div></Tile>
          <Tile><div className="text-sm text-slate-300">Yearly</div><div className="text-xl font-bold mt-1">$29.99</div></Tile>
          <Tile active><div className="text-sm text-slate-300">Lifetime</div><div className="text-xl font-bold mt-1">$69.99</div></Tile>
        </div>

        <button
          onClick={() => activate("lifetime")}
          className="mt-6 w-full rounded-2xl bg-emerald-500 text-slate-900 font-semibold py-3 hover:brightness-95"
        >
          Upgrade to PRO
        </button>

        <div className="text-center text-xs text-slate-400 mt-3">Cancel anytime.</div>
      </div>
    </div>
  );
}

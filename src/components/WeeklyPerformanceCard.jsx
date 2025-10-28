// src/components/WeeklyPerformanceCard.jsx
import React from "react";

export default function WeeklyPerformanceCard({ value }) {
  const pos = value >= 0;
  return (
    <div className="rounded-3xl p-4 bg-gradient-to-b from-indigo-900/60 to-slate-900 border border-indigo-800">
      <div className="text-center text-slate-300 text-sm mb-2">
        Weekly Performance
      </div>
      <div className={`text-center text-3xl font-extrabold ${pos ? "text-emerald-400" : "text-rose-400"}`}>
        {pos ? "+" : "-"}${Math.abs(value).toFixed(2)}
      </div>

      {/* Faux sparkline bar – simple visual like the screenshot */}
      <div className="mt-4 h-24 w-full rounded-xl bg-gradient-to-b from-slate-800 to-slate-900 relative overflow-hidden">
        <div className="absolute inset-x-6 bottom-3 h-[2px] bg-slate-700/40" />
        <div className={`absolute left-6 right-6 bottom-3 h-[2px] ${pos ? "bg-emerald-400" : "bg-rose-400"}`} />
        <div className={`absolute right-6 bottom-3 w-[3px] h-16 rounded-full ${pos ? "bg-emerald-400" : "bg-rose-400"}`} />
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 px-1">
        <span>Mon</span><span>Wed</span><span>Fri</span>
      </div>
    </div>
  );
}

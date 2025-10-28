// src/components/EmptyState.jsx
import React from "react";
import { Link } from "react-router-dom";

export default function EmptyState() {
  return (
    <div className="text-center px-6 py-12">
      <div className="mx-auto mb-6 w-44 h-44 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center">
        <div className="w-24 h-24 rounded-full bg-slate-700" />
      </div>
      <div className="text-xl font-semibold text-slate-200 mb-2">Nothing here</div>
      <p className="text-slate-400 mb-6">
        Open some trades to make yourself and Travolta happy.
      </p>
      <Link
        to="/trade"
        className="inline-block rounded-2xl bg-teal-500 text-slate-900 font-bold px-6 py-3"
      >
        Start trading
      </Link>
    </div>
  );
}

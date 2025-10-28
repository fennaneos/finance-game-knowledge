// src/pages/Profile.jsx
import React, { useEffect, useRef, useState } from "react";
import BottomNav from "../components/BottomNav";
import { selectSnapshot } from "../lib/portfolio";
import { Edit3, Camera, Gift, TrendingUp, TrendingDown } from "lucide-react";
import { getXP, getStars } from "../lib/quizStore";

const Tile = ({ icon, label, value }) => (
  <div className="bg-slate-800/90 rounded-2xl p-4 text-center border border-slate-700 shadow-inner">
    <div className="text-slate-300 text-xl mb-1">{icon}</div>
    <div className="text-slate-400 text-xs">{label}</div>
    <div className="text-slate-100 font-semibold mt-1">{value}</div>
  </div>
);

export default function Profile() {
  // Avatar state -> persisted
  const AVATAR_KEY = "profile_avatar_dataurl";
  const [avatar, setAvatar] = useState(null);
  const fileRef = useRef(null);
    const [xp, setXP] = useState(getXP());
  const [stars, setStars] = useState(getStars());
  useEffect(() => {
    const t = setInterval(() => {
      setXP(getXP());
      setStars(getStars());
    }, 2000)});

  useEffect(() => {
    const saved = localStorage.getItem(AVATAR_KEY);
    if (saved) setAvatar(saved);
  }, []);

  const onPickFile = () => fileRef.current?.click();
  const onFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      setAvatar(dataUrl);
      localStorage.setItem(AVATAR_KEY, dataUrl);
    };
    reader.readAsDataURL(f);
    e.target.value = "";
  };

  // Portfolio snapshot (synced to store)
  const snap = selectSnapshot();

  return (
    <div className="min-h-[100svh] bg-slate-900 text-slate-100 pb-28">
      {/* Top bar (matches app style) */}
      <div className="sticky top-0 z-10 bg-slate-900/95 backdrop-blur border-b border-slate-800">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="text-slate-300">Connecting...</div>
          <span className="text-xs font-semibold bg-rose-500/20 text-rose-300 px-2.5 py-1 rounded-full border border-rose-400/40">
            PRO
          </span>
        </div>
      </div>

      {/* Header */}
      <div className="px-4 pt-4 pb-2 flex items-center gap-4">
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center">
            {avatar ? (
              <img src={avatar} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-4xl">👤</span>
            )}
          </div>
<button
  type="button" 
  onClick={onPickFile}
  className="absolute -bottom-1 -right-1 z-10 bg-slate-900 p-2 rounded-full border border-slate-700 hover:bg-slate-800"
  title="Change photo"
>
  <Camera size={16} />
</button>
<input
  ref={fileRef}
  type="file"
  accept="image/*"
  className="hidden"
  onChange={onFileChange}
/>

        </div>

        <div>
          <div className="text-xl font-bold flex items-center gap-2">
            Guest <span className="text-slate-400 text-sm">#844575292</span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm text-slate-300">Puffy baby 1</span>
            <button className="text-xs bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-700 flex items-center gap-1">
              <Edit3 size={12} /> Edit
            </button>
          </div>
          <div className="text-base mt-2">🇲🇦</div>
        </div>
      </div>

      {/* Upgrade / Invite */}
      <div className="px-4 space-y-3">
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 flex justify-between items-center">
          <div>
            <div className="text-slate-200 text-sm">
              Upgrade to Pro and get full access to Trading School.
            </div>
            <button className="text-teal-300 font-semibold mt-1">
              Upgrade to Pro now
            </button>
          </div>
          <div className="text-4xl">🧑‍🏫</div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 flex items-center gap-3">
          <div className="text-3xl">🎁</div>
          <div>
            <div className="text-sm text-slate-200">Ready for gifts?</div>
            <button className="text-teal-300 font-semibold">
              Invite a friend →
            </button>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3 px-4 mt-5">
        <Tile icon={"💼"} label="Total Portfolio Value" value={snap.f.balance} />
        <Tile icon={"📈"} label="Weekly Performance" value={snap.f.weeklyPnl} />
        <Tile icon={"➕➖"} label="Open Positions PL" value={snap.f.openPL} />
        <Tile icon={"💵"} label="Available Cash" value={snap.f.availableCash} />
        <Tile icon={"💣"} label="Margin Level" value={"N/A"} />
        <Tile icon={"🛢️"} label="Free Margin" value={snap.f.freeMargin} />
        <Tile icon={"✋"} label="Used Margin" value={snap.f.usedMargin} />
        <Tile icon={"📊"} label="Total Trades" value={snap.f.totalTrades} />
        <Tile icon={<TrendingUp size={18} />} label="Profitable Trades" value={snap.f.profitableTrades} />
        <Tile icon={<TrendingDown size={18} />} label="Losing Trades" value={snap.f.losingTrades} />
      </div>

      <BottomNav />
    </div>
  );
}

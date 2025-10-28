import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Share2,
  Star,
  Mail,
  RefreshCcw,
  Trash2,
  LogIn,
  ExternalLink,
  Instagram,
} from "lucide-react";

function ListRow({ icon, label, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 py-4 px-2 border-b border-slate-700/40 text-left
        ${danger ? "text-rose-300" : "text-slate-100"} hover:bg-slate-800/50`}
    >
      <div className="w-6 h-6 flex items-center justify-center opacity-90">
        {icon}
      </div>
      <span className="flex-1">{label}</span>
      <ExternalLink className="w-4 h-4 opacity-50" />
    </button>
  );
}

function Confirm({ open, title, body, onCancel, onConfirm }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-slate-900/70" onClick={onCancel} />
      <div className="absolute inset-x-4 bottom-8 rounded-2xl bg-slate-900 border border-slate-700 p-5 text-slate-200">
        <div className="text-lg font-extrabold">{title}</div>
        <p className="text-slate-400 text-sm mt-1">{body}</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            onClick={onCancel}
            className="py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-100"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="py-2 rounded-xl bg-rose-500 text-white font-semibold"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Settings() {
  const nav = useNavigate();
  const [confirm, setConfirm] = useState(null); // "reset" | "delete" | null

  const doShare = () => {
    const url = window.location.origin;
    const title = "Try this Trading Simulator!";
    const text = "Practice, learn & compete without risking a penny.";
    if (navigator.share) {
      navigator.share({ title, text, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
      alert("Link copied to clipboard");
    }
  };

  return (
    <div className="min-h-[100svh] bg-[#6f5fe2] text-slate-100">
      {/* Header */}
      <div className="pt-4 pb-3 px-4 flex items-center gap-3">
        <button
          onClick={() => nav(-1)}
          className="p-2 rounded-xl bg-slate-800/50 border border-slate-700"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="text-2xl font-extrabold">Settings</div>
        <div className="ml-auto">
          <span className="text-xs font-semibold bg-rose-500/25 text-rose-200 px-2.5 py-1 rounded-full border border-rose-400/30">
            PRO
          </span>
        </div>
      </div>

      {/* Instagram banner */}
      <div className="px-4">
        <div className="rounded-2xl overflow-hidden bg-gradient-to-r from-slate-900 to-slate-800 border border-slate-700">
          <div className="p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl p-2 bg-slate-900 border border-slate-700">
                <Instagram className="w-6 h-6 text-pink-400" />
              </div>
              <div className="text-slate-300 text-sm">
                Follow us for tips & giveaways
              </div>
            </div>
            <a
              href="https://instagram.com/"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-xl bg-teal-400 text-slate-900 font-semibold"
            >
              Follow us on Instagram
            </a>
          </div>
        </div>
      </div>

      {/* List */}
      <div className="mt-6 px-4 rounded-2xl bg-slate-900/40 border border-slate-700/50">
        <ListRow icon={<Share2 />} label="Share this app" onClick={doShare} />
        <ListRow
          icon={<Star />}
          label="Rate us"
          onClick={() =>
            window.open(
              "https://play.google.com/store/apps",
              "_blank",
              "noopener"
            )
          }
        />
        <ListRow
          icon={<Mail />}
          label="Contact us"
          onClick={() => (window.location.href = "mailto:support@example.com")}
        />
        <ListRow
          icon={<RefreshCcw />}
          label="Reset account"
          onClick={() => setConfirm("reset")}
        />
        <ListRow
          icon={<Trash2 />}
          label="Delete account"
          onClick={() => setConfirm("delete")}
          danger
        />
        <ListRow
          icon={<LogIn />}
          label="Login"
          onClick={() => nav("/login")}
        />
      </div>

      {/* Language */}
      <div className="px-4 mt-6">
        <div className="text-slate-200 font-semibold mb-2">
          Choose your language
        </div>
        <div className="flex gap-3">
          {["🇬🇧", "🇩🇪", "🇪🇸", "🇫🇷", "🇵🇹"].map((flag) => (
            <button
              key={flag}
              className="text-2xl rounded-xl bg-slate-900/50 border border-slate-700 px-4 py-2 hover:bg-slate-800"
              title="Change language"
              onClick={() => alert("Language selector coming soon")}
            >
              {flag}
            </button>
          ))}
        </div>
      </div>

      {/* Footer links */}
      <div className="px-4 mt-10 pb-24 flex items-center gap-6 text-slate-200/80">
        <a
          href="#"
          className="underline underline-offset-2 hover:text-slate-100"
        >
          Privacy Policy
        </a>
        <a
          href="#"
          className="underline underline-offset-2 hover:text-slate-100"
        >
          Terms of Use
        </a>
      </div>

      {/* Confirms */}
      <Confirm
        open={confirm === "reset"}
        title="Reset account?"
        body="This clears your local progress (balance, positions, favorites). You can’t undo this."
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          localStorage.clear();
          setConfirm(null);
          alert("Local data cleared");
          nav("/");
        }}
      />
      <Confirm
        open={confirm === "delete"}
        title="Delete account?"
        body="This would permanently delete your account if you were logged in. (Stub in demo.)"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          alert("Account deletion request submitted (demo).");
        }}
      />
    </div>
  );
}

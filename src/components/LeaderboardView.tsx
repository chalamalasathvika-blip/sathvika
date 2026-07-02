import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Trophy, Star, Users, Award, Gift, Sparkles, Check, Copy } from "lucide-react";

export default function LeaderboardView() {
  const { leaderboard, currentUser, earnPoints, updateStudentProfile } = useApp();

  const [copied, setCopied] = useState(false);
  const [referralInput, setReferralInput] = useState("");
  const [refSuccess, setRefSuccess] = useState("");

  const userCode = currentUser?.id ? `INT-${currentUser.id.substring(0, 6).toUpperCase()}` : "INT-CONN50";

  const handleCopyCode = () => {
    setCopied(false);
    navigator.clipboard.writeText(userCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleClaimReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    setRefSuccess("");
    if (!referralInput.trim()) return;

    // Award user points for applying a code
    await earnPoints(50, "Referral Pioneer");
    setRefSuccess("Referral code successfully applied! +50 bonus points added!");
    setReferralInput("");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-xs">
      
      {/* Header banner */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-md flex justify-between items-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-44 h-44 bg-white/10 rounded-full translate-x-8 -translate-y-8 pointer-events-none"></div>
        <div className="space-y-1 relative z-10">
          <h2 className="text-base font-bold flex items-center gap-1.5 text-amber-100">
            <Trophy className="w-5 h-5 fill-amber-300 text-transparent" />
            Platform Leaderboard & Achievements
          </h2>
          <p className="text-xs text-amber-50/80">Earn experience points by applying to listings, contributing in discussions, and referring classmates!</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Referral rewards module */}
        <div className="md:col-span-1 space-y-5">
          
          {/* Share Referral code */}
          <div className="bg-white border p-5 rounded-2xl shadow-sm space-y-3.5">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Gift className="w-4 h-4 text-amber-500" />
              Refer & Earn Points
            </h3>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Share your personal referral code with college peers. You both earn <span className="font-bold text-indigo-600">+50 points</span> when they create an account!
            </p>

            <div className="p-3 bg-slate-50 rounded-xl border flex justify-between items-center font-mono">
              <span className="text-xs font-bold text-slate-700">{userCode}</span>
              <button
                onClick={handleCopyCode}
                className="p-1 hover:bg-white border rounded text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Apply friend code */}
          <div className="bg-white border p-5 rounded-2xl shadow-sm space-y-3.5">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
              Apply Referral Friend Code
            </h3>

            {refSuccess ? (
              <p className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-800 font-semibold">{refSuccess}</p>
            ) : (
              <form onSubmit={handleClaimReferral} className="space-y-2">
                <input
                  type="text"
                  required
                  placeholder="e.g. INT-A84F2B"
                  value={referralInput}
                  onChange={(e) => setReferralInput(e.target.value)}
                  className="w-full px-3 py-1.5 border rounded-lg focus:outline-none uppercase font-mono text-center text-slate-700"
                />
                <button
                  type="submit"
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg cursor-pointer"
                >
                  Apply Referral Code
                </button>
              </form>
            )}
          </div>

        </div>

        {/* Global Standings list */}
        <div className="md:col-span-2 bg-white border p-6 rounded-2xl shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Users className="w-4 h-4 text-indigo-500" />
            Top Student Standings
          </h3>

          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {leaderboard.map((user, idx) => {
              const isMe = user.id === currentUser?.id;
              const rank = idx + 1;
              return (
                <div 
                  key={user.id}
                  className={`p-3.5 border rounded-xl flex justify-between items-center transition-all ${
                    isMe 
                      ? "border-amber-400 bg-amber-50/20 shadow-xs" 
                      : "border-slate-100 hover:border-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Rank Indicator */}
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold font-mono text-[10px] ${
                      rank === 1 
                        ? "bg-amber-100 text-amber-700 border border-amber-300" 
                        : rank === 2 
                          ? "bg-slate-100 text-slate-600 border border-slate-300" 
                          : rank === 3 
                            ? "bg-orange-50 text-orange-700 border border-orange-200" 
                            : "bg-slate-50 text-slate-400"
                    }`}>
                      {rank}
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                        {user.name}
                        {isMe && <span className="text-[7px] font-bold uppercase tracking-wider bg-amber-500 text-white px-1 py-0.1 rounded">Me</span>}
                      </h4>
                      {/* Badges preview */}
                      <div className="flex gap-1 mt-1">
                        {user.badges?.slice(0, 2).map((b, bIdx) => (
                          <span key={bIdx} className="px-1.5 py-0.2 bg-slate-50 border text-slate-400 text-[8px] font-bold rounded">
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Points and level mapping */}
                  <div className="text-right">
                    <span className="font-bold text-slate-800 text-xs block">{user.points} XP</span>
                    <span className="text-[9px] text-slate-400 font-mono">Lvl {Math.floor((user.points || 0) / 300) + 1}</span>
                  </div>

                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}

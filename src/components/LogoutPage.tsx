import React from "react";
import { useApp } from "../context/AppContext";
import { motion } from "motion/react";
import { LogIn, Compass, Trophy, Sparkles, BookOpen, ShieldCheck } from "lucide-react";

interface LogoutPageProps {
  onReturnToLogin?: () => void;
}

export default function LogoutPage({ onReturnToLogin }: LogoutPageProps) {
  const { setIsLoggedOut } = useApp();

  const handleBackToLogin = () => {
    if (onReturnToLogin) {
      onReturnToLogin();
    } else {
      setIsLoggedOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden"
      >
        {/* Banner header resembling the theme of InternConnect */}
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 p-8 text-center text-white relative">
          <div className="absolute top-4 right-4 text-[10px] opacity-40 font-mono">SECURE CLOSE</div>
          <div className="inline-flex items-center justify-center w-14 h-14 bg-white/10 rounded-xl mb-4">
            <ShieldCheck className="w-8 h-8 text-indigo-200 animate-pulse" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Safely Signed Out</h1>
          <p className="text-indigo-100/80 text-sm mt-1">Thank you for visiting InternConnect</p>
        </div>

        <div className="p-8 space-y-6">
          <div className="text-center space-y-2">
            <p className="text-slate-600 text-sm leading-relaxed">
              Your session has been successfully closed. All your profile configurations, resume analysis history, and gamified experience points remain safely persisted in the cloud database.
            </p>
          </div>

          {/* Engagement panel displaying benefits of returning */}
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-3.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Continuous Career Building
            </span>
            
            <div className="space-y-2.5">
              <div className="flex items-start gap-2.5">
                <div className="p-1 bg-indigo-50 rounded-lg text-indigo-600 mt-0.5">
                  <Compass className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-700">Track New Listings</h4>
                  <p className="text-[11px] text-slate-500">Over 100+ vetted local tech internship opportunities updated weekly.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="p-1 bg-indigo-50 rounded-lg text-indigo-600 mt-0.5">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-700">AI Placement Optimization</h4>
                  <p className="text-[11px] text-slate-500">Let the AI Path Architect analyze resume files for key placement matches.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="p-1 bg-indigo-50 rounded-lg text-indigo-600 mt-0.5">
                  <Trophy className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-700">Level Up standing</h4>
                  <p className="text-[11px] text-slate-500">Solve daily roadmap tasks to earn XP points and claim top positions.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Action button */}
          <button
            type="button"
            onClick={handleBackToLogin}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            <LogIn className="w-4 h-4" />
            Sign Back In
          </button>

          <div className="text-center">
            <span className="text-[10px] text-slate-400 font-mono">
              © 2026 InternConnect • Protected via Cloud IAM
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

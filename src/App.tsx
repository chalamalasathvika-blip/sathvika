import React from "react";
import { AppProvider, useApp } from "./context/AppContext";
import LoginPage from "./components/LoginPage";
import LogoutPage from "./components/LogoutPage";
import Navbar from "./components/Navbar";
import StudentDashboard from "./components/StudentDashboard";
import StudentProfile from "./components/StudentProfile";
import InternshipSearch from "./components/InternshipSearch";
import NearbyMap from "./components/NearbyMap";
import InternshipDetails from "./components/InternshipDetails";
import AIResumeAnalyzer from "./components/AIResumeAnalyzer";
import AICareerRoadmap from "./components/AICareerRoadmap";
import ResumeBuilder from "./components/ResumeBuilder";
import EmployerDashboard from "./components/EmployerDashboard";
import AdminDashboard from "./components/AdminDashboard";
import Forum from "./components/Forum";
import LeaderboardView from "./components/LeaderboardView";
import { Sparkles, FileSearch, HelpCircle, Trophy } from "lucide-react";

function MainAppContent() {
  const { currentUser, loading, currentView, setView, isLoggedOut } = useApp();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-slate-500 font-medium mt-3 font-mono">Loading InternConnect session...</p>
      </div>
    );
  }

  // Auth gate
  if (!currentUser) {
    if (isLoggedOut) {
      return <LogoutPage />;
    }
    return <LoginPage />;
  }

  // Render view depending on state
  const renderActiveView = () => {
    switch (currentView) {
      case "dashboard":
        return <StudentDashboard />;
      case "profile":
        return <StudentProfile />;
      case "explore":
        return <InternshipSearch />;
      case "nearby-map":
        return <NearbyMap />;
      case "internship-details":
        return <InternshipDetails />;
      case "resume-analyzer":
        return <AIResumeAnalyzer />;
      case "career-roadmap":
        return <AICareerRoadmap />;
      case "resume-builder":
        return <ResumeBuilder />;
      case "employer-dashboard":
        return <EmployerDashboard />;
      case "admin-dashboard":
        return <AdminDashboard />;
      case "forum":
        return <Forum />;
      case "leaderboard":
        return <LeaderboardView />;
      default:
        return <StudentDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-700 flex flex-col">
      <Navbar />

      {/* Main Workspace Frame */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          
          {/* Quick Shortcuts Sidebar - Print Hidden! */}
          <aside className="lg:col-span-1 space-y-4 print:hidden">
            
            {/* Navigational Quick Shortcuts list */}
            {currentUser.role === "student" && (
              <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-xs space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block px-2">AI Toolboxes</span>
                <button
                  onClick={() => setView("resume-analyzer")}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
                    currentView === "resume-analyzer" ? "bg-indigo-50 text-indigo-700" : "hover:bg-slate-50 text-slate-600"
                  }`}
                >
                  <FileSearch className="w-4 h-4 text-indigo-600" />
                  ATS Resume Feedback
                </button>
                <button
                  onClick={() => setView("career-roadmap")}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
                    currentView === "career-roadmap" ? "bg-indigo-50 text-indigo-700" : "hover:bg-slate-50 text-slate-600"
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  AI Path Architect
                </button>
                <button
                  onClick={() => setView("leaderboard")}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
                    currentView === "leaderboard" ? "bg-indigo-50 text-indigo-700" : "hover:bg-slate-50 text-slate-600"
                  }`}
                >
                  <Trophy className="w-4 h-4 text-indigo-600" />
                  Referrals & Standing
                </button>
              </div>
            )}

            {/* Platform Help desk info block */}
            <div className="bg-indigo-900 text-indigo-100/90 rounded-2xl p-5 shadow-sm space-y-2.5">
              <h4 className="text-xs font-bold flex items-center gap-1">
                <HelpCircle className="w-4 h-4 text-indigo-300" />
                InternConnect Help
              </h4>
              <p className="text-[10px] text-indigo-200/80 leading-relaxed">
                Connect your real account details to apply. Your AI recommendations match skills to optimize placement probability rates.
              </p>
            </div>

          </aside>

          {/* Active Workstation Stage */}
          <main className="lg:col-span-3">
            {renderActiveView()}
          </main>

        </div>
      </div>

      <footer className="bg-white border-t border-slate-100 py-6 text-center text-[10px] text-slate-400 font-mono mt-12 print:hidden">
        © 2026 InternConnect System Portal • Built with Google AI Studio Sandbox
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}

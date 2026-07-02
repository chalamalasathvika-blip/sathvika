import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { 
  Bell, 
  LogOut, 
  User, 
  Award, 
  Trophy, 
  Search, 
  Compass, 
  BookOpen, 
  LayoutDashboard, 
  CheckSquare, 
  MessageSquare,
  Sparkles,
  Menu,
  X,
  Shield
} from "lucide-react";

export default function Navbar() {
  const { 
    currentUser, 
    logoutUser, 
    notifications, 
    markNotificationAsRead, 
    currentView, 
    setView 
  } = useApp();

  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const unreadNotifs = notifications.filter(n => !n.read);

  const handleNotifClick = async (id: string) => {
    await markNotificationAsRead(id);
  };

  const getRoleBadgeColor = (role: string) => {
    switch(role) {
      case "admin": return "bg-red-100 text-red-700 border-red-200";
      case "employer": return "bg-emerald-100 text-emerald-700 border-emerald-200";
      default: return "bg-indigo-100 text-indigo-700 border-indigo-200";
    }
  };

  const renderNavLinks = () => {
    if (!currentUser) return null;

    if (currentUser.role === "student") {
      return (
        <>
          <button 
            onClick={() => { setView("dashboard"); setShowMobileMenu(false); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
              currentView === "dashboard" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            My Dashboard
          </button>
          <button 
            onClick={() => { setView("explore"); setShowMobileMenu(false); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
              currentView === "explore" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Compass className="w-4 h-4" />
            Explore listings
          </button>
          <button 
            onClick={() => { setView("nearby-map"); setShowMobileMenu(false); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
              currentView === "nearby-map" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Compass className="w-4 h-4" />
            Nearby Map
          </button>
          <button 
            onClick={() => { setView("resume-builder"); setShowMobileMenu(false); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
              currentView === "resume-builder" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Resume Builder
          </button>
          <button 
            onClick={() => { setView("career-roadmap"); setShowMobileMenu(false); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
              currentView === "career-roadmap" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            AI Career Roadmap
          </button>
          <button 
            onClick={() => { setView("forum"); setShowMobileMenu(false); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
              currentView === "forum" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Discussions
          </button>
        </>
      );
    } else if (currentUser.role === "employer") {
      return (
        <>
          <button 
            onClick={() => { setView("employer-dashboard"); setShowMobileMenu(false); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
              currentView === "employer-dashboard" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            Employer Workspace
          </button>
          <button 
            onClick={() => { setView("forum"); setShowMobileMenu(false); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
              currentView === "forum" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Community Forum
          </button>
        </>
      );
    } else if (currentUser.role === "admin") {
      return (
        <>
          <button 
            onClick={() => { setView("admin-dashboard"); setShowMobileMenu(false); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
              currentView === "admin-dashboard" ? "bg-red-50 text-red-700 font-semibold" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Shield className="w-4 h-4" />
            System Administration
          </button>
          <button 
            onClick={() => { setView("forum"); setShowMobileMenu(false); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
              currentView === "forum" ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Forum Controls
          </button>
        </>
      );
    }
    return null;
  };

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center">
            <div 
              onClick={() => setView(currentUser?.role === "student" ? "dashboard" : currentUser?.role === "employer" ? "employer-dashboard" : "admin-dashboard")}
              className="flex items-center gap-2 cursor-pointer font-bold text-slate-800 text-lg sm:text-xl font-sans tracking-tight"
            >
              <div className="flex items-center justify-center w-9 h-9 bg-indigo-600 rounded-lg text-white">
                <Compass className="w-5 h-5 animate-spin-slow" />
              </div>
              <span>Intern<span className="text-indigo-600">Connect</span></span>
            </div>
            {currentUser && (
              <span className={`hidden sm:inline-block text-[10px] uppercase font-bold px-2 py-0.5 border rounded-full ml-3 ${getRoleBadgeColor(currentUser.role)}`}>
                {currentUser.role}
              </span>
            )}
          </div>

          {/* Desktop Navigation */}
          {currentUser && (
            <div className="hidden lg:flex items-center gap-2">
              {renderNavLinks()}
            </div>
          )}

          {/* Right Controls */}
          {currentUser ? (
            <div className="flex items-center gap-3">
              {/* Gamification Indicator for Students */}
              {currentUser.role === "student" && (
                <div 
                  onClick={() => setView("leaderboard")}
                  className="hidden md:flex items-center gap-2 bg-gradient-to-r from-amber-50 to-amber-100/50 hover:from-amber-100 hover:to-amber-200/50 border border-amber-200/60 rounded-full px-3 py-1 cursor-pointer transition-all"
                >
                  <Trophy className="w-4 h-4 text-amber-600 fill-amber-400" />
                  <div className="text-xs">
                    <span className="font-bold text-amber-900">{currentUser.points || 0} pts</span>
                    <span className="text-amber-700/80 ml-1">Lvl {currentUser.level || 1}</span>
                  </div>
                </div>
              )}

              {/* Notification Bell */}
              <div className="relative">
                <button 
                  onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                  className="p-1.5 hover:bg-slate-50 text-slate-500 hover:text-indigo-600 rounded-full cursor-pointer relative transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  {unreadNotifs.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-600 rounded-full animate-ping"></span>
                  )}
                  {unreadNotifs.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full"></span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifDropdown && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-50 flex justify-between items-center">
                      <span className="text-sm font-semibold text-slate-800">System Notifications</span>
                      {unreadNotifs.length > 0 && (
                        <span className="text-[10px] bg-rose-50 text-rose-600 font-bold px-2 py-0.5 rounded-full">
                          {unreadNotifs.length} new
                        </span>
                      )}
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-6 text-center text-xs text-slate-400">
                          No recent alerts or reminders.
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div 
                            key={notif.id}
                            onClick={() => handleNotifClick(notif.id)}
                            className={`px-4 py-2.5 hover:bg-slate-50 border-b border-slate-50 text-xs transition-colors cursor-pointer flex items-start gap-2 ${
                              !notif.read ? "bg-indigo-50/30" : ""
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full mt-1.5 ${!notif.read ? "bg-indigo-600" : "bg-transparent"}`}></span>
                            <div className="flex-1">
                              <p className="text-slate-700 font-medium">{notif.message}</p>
                              <span className="text-[10px] text-slate-400 block mt-1">
                                {new Date(notif.date).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Trigger */}
              {currentUser.role === "student" && (
                <button 
                  onClick={() => setView("profile")}
                  className={`p-1.5 hover:bg-slate-50 rounded-full border border-slate-100 cursor-pointer transition-colors ${
                    currentView === "profile" ? "border-indigo-600 text-indigo-600 bg-indigo-50/50" : "text-slate-600"
                  }`}
                >
                  <User className="w-5 h-5" />
                </button>
              )}

              {/* Logout Button */}
              <button 
                onClick={logoutUser}
                className="p-1.5 hover:bg-slate-50 text-rose-500 hover:text-rose-700 rounded-full cursor-pointer transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-5 h-5" />
              </button>

              {/* Mobile Menu Button */}
              <button 
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="p-1.5 hover:bg-slate-50 text-slate-500 rounded-lg lg:hidden cursor-pointer"
              >
                {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400">Connect to Start</span>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {showMobileMenu && currentUser && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-1">
          {renderNavLinks()}
          {currentUser.role === "student" && (
            <div className="pt-2 border-t border-slate-50">
              <div className="flex items-center justify-between px-3 py-1.5 text-xs text-amber-800 font-bold bg-amber-50 rounded-lg">
                <span className="flex items-center gap-1">
                  <Trophy className="w-4 h-4 text-amber-600 fill-amber-400" />
                  Scorecard Progress
                </span>
                <span>{currentUser.points} points (Lvl {currentUser.level})</span>
              </div>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

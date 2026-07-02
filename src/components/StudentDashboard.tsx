import React from "react";
import { useApp } from "../context/AppContext";
import { 
  CheckCircle, 
  Clock, 
  MapPin, 
  TrendingUp, 
  Calendar, 
  ChevronRight, 
  Award, 
  Sparkles, 
  AlertCircle,
  Briefcase
} from "lucide-react";

export default function StudentDashboard() {
  const { 
    currentUser, 
    internships, 
    applications, 
    setView, 
    setSelectedInternship 
  } = useApp();

  // 1. Calculate profile completion percentage
  const calculateCompleteness = () => {
    if (!currentUser) return 0;
    let score = 0;
    if (currentUser.name) score += 15;
    if (currentUser.email) score += 10;
    if (currentUser.phone) score += 15;
    if (currentUser.collegeName) score += 10;
    if (currentUser.skills && currentUser.skills.length > 0) score += 15;
    if (currentUser.linkedinUrl) score += 15;
    if (currentUser.resumeText) score += 20;
    return score;
  };

  const completionPercent = calculateCompleteness();

  // 2. Filter recommended internships based on student skills
  const studentSkills = currentUser?.skills || [];
  const recommendedList = internships
    .filter(i => i.approved)
    .map(intern => {
      let matchCount = 0;
      intern.skillsRequired.forEach(skill => {
        if (studentSkills.some(s => s.toLowerCase().includes(skill.toLowerCase()))) {
          matchCount++;
        }
      });
      const matchPercentage = intern.skillsRequired.length > 0 
        ? Math.round((matchCount / intern.skillsRequired.length) * 100)
        : 50;

      return { ...intern, matchPercentage };
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage)
    .slice(0, 3);

  // 3. Application list and timeline mapping
  const studentApps = applications.filter(app => app.studentId === currentUser?.id);
  const scheduledInterviews = studentApps.filter(app => app.status === "Interview Scheduled");

  const getStatusStepIndex = (status: string) => {
    const steps = ["Applied", "Viewed", "Shortlisted", "Interview Scheduled", "Selected", "Rejected"];
    return steps.indexOf(status);
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case "Selected": return "text-emerald-600 bg-emerald-50 border-emerald-200";
      case "Rejected": return "text-rose-600 bg-rose-50 border-rose-200";
      case "Interview Scheduled": return "text-amber-600 bg-amber-50 border-amber-200";
      default: return "text-indigo-600 bg-indigo-50 border-indigo-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-6 sm:p-8 text-white relative shadow-md overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-16 translate-x-16 pointer-events-none"></div>
        <div className="relative z-10">
          <span className="text-xs uppercase font-mono tracking-widest text-indigo-200 bg-white/10 px-2.5 py-1 rounded-full">
            Student workspace
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-3">
            Welcome back, {currentUser?.name || "Explorer"}!
          </h2>
          <p className="text-indigo-100/80 text-sm mt-1 max-w-xl">
            Analyze your profile, build resumes, track active applications, and get matched with top local technical internships instantly.
          </p>
        </div>
      </div>

      {/* Grid Layout: Profile completeness & Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile Completeness card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-semibold text-slate-800">Profile Completeness</h3>
              <span className="text-sm font-bold text-indigo-600">{completionPercent}%</span>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-slate-100 rounded-full h-2.5 mb-4">
              <div 
                className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${completionPercent}%` }}
              ></div>
            </div>

            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              Complete your profile fields and paste your resume text to enable accurate AI matchmaking and resume scoring.
            </p>
          </div>

          <div>
            {completionPercent < 100 ? (
              <button 
                onClick={() => setView("profile")}
                className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-medium rounded-lg text-xs transition-colors cursor-pointer text-center"
              >
                Complete Profile Attributes
              </button>
            ) : (
              <div className="flex items-center gap-2 text-emerald-600 text-xs font-semibold bg-emerald-50 p-2 rounded-lg border border-emerald-100">
                <CheckCircle className="w-4 h-4" />
                Profile is optimized for matching!
              </div>
            )}
          </div>
        </div>

        {/* AI Recommendations Highlight */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
              Recommended Internships
            </h3>
            <button 
              onClick={() => setView("explore")}
              className="text-indigo-600 hover:text-indigo-700 text-xs font-semibold flex items-center cursor-pointer"
            >
              Explore All <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {recommendedList.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">
                No active recommended listings found. Configure your skills profile to trigger matches!
              </div>
            ) : (
              recommendedList.map((intern) => (
                <div 
                  key={intern.id}
                  onClick={() => { setSelectedInternship(intern); setView("internship-details"); }}
                  className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3.5 border border-slate-100 hover:border-indigo-100 hover:shadow-sm rounded-xl transition-all cursor-pointer bg-slate-50/50"
                >
                  <div className="flex items-center gap-3">
                    <img 
                      src={intern.companyLogo} 
                      alt={intern.companyName}
                      className="w-10 h-10 rounded-lg object-contain bg-white border p-1"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">{intern.title}</h4>
                      <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <span>{intern.companyName}</span> • <MapPin className="w-3 h-3 inline" /> <span>{intern.location}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-2 sm:mt-0 self-end sm:self-auto">
                    <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full px-2 py-0.5 font-bold">
                      {intern.matchPercentage}% AI Match
                    </span>
                    <span className="text-[10px] text-slate-400">{intern.stipend}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Row: Active Application tracking and Schedules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Applications List & Timeline Tracking */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-slate-500" />
            Active Application Timelines
          </h3>

          <div className="space-y-5">
            {studentApps.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                You haven't applied to any internships yet. Find listing openings in Explore.
              </div>
            ) : (
              studentApps.map((app) => {
                const currentIdx = getStatusStepIndex(app.status);
                return (
                  <div key={app.id} className="p-4 border border-slate-100 rounded-xl space-y-3 bg-slate-50/20">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <img 
                          src={app.companyLogo} 
                          alt={app.companyName}
                          className="w-6 h-6 object-contain"
                          referrerPolicy="no-referrer"
                        />
                        <span className="text-xs font-bold text-slate-800">{app.internshipTitle}</span>
                        <span className="text-[10px] text-slate-400">({app.companyName})</span>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusColor(app.status)}`}>
                        {app.status}
                      </span>
                    </div>

                    {/* Simple Timeline indicators */}
                    <div className="relative pt-2">
                      <div className="absolute top-4 left-0 right-0 h-0.5 bg-slate-100 z-0"></div>
                      <div 
                        className="absolute top-4 left-0 h-0.5 bg-indigo-600 z-0 transition-all duration-500"
                        style={{ width: `${Math.min(100, (currentIdx / 4) * 100)}%` }}
                      ></div>

                      <div className="relative z-10 flex justify-between text-[9px] font-semibold text-slate-400">
                        {["Applied", "Viewed", "Shortlisted", "Interview", "Decision"].map((label, step) => {
                          const isCompleted = step <= currentIdx && app.status !== "Rejected";
                          const isRejected = app.status === "Rejected" && step === currentIdx;
                          return (
                            <div key={label} className="flex flex-col items-center">
                              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center text-[7px] ${
                                isRejected 
                                  ? "border-rose-500 bg-rose-500 text-white" 
                                  : isCompleted 
                                    ? "border-indigo-600 bg-indigo-600 text-white" 
                                    : "border-slate-200 bg-white"
                              }`}>
                                {isCompleted ? "✓" : step + 1}
                              </div>
                              <span className={`mt-1.5 ${isCompleted ? "text-indigo-600 font-bold" : "text-slate-400"}`}>
                                {label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Schedules and Badges column */}
        <div className="space-y-6">
          
          {/* Calendar Schedules */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-500" />
              Interview Schedules
            </h3>

            <div className="space-y-3">
              {scheduledInterviews.length === 0 ? (
                <div className="p-3 bg-slate-50 rounded-xl text-center text-xs text-slate-400 flex flex-col items-center gap-1">
                  <AlertCircle className="w-4 h-4 text-slate-300" />
                  No upcoming meetings.
                </div>
              ) : (
                scheduledInterviews.map((interview) => (
                  <div key={interview.id} className="p-3 border-l-4 border-amber-500 bg-amber-50/50 rounded-r-xl text-xs space-y-1">
                    <p className="font-bold text-slate-800">Meeting with {interview.companyName}</p>
                    <p className="text-slate-600">Position: {interview.internshipTitle}</p>
                    <p className="text-[10px] text-amber-700 font-medium mt-1 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Date & Time details sent to {currentUser?.email}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Gamification Badge Collector Box */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-800 mb-3 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-500" />
              Achievements & Badges
            </h3>

            <div className="grid grid-cols-4 gap-2">
              {currentUser?.badges && currentUser.badges.map((badge, idx) => (
                <div 
                  key={idx} 
                  className="flex flex-col items-center justify-center p-2 bg-gradient-to-br from-amber-50 to-orange-50/50 border border-amber-100 rounded-xl text-center shadow-xs group cursor-pointer hover:scale-105 transition-transform"
                  title={badge}
                >
                  <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white mb-1 shadow-xs font-mono font-bold text-xs">
                    {badge.charAt(0)}
                  </div>
                  <span className="text-[8px] font-bold text-slate-600 truncate w-full">{badge}</span>
                </div>
              ))}
              {(!currentUser?.badges || currentUser.badges.length === 0) && (
                <div className="col-span-4 text-center py-4 text-xs text-slate-400">
                  Earn your first badge by updating your profile.
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { 
  Building2, 
  MapPin, 
  Calendar, 
  Clock, 
  DollarSign, 
  Sparkles, 
  CheckCircle, 
  AlertTriangle, 
  Share2, 
  BookOpen, 
  ArrowLeft,
  Users
} from "lucide-react";

export default function InternshipDetails() {
  const { 
    selectedInternship, 
    setView, 
    applyToInternship, 
    currentUser, 
    saveInternship, 
    savedInternshipIds,
    aiGetSkillGap
  } = useApp();

  const [coverLetter, setCoverLetter] = useState("");
  const [hasApplied, setHasApplied] = useState(false);
  const [applyLoading, setApplyLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [shareCopied, setShareCopied] = useState(false);

  // AI Skill Gap State
  const [gapLoading, setGapLoading] = useState(false);
  const [gapData, setGapData] = useState<any>(null);

  useEffect(() => {
    if (!selectedInternship) return;
    
    // Trigger AI Skill Gap analysis on details mount
    const fetchSkillGap = async () => {
      setGapLoading(true);
      try {
        const data = await aiGetSkillGap(selectedInternship.skillsRequired);
        setGapData(data);
      } catch (err) {
        console.error("Failed to run AI Skill Gap analyzer:", err);
      } finally {
        setGapLoading(false);
      }
    };

    fetchSkillGap();
  }, [selectedInternship]);

  if (!selectedInternship) {
    return (
      <div className="text-center py-12 bg-white rounded-2xl border">
        <p className="text-sm text-slate-500">No internship selected.</p>
        <button onClick={() => setView("explore")} className="mt-2 text-indigo-600 font-bold text-xs">
          Back to Listings
        </button>
      </div>
    );
  }

  const isSaved = savedInternshipIds.includes(selectedInternship.id);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      alert("Please log in to apply");
      return;
    }
    setApplyLoading(true);
    try {
      await applyToInternship(selectedInternship.id, coverLetter);
      setHasApplied(true);
      setSuccessMsg("Application submitted successfully! Your tracking timeline has initialized.");
    } catch (err: any) {
      alert(err.message || "Failed to submit application");
    } finally {
      setApplyLoading(false);
    }
  };

  const handleShare = () => {
    setShareCopied(false);
    const mockUrl = `${window.location.origin}/internships/${selectedInternship.id}`;
    navigator.clipboard.writeText(mockUrl);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Back button */}
      <button 
        onClick={() => setView("explore")}
        className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 cursor-pointer transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Listings Explore
      </button>

      {/* Main card */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Listing Details Core Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-start">
            <div className="flex gap-4">
              <img 
                src={selectedInternship.companyLogo} 
                alt={selectedInternship.companyName}
                className="w-16 h-16 object-contain border bg-white rounded-xl p-1"
                referrerPolicy="no-referrer"
              />
              <div>
                <h2 className="text-xl font-bold text-slate-800 tracking-tight">{selectedInternship.title}</h2>
                <span className="text-sm text-slate-500 font-semibold flex items-center gap-1 mt-0.5">
                  <Building2 className="w-4 h-4" />
                  {selectedInternship.companyName}
                </span>
                <span className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {selectedInternship.location} ({selectedInternship.type})
                </span>
              </div>
            </div>
            
            <div className="flex gap-1.5">
              <button 
                onClick={handleShare}
                className={`p-2 border rounded-xl hover:bg-slate-50 text-slate-500 cursor-pointer relative ${
                  shareCopied ? "border-emerald-500 text-emerald-600" : "border-slate-200"
                }`}
                title="Copy Link to Clipboard"
              >
                <Share2 className="w-4 h-4" />
                {shareCopied && (
                  <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[9px] px-2 py-0.5 rounded shadow whitespace-nowrap animate-fade-in">
                    Copied URL!
                  </span>
                )}
              </button>
              <button 
                onClick={() => saveInternship(selectedInternship.id)}
                className={`py-1.5 px-3 border rounded-xl text-xs font-semibold cursor-pointer ${
                  isSaved 
                    ? "bg-indigo-50 border-indigo-200 text-indigo-700" 
                    : "border-slate-200 hover:bg-slate-50 text-slate-600"
                }`}
              >
                {isSaved ? "Saved" : "Save"}
              </button>
            </div>
          </div>

          {/* Quick Metrics grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50/50 border border-slate-100 rounded-xl text-xs">
            <div className="space-y-0.5">
              <span className="text-slate-400 block">Stipend Amount</span>
              <span className="font-bold text-slate-800 flex items-center gap-0.5">
                <DollarSign className="w-3.5 h-3.5 text-slate-500" />
                {selectedInternship.stipend}
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="text-slate-400 block">Duration</span>
              <span className="font-bold text-slate-800 flex items-center gap-0.5">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                {selectedInternship.duration}
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="text-slate-400 block">Openings</span>
              <span className="font-bold text-slate-800 flex items-center gap-0.5">
                <Users className="w-3.5 h-3.5 text-slate-500" />
                {selectedInternship.openings} positions
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="text-slate-400 block">Apply Deadline</span>
              <span className="font-bold text-slate-800 flex items-center gap-0.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                {selectedInternship.deadline}
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">About the Role</h3>
            <p className="text-sm text-slate-600 leading-relaxed font-sans whitespace-pre-wrap">
              {selectedInternship.description}
            </p>
          </div>

          {/* Required Skills list */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Required Technical Skills</h3>
            <div className="flex flex-wrap gap-1.5">
              {selectedInternship.skillsRequired.map(skill => (
                <span key={skill} className="px-3 py-1 bg-slate-100 text-slate-700 font-semibold rounded-lg text-xs">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Apply Form Dialog Section */}
          <div className="border-t border-slate-100 pt-6">
            <h3 className="text-sm font-semibold text-slate-800 mb-3">Apply for this Internship</h3>
            {currentUser ? (
              hasApplied ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold">
                  {successMsg}
                </div>
              ) : (
                <form onSubmit={handleApply} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Cover Letter / Why should we hire you?
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      placeholder="Highlight relevant projects and why you're a great candidate..."
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 bg-slate-50/20"
                    ></textarea>
                  </div>

                  <div className="flex items-center justify-between p-3.5 border border-slate-100 rounded-xl bg-slate-50/30 text-xs">
                    <span className="text-slate-500">
                      Using saved profile resume: <span className="font-mono text-slate-700">{currentUser.name}_Resume.txt</span>
                    </span>
                    <button 
                      type="button" 
                      onClick={() => setView("profile")}
                      className="text-indigo-600 hover:underline font-bold"
                    >
                      Edit Resume
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={applyLoading}
                    className="py-2.5 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    {applyLoading ? "Submitting Application..." : "Submit My Application"}
                  </button>
                </form>
              )
            ) : (
              <div className="p-4 bg-slate-50 border rounded-xl text-center text-xs text-slate-500">
                You must be logged in as a student to apply. Please register or sign in.
              </div>
            )}
          </div>
        </div>

        {/* AI Skill Gap Panel Column */}
        <div className="space-y-6">
          <div className="bg-slate-50 border border-indigo-100 p-5 rounded-2xl shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              AI Skill Gap Analyzer
            </h3>

            {gapLoading ? (
              <div className="text-center py-6 text-xs text-slate-400 flex flex-col items-center gap-1.5">
                <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                Analyzing skill overlap...
              </div>
            ) : gapData ? (
              <div className="space-y-4">
                {/* Matching skills */}
                <div>
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1 mb-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                    Matching Skills ({gapData.matchingSkills?.length || 0})
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {gapData.matchingSkills?.map((s: string) => (
                      <span key={s} className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[10px] font-semibold">
                        {s}
                      </span>
                    )) || <span className="text-[10px] text-slate-400 italic">None yet. Add matching tags in Profile!</span>}
                  </div>
                </div>

                {/* Missing skills */}
                <div>
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1 mb-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    Recommended Additions ({gapData.missingSkills?.length || 0})
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {gapData.missingSkills?.map((s: string) => (
                      <span key={s} className="px-2 py-0.5 bg-amber-50 text-amber-700 rounded text-[10px] font-semibold">
                        {s}
                      </span>
                    )) || <span className="text-[10px] text-emerald-600 italic">You match all requested skills!</span>}
                  </div>
                </div>

                {/* Educational tutorials */}
                {gapData.recommendedCourses && gapData.recommendedCourses.length > 0 && (
                  <div className="border-t border-slate-200/60 pt-3">
                    <h4 className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1 mb-1.5">
                      <BookOpen className="w-4 h-4 text-indigo-600" />
                      Recommended Bootcamps
                    </h4>
                    <div className="space-y-2">
                      {gapData.recommendedCourses.map((c: any, idx: number) => (
                        <div key={idx} className="p-2 bg-white rounded-lg border border-slate-100 text-[10px]">
                          <p className="font-bold text-slate-800 leading-snug">{c.title}</p>
                          <span className="text-slate-400 text-[9px] mt-0.5 block">{c.platform}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-[10px] text-slate-400 italic">Configure profile parameters to compare alignment scores.</p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}

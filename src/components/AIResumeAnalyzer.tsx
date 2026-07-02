import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { FileSearch, Sparkles, CheckCircle, AlertCircle, FileText, Compass } from "lucide-react";

export default function AIResumeAnalyzer() {
  const { currentUser, aiAnalyzeResume } = useApp();

  const [resumeText, setResumeText] = useState(currentUser?.resumeText || "");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleAnalyze = async () => {
    if (!resumeText.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await aiAnalyzeResume(resumeText);
      setResult(data);
    } catch (err) {
      console.error("Analysis failure:", err);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-600";
    if (score >= 60) return "text-amber-600";
    return "text-rose-600";
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Intro header */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 sm:p-8 shadow-sm">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <FileSearch className="w-5 h-5 text-indigo-600" />
          AI Resume Analyzer & Feedback Engine
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Paste your text resume. The Gemini model will cross-analyze your layout structure, formatting metrics, and skill listings against industry benchmarks.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Editor Block */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-1">
              <FileText className="w-4 h-4 text-slate-400" />
              Resume Content
            </h3>
            <button
              onClick={() => {
                if (currentUser?.resumeText) setResumeText(currentUser.resumeText);
              }}
              className="text-[10px] text-indigo-600 hover:underline font-bold"
            >
              Load from My Profile
            </button>
          </div>

          <textarea
            required
            rows={10}
            placeholder="Paste your plain text resume here (education, experience, projects)..."
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-indigo-500 bg-slate-50/20 leading-relaxed"
          ></textarea>

          <button
            onClick={handleAnalyze}
            disabled={loading || !resumeText.trim()}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 text-indigo-200 animate-pulse" />
            {loading ? "AI is reviewing your document..." : "Begin Deep AI Analysis"}
          </button>
        </div>

        {/* Feedback results block */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-800 mb-4">Deep Learning Feedback</h3>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 text-xs text-slate-400 gap-2">
                <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                Analyzing linguistic patterns & skills...
              </div>
            ) : result ? (
              <div className="space-y-4 animate-fade-in text-xs">
                
                {/* Score gauge */}
                <div className="flex items-center gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <div className="relative w-16 h-16 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="32" cy="32" r="28" stroke="#f1f5f9" strokeWidth="4" fill="transparent" />
                      <circle 
                        cx="32" cy="32" r="28" 
                        stroke="#4f46e5" strokeWidth="4" fill="transparent"
                        strokeDasharray={175}
                        strokeDashoffset={175 - (175 * result.score) / 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-sm font-bold text-slate-800">{result.score}%</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">Overall ATS Score</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">Benchmarks for automated screening compatibility.</p>
                  </div>
                </div>

                {/* Overall Feedback */}
                <div>
                  <h4 className="font-bold text-slate-700">Summary Review</h4>
                  <p className="text-slate-500 leading-relaxed mt-1 text-[11px]">{result.feedback}</p>
                </div>

                {/* Missing Skills */}
                {result.missingSkills && result.missingSkills.length > 0 && (
                  <div>
                    <h4 className="font-bold text-slate-700 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4 text-amber-500" />
                      Missing Keyword Keywords
                    </h4>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {result.missingSkills.map((s: string) => (
                        <span key={s} className="px-2 py-0.5 bg-rose-50 text-rose-700 font-semibold rounded text-[10px]">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action steps */}
                {result.suggestions && result.suggestions.length > 0 && (
                  <div>
                    <h4 className="font-bold text-slate-700">Recommended Enhancements</h4>
                    <ul className="space-y-1.5 mt-1.5">
                      {result.suggestions.map((suggestion: string, idx: number) => (
                        <li key={idx} className="flex gap-2 text-slate-500 text-[11px] leading-relaxed">
                          <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{suggestion}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400 text-xs text-center">
                <Compass className="w-8 h-8 text-slate-300 mb-1.5" />
                Submit resume to print feedback dashboard metrics.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}

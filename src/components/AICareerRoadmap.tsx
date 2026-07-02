import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Sparkles, Calendar, CheckSquare, Award, BookOpen, ChevronRight, HelpCircle } from "lucide-react";

export default function AICareerRoadmap() {
  const { aiGenerateRoadmap } = useApp();

  const [selectedRole, setSelectedRole] = useState("Full Stack Developer");
  const [loading, setLoading] = useState(false);
  const [roadmap, setRoadmap] = useState<any>(null);

  const roles = [
    "Full Stack Developer",
    "Data Scientist",
    "UI/UX Designer",
    "AI Engineer",
    "Cybersecurity Analyst"
  ];

  const handleGenerate = async (role: string) => {
    setSelectedRole(role);
    setLoading(true);
    setRoadmap(null);
    try {
      const data = await aiGenerateRoadmap(role);
      setRoadmap(data);
    } catch (err) {
      console.error("Roadmap generation error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      
      {/* Introduction banner */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 sm:p-8 shadow-sm">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-600 animate-pulse" />
          AI Interactive Career Roadmap Generator
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Select your target professional tech role. The Gemini model will architect a step-by-step quarterly training syllabus, skill checklist, and action items.
        </p>
      </div>

      {/* Role Selection Tabs */}
      <div className="flex flex-wrap gap-2">
        {roles.map((role) => (
          <button
            key={role}
            onClick={() => handleGenerate(role)}
            className={`px-4 py-2 text-xs font-semibold rounded-full border cursor-pointer transition-all ${
              selectedRole === role && roadmap 
                ? "bg-indigo-600 border-indigo-600 text-white" 
                : "bg-white border-slate-200 hover:bg-slate-50 text-slate-600"
            }`}
          >
            {role}
          </button>
        ))}
      </div>

      {/* Roadmap visualization nodes */}
      <div className="bg-white border border-slate-100 p-6 sm:p-8 rounded-2xl shadow-sm">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-xs text-slate-400 gap-2.5">
            <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            Architecting learning phases and milestones...
          </div>
        ) : roadmap ? (
          <div className="space-y-8 animate-fade-in text-xs">
            
            {/* Roadmap Header Description */}
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-base font-bold text-slate-800">{roadmap.role} Learning Path</h3>
              <p className="text-slate-500 leading-relaxed mt-1 text-xs">{roadmap.description}</p>
            </div>

            {/* Path Nodes Timeline */}
            <div className="space-y-8 relative before:absolute before:top-4 before:bottom-4 before:left-3 before:w-0.5 before:bg-indigo-100">
              {roadmap.phases?.map((phase: any, idx: number) => (
                <div key={idx} className="relative pl-8 space-y-3">
                  {/* Node Circle */}
                  <div className="absolute top-0.5 left-0.5 w-5.5 h-5.5 rounded-full bg-indigo-600 border-4 border-white shadow flex items-center justify-center text-[8px] text-white font-bold font-mono">
                    {idx + 1}
                  </div>

                  {/* Header info */}
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-800">{phase.title}</h4>
                    <span className="inline-flex items-center gap-1 text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2.5 py-0.5 rounded-full border border-indigo-100">
                      <Calendar className="w-3 h-3 text-indigo-500" />
                      {phase.duration}
                    </span>
                  </div>

                  {/* Detail Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/50 border border-slate-100 p-4 rounded-xl">
                    
                    {/* Skills lists */}
                    <div className="space-y-2">
                      <span className="font-bold text-slate-700 block uppercase tracking-wider text-[9px] flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                        Skills to Acquire
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {phase.skillsToLearn?.map((skill: string) => (
                          <span key={skill} className="px-2 py-0.5 bg-white border border-slate-200 text-slate-600 font-medium rounded text-[10px]">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Milestones checklists */}
                    <div className="space-y-2">
                      <span className="font-bold text-slate-700 block uppercase tracking-wider text-[9px] flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-amber-500" />
                        Target Milestones
                      </span>
                      <div className="space-y-1">
                        {phase.milestones?.map((milestone: string, mIdx: number) => (
                          <p key={mIdx} className="text-slate-500 text-[10px] flex items-center gap-1.5 leading-relaxed">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                            {milestone}
                          </p>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* Action items checklist list */}
                  {phase.actionItems && phase.actionItems.length > 0 && (
                    <div className="pl-4 space-y-1.5">
                      <span className="font-bold text-slate-700 text-[10px] block">Weekly Action Items Checklist:</span>
                      {phase.actionItems.map((item: string, iIdx: number) => (
                        <label key={iIdx} className="flex items-start gap-2 text-slate-500 text-[11px] cursor-pointer hover:text-indigo-600 transition-colors">
                          <input type="checkbox" className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 mt-0.5 cursor-pointer" />
                          <span>{item}</span>
                        </label>
                      ))}
                    </div>
                  )}

                </div>
              ))}
            </div>

          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400 text-xs text-center gap-2">
            <HelpCircle className="w-10 h-10 text-slate-300 animate-bounce" />
            <p className="font-semibold">Generate structured career paths instantly.</p>
            <p className="text-slate-400 max-w-xs">Select any role from the pill tabs above to request deep AI learning pathways.</p>
            <button
              onClick={() => handleGenerate("Full Stack Developer")}
              className="mt-2 py-1.5 px-4 bg-indigo-600 text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
            >
              Start Roadmap: Full Stack Developer
            </button>
          </div>
        )}
      </div>

    </div>
  );
}

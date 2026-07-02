import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { FileText, Printer, Save, Sparkles, BookOpen, User, Briefcase, Plus, Trash2 } from "lucide-react";

export default function ResumeBuilder() {
  const { currentUser, updateStudentProfile } = useApp();

  // Basic States
  const [template, setTemplate] = useState<"modern" | "professional" | "student">("student");
  const [fullName, setFullName] = useState(currentUser?.name || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [phone, setPhone] = useState(currentUser?.phone || "");
  const [college, setCollege] = useState(currentUser?.collegeName || "");
  const [degree, setDegree] = useState(currentUser?.degree || "");
  const [summary, setSummary] = useState("Aspiring technologist seeking an interactive local internship to apply theoretical knowledge and modern software development practices.");
  
  // Custom Lists
  const [skills, setSkills] = useState<string[]>(currentUser?.skills || []);
  const [experience, setExperience] = useState<any[]>([
    { role: "Software Projects", description: "Built customized responsive layouts and stateful APIs." }
  ]);
  const [newExpRole, setNewExpRole] = useState("");
  const [newExpDesc, setNewExpDesc] = useState("");

  const handleAddExperience = (e: React.FormEvent) => {
    e.preventDefault();
    if (newExpRole.trim() && newExpDesc.trim()) {
      setExperience([...experience, { role: newExpRole.trim(), description: newExpDesc.trim() }]);
      setNewExpRole("");
      setNewExpDesc("");
    }
  };

  const handleRemoveExperience = (idx: number) => {
    setExperience(experience.filter((_, i) => i !== idx));
  };

  const handleExport = () => {
    window.print();
  };

  const handleSyncToProfile = async () => {
    // Generate styled plain text of this resume and sync it to profile
    const resumeText = `${fullName.toUpperCase()}
${email} | ${phone}

SUMMARY
${summary}

EDUCATION
${degree} - ${college}

CORE SKILLS
${skills.join(", ")}

EXPERIENCE
${experience.map((e, idx) => `${idx + 1}. ${e.role}\n${e.description}`).join("\n\n")}`;

    await updateStudentProfile({ resumeText });
    alert("Resume synced with profile resume text! recalc complete.");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in print:bg-white print:p-0">
      
      {/* Configuration Header controls (hidden on print!) */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
            <FileText className="w-5 h-5 text-indigo-600" />
            Interactive Resume Builder & Exporter
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Fill in attributes, choose a styled template, and print to download PDF.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Template pills */}
          <div className="flex border rounded-lg overflow-hidden text-xs bg-slate-50 p-1">
            <button
              onClick={() => setTemplate("student")}
              className={`px-3 py-1 font-semibold rounded-md cursor-pointer transition-all ${
                template === "student" ? "bg-white shadow text-indigo-600" : "text-slate-500"
              }`}
            >
              Student
            </button>
            <button
              onClick={() => setTemplate("modern")}
              className={`px-3 py-1 font-semibold rounded-md cursor-pointer transition-all ${
                template === "modern" ? "bg-white shadow text-indigo-600" : "text-slate-500"
              }`}
            >
              Modern
            </button>
            <button
              onClick={() => setTemplate("professional")}
              className={`px-3 py-1 font-semibold rounded-md cursor-pointer transition-all ${
                template === "professional" ? "bg-white shadow text-indigo-600" : "text-slate-500"
              }`}
            >
              Professional
            </button>
          </div>

          <button
            onClick={handleSyncToProfile}
            className="py-1.5 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg text-xs flex items-center gap-1 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-indigo-500" />
            Sync to Profile
          </button>

          <button
            onClick={handleExport}
            className="py-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs flex items-center gap-1 transition-all cursor-pointer shadow-xs"
          >
            <Printer className="w-4 h-4" />
            Export/Print PDF
          </button>
        </div>
      </div>

      {/* Main split: Input Config vs Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        
        {/* Form Inputs Config (Hidden on print!) */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-5 print:hidden">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <User className="w-4 h-4" />
            Resume Sections Editor
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-500 font-medium text-xs mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-500 font-medium text-xs mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-500 font-medium text-xs mb-1">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-500 font-medium text-xs mb-1">College/School</label>
              <input
                type="text"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-500 font-medium text-xs mb-1">Profile Summary Statement</label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500"
            ></textarea>
          </div>

          {/* Experience list creator */}
          <div className="border-t border-slate-100 pt-4 space-y-3">
            <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-slate-400" />
              Projects / Experiences
            </h4>

            {experience.map((exp, idx) => (
              <div key={idx} className="flex justify-between items-center p-2 border rounded-lg text-xs bg-slate-50">
                <div>
                  <p className="font-bold text-slate-800">{exp.role}</p>
                  <p className="text-slate-500 text-[10px] mt-0.5">{exp.description}</p>
                </div>
                <button
                  onClick={() => handleRemoveExperience(idx)}
                  className="p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            <form onSubmit={handleAddExperience} className="space-y-2 p-3 border border-slate-100 rounded-xl bg-slate-50/20">
              <div>
                <input
                  type="text"
                  placeholder="Project Title (e.g. Chat App Dev)"
                  required
                  value={newExpRole}
                  onChange={(e) => setNewExpRole(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Responsibilities & outcomes..."
                  required
                  value={newExpDesc}
                  onChange={(e) => setNewExpDesc(e.target.value)}
                  className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>

        </div>

        {/* Live Resume Sheet Preview */}
        <div className="bg-white border-2 border-slate-200 p-8 shadow-md rounded-2xl print:shadow-none print:border-none print:p-0 min-h-[600px] font-serif space-y-5 flex flex-col justify-between">
          <div className="space-y-6">
            
            {/* Header layout according to template */}
            {template === "modern" ? (
              <div className="flex justify-between items-center border-b-2 border-indigo-600 pb-4">
                <div>
                  <h1 className="text-xl font-bold tracking-wide text-indigo-600 uppercase font-sans">{fullName || "Alex Mercer"}</h1>
                  <span className="text-xs text-slate-400 font-mono">Entry Professional Portfolio</span>
                </div>
                <div className="text-right text-[10px] text-slate-500 font-mono">
                  <p>{email || "alex@email.com"}</p>
                  <p>{phone || "555-0199"}</p>
                </div>
              </div>
            ) : template === "professional" ? (
              <div className="text-center space-y-1 pb-4 border-b">
                <h1 className="text-2xl font-bold tracking-wider text-slate-800 uppercase">{fullName || "Alex Mercer"}</h1>
                <p className="text-xs text-slate-500 font-medium">
                  {email} | {phone} | Palo Alto, CA
                </p>
              </div>
            ) : (
              /* Student default template */
              <div className="space-y-2 border-l-4 border-indigo-600 pl-4 py-1">
                <h1 className="text-xl font-bold text-slate-800">{fullName || "Alex Mercer"}</h1>
                <p className="text-xs text-slate-500">
                  Email: {email} | Contact: {phone}
                </p>
              </div>
            )}

            {/* Profile Summary section */}
            <div className="space-y-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-700 font-sans border-b border-slate-100 pb-1">
                Professional Summary
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed font-sans">{summary}</p>
            </div>

            {/* Academic details */}
            <div className="space-y-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-700 font-sans border-b border-slate-100 pb-1">
                Education
              </h2>
              <div className="flex justify-between text-xs text-slate-700 font-sans">
                <div>
                  <p className="font-bold">{college || "State University"}</p>
                  <p className="text-slate-500 text-[11px]">{degree || "B.S. Computer Science"}</p>
                </div>
                <span className="text-slate-400 font-mono">Expected 2027</span>
              </div>
            </div>

            {/* Skills */}
            <div className="space-y-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-700 font-sans border-b border-slate-100 pb-1">
                Core Competencies
              </h2>
              <p className="text-xs text-slate-600 font-sans tracking-wide">
                {skills.length > 0 ? skills.join(" • ") : "HTML5, CSS3, ES6+ Javascript, React Hooks, Node, Express, SQL, Firestore"}
              </p>
            </div>

            {/* Projects / Experiences lists */}
            <div className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-700 font-sans border-b border-slate-100 pb-1">
                Key Projects & Experience
              </h2>
              <div className="space-y-3">
                {experience.map((exp, idx) => (
                  <div key={idx} className="space-y-0.5 text-xs font-sans">
                    <p className="font-bold text-slate-800">{exp.role}</p>
                    <p className="text-slate-600 leading-relaxed text-[11px]">{exp.description}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

          <div className="text-center text-[9px] text-slate-400 font-mono border-t pt-4">
            Generated via InternConnect Builder Portal
          </div>
        </div>

      </div>

    </div>
  );
}

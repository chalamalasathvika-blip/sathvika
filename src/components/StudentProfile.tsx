import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Save, Sparkles, User, GraduationCap, Link, Phone, MapPin, FileText, CheckCircle } from "lucide-react";

export default function StudentProfile() {
  const { currentUser, updateStudentProfile } = useApp();

  const [name, setName] = useState(currentUser?.name || "");
  const [phone, setPhone] = useState(currentUser?.phone || "");
  const [collegeName, setCollegeName] = useState(currentUser?.collegeName || "");
  const [degree, setDegree] = useState(currentUser?.degree || "");
  const [graduationYear, setGraduationYear] = useState(currentUser?.graduationYear || "");
  const [location, setLocation] = useState(currentUser?.location || "");
  const [linkedinUrl, setLinkedinUrl] = useState(currentUser?.linkedinUrl || "");
  const [githubUrl, setGithubUrl] = useState(currentUser?.githubUrl || "");
  const [portfolioUrl, setPortfolioUrl] = useState(currentUser?.portfolioUrl || "");
  const [resumeText, setResumeText] = useState(currentUser?.resumeText || "");
  
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState<string[]>(currentUser?.skills || []);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill));
  };

  const handlePrefillResume = () => {
    const mockResume = `ALEX MERCER
alex.mercer@email.com | 555-0199 | San Francisco, CA

EDUCATION
B.S. Computer Science, State University - Expected Graduation: 2027

CORE SKILLS
- Programming: JavaScript, Python, C++, HTML, CSS
- Libraries/Frameworks: React, Node.js, Express, Tailwind CSS
- Databases: Firestore, PostgreSQL, SQL

PROJECTS
1. Personal Task Manager API
- Constructed a full-stack RESTful API using Node.js, Express, and Firestore.
- Configured secure cookie auth session tokens using JWT.
2. Responsive Portfolio Website
- Designed and built a mobile-first responsive portfolio using React and Tailwind.`;
    setResumeText(mockResume);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(false);
    await updateStudentProfile({
      name,
      phone,
      collegeName,
      degree,
      graduationYear,
      location,
      linkedinUrl,
      githubUrl,
      portfolioUrl,
      resumeText,
      skills
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto bg-white border border-slate-100 rounded-2xl p-6 sm:p-8 shadow-sm space-y-8">
      
      {/* Header */}
      <div className="border-b border-slate-100 pb-5">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <User className="w-5 h-5 text-indigo-600" />
          Edit My Student Profile
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Provide your academic details, skills, and links to enable high-quality AI recommendations and matching percentages.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        
        {saveSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold flex items-center gap-2 animate-bounce">
            <CheckCircle className="w-4 h-4" />
            Profile saved successfully! Points and level recalculated.
          </div>
        )}

        {/* 1. Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="+1 (555) 019-9231"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Location</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="e.g. San Francisco, CA"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* 2. Academic Info */}
        <div className="bg-slate-50/50 p-4 rounded-xl space-y-4">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-indigo-500" />
            Education Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">College/University Name</label>
              <input
                type="text"
                placeholder="e.g. State University"
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                className="w-full bg-white px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Degree & Major</label>
              <input
                type="text"
                placeholder="e.g. B.S. Computer Science"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                className="w-full bg-white px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Graduation Year</label>
              <input
                type="text"
                placeholder="e.g. 2027"
                value={graduationYear}
                onChange={(e) => setGraduationYear(e.target.value)}
                className="w-full bg-white px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* 3. Skills Tag Manager */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Technical Skills Profile</label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add skill (e.g. Python, Figma, React)"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-lg transition-colors cursor-pointer"
            >
              Add Skill Tag
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 mt-3">
            {skills.map((skill) => (
              <span 
                key={skill} 
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-semibold border border-indigo-100"
              >
                {skill}
                <button 
                  type="button" 
                  onClick={() => handleRemoveSkill(skill)}
                  className="hover:text-rose-600 font-bold ml-1 text-[10px]"
                >
                  ×
                </button>
              </span>
            ))}
            {skills.length === 0 && (
              <span className="text-xs text-slate-400 italic">No skills added yet.</span>
            )}
          </div>
        </div>

        {/* 4. Professional Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">LinkedIn URL</label>
            <div className="relative">
              <Link className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="url"
                placeholder="https://linkedin.com/in/..."
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">GitHub URL</label>
            <div className="relative">
              <Link className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="url"
                placeholder="https://github.com/..."
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Portfolio Website URL</label>
            <div className="relative">
              <Link className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="url"
                placeholder="https://myportfolio.com"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* 5. Resume Text / Upload simulation */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-xs font-semibold text-slate-600 flex items-center gap-1">
              <FileText className="w-4 h-4 text-slate-500" />
              Resume Text Content (for AI analysis)
            </label>
            <button
              type="button"
              onClick={handlePrefillResume}
              className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold bg-indigo-50/50 hover:bg-indigo-100 px-2.5 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-indigo-500" />
              Prefill Demo Resume Text
            </button>
          </div>
          <textarea
            placeholder="Paste your standard text resume layout or press the prefill button above..."
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            rows={7}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono text-xs focus:outline-none focus:border-indigo-500 leading-relaxed bg-slate-50/20"
          ></textarea>
        </div>

        {/* Submit button */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <Save className="w-4 h-4" />
            Save Profile Changes
          </button>
        </div>

      </form>
    </div>
  );
}

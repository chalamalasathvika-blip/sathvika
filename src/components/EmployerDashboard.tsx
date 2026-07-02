import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Building2, Plus, Users, Send, CheckCircle, FileText, Calendar, DollarSign, MessageSquare } from "lucide-react";

export default function EmployerDashboard() {
  const { 
    currentUser, 
    companies, 
    internships, 
    applications, 
    createCompanyProfile, 
    postNewInternship, 
    updateApplicationStatus 
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<"listings" | "applicants" | "settings">("listings");

  // Company states
  const [compName, setCompName] = useState("");
  const [compDesc, setCompDesc] = useState("");
  const [compLoc, setCompLoc] = useState("");
  const [compLogo, setCompLogo] = useState("");

  // Posting states
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [skillsStr, setSkillsStr] = useState("");
  const [stipend, setStipend] = useState("");
  const [duration, setDuration] = useState("");
  const [location, setLocation] = useState("");
  const [deadline, setDeadline] = useState("");
  const [type, setType] = useState<"remote" | "hybrid" | "on-site">("remote");
  const [category, setCategory] = useState("Software Development");
  const [openings, setOpenings] = useState(1);
  
  const [showPostForm, setShowPostForm] = useState(false);

  // Find managing company
  const managedCompany = companies.find(c => c.employerId === currentUser?.id);
  const myListings = internships.filter(i => i.companyId === managedCompany?.id);
  const myListingsIds = myListings.map(i => i.id);
  const managedApplicants = applications.filter(app => myListingsIds.includes(app.internshipId));

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    await createCompanyProfile(compName, compDesc, compLoc, compLogo);
  };

  const handlePostInternship = async (e: React.FormEvent) => {
    e.preventDefault();
    const skillsRequired = skillsStr.split(",").map(s => s.trim()).filter(Boolean);
    
    await postNewInternship({
      title,
      description: desc,
      skillsRequired,
      stipend,
      duration,
      location,
      deadline,
      type,
      category,
      openings
    });

    // Reset fields
    setTitle("");
    setDesc("");
    setSkillsStr("");
    setStipend("");
    setDuration("");
    setLocation("");
    setDeadline("");
    setShowPostForm(false);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Register Company Profile if not managed */}
      {!managedCompany ? (
        <div className="max-w-xl mx-auto bg-white border rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
          <div className="text-center space-y-2">
            <Building2 className="w-10 h-10 text-indigo-600 mx-auto" />
            <h2 className="text-base font-bold text-slate-800">Setup Your Employer Company Profile</h2>
            <p className="text-xs text-slate-500">You must register your company details before publishing internship listings.</p>
          </div>

          <form onSubmit={handleCreateCompany} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-600 font-medium mb-1">Company Name</label>
              <input
                type="text"
                required
                value={compName}
                onChange={(e) => setCompName(e.target.value)}
                placeholder="e.g. Innovate Corp"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-600 font-medium mb-1">Description / Core Products</label>
              <textarea
                required
                rows={3}
                value={compDesc}
                onChange={(e) => setCompDesc(e.target.value)}
                placeholder="Brief summary of company offerings..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none"
              ></textarea>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 font-medium mb-1">Location</label>
                <input
                  type="text"
                  required
                  value={compLoc}
                  onChange={(e) => setCompLoc(e.target.value)}
                  placeholder="e.g. San Francisco, CA"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-600 font-medium mb-1">Logo URL (Optional)</label>
                <input
                  type="url"
                  value={compLogo}
                  onChange={(e) => setCompLogo(e.target.value)}
                  placeholder="https://company.com/logo.png"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg cursor-pointer"
            >
              Create Company Profile
            </button>
          </form>
        </div>
      ) : (
        /* Managing Company Panel Dashboard */
        <div className="space-y-6">
          
          {/* Dashboard Header */}
          <div className="bg-white border rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex gap-4 items-center">
              <img 
                src={managedCompany.logo} 
                alt={managedCompany.name} 
                className="w-14 h-14 object-contain border p-1 rounded-xl bg-white"
                referrerPolicy="no-referrer"
              />
              <div>
                <h2 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
                  {managedCompany.name}
                  <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                    managedCompany.verified 
                      ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                      : "bg-amber-50 text-amber-700 border-amber-100"
                  }`}>
                    {managedCompany.verified ? "Verified Brand" : "Pending Verification"}
                  </span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{managedCompany.location}</p>
              </div>
            </div>

            {/* Sub-tab selections */}
            <div className="flex border rounded-lg p-1 bg-slate-50 text-xs font-semibold">
              <button
                onClick={() => setActiveSubTab("listings")}
                className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                  activeSubTab === "listings" ? "bg-white text-indigo-700 shadow" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                My Listings ({myListings.length})
              </button>
              <button
                onClick={() => setActiveSubTab("applicants")}
                className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                  activeSubTab === "applicants" ? "bg-white text-indigo-700 shadow" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Candidates ({managedApplicants.length})
              </button>
            </div>
          </div>

          {/* ACTIVE WORKSPACE CONTENTS */}
          {activeSubTab === "listings" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-500 uppercase">My Job Listings</span>
                <button
                  onClick={() => setShowPostForm(!showPostForm)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer shadow-xs transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Post New Internship
                </button>
              </div>

              {/* POST INTERNSHIP FORM MODAL / PANEL */}
              {showPostForm && (
                <div className="bg-white border rounded-2xl p-6 shadow-sm space-y-4 text-xs animate-fade-in">
                  <h3 className="text-sm font-bold text-slate-800">Add New Internship Listing</h3>
                  
                  <form onSubmit={handlePostInternship} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-600 font-medium mb-1">Job Title</label>
                        <input
                          type="text"
                          required
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="e.g. Junior React Developer"
                          className="w-full px-3 py-2 border rounded-lg text-xs focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 font-medium mb-1">Required Skills (Comma separated)</label>
                        <input
                          type="text"
                          required
                          value={skillsStr}
                          onChange={(e) => setSkillsStr(e.target.value)}
                          placeholder="e.g. React, JavaScript, CSS"
                          className="w-full px-3 py-2 border rounded-lg text-xs focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-slate-600 font-medium mb-1">Stipend Amount</label>
                        <input
                          type="text"
                          required
                          value={stipend}
                          onChange={(e) => setStipend(e.target.value)}
                          placeholder="e.g. $1,200 / month"
                          className="w-full px-3 py-2 border rounded-lg text-xs focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 font-medium mb-1">Duration</label>
                        <input
                          type="text"
                          required
                          value={duration}
                          onChange={(e) => setDuration(e.target.value)}
                          placeholder="e.g. 3 Months"
                          className="w-full px-3 py-2 border rounded-lg text-xs focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 font-medium mb-1">Openings</label>
                        <input
                          type="number"
                          required
                          value={openings}
                          onChange={(e) => setOpenings(parseInt(e.target.value))}
                          className="w-full px-3 py-2 border rounded-lg text-xs focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 font-medium mb-1">Apply Deadline</label>
                        <input
                          type="date"
                          required
                          value={deadline}
                          onChange={(e) => setDeadline(e.target.value)}
                          className="w-full px-3 py-2 border rounded-lg text-xs focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-slate-600 font-medium mb-1">Location Details</label>
                        <input
                          type="text"
                          required
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder="e.g. Menlo Park, CA"
                          className="w-full px-3 py-2 border rounded-lg text-xs focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 font-medium mb-1">Domain Category</label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full p-2 border rounded-lg text-xs bg-white"
                        >
                          <option value="Software Development">Software Development</option>
                          <option value="Data Science">Data Science</option>
                          <option value="UI/UX Design">UI/UX Design</option>
                          <option value="Cybersecurity">Cybersecurity</option>
                          <option value="Marketing">Marketing</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-slate-600 font-medium mb-1">Work Type</label>
                        <select
                          value={type}
                          onChange={(e) => setType(e.target.value as any)}
                          className="w-full p-2 border rounded-lg text-xs bg-white"
                        >
                          <option value="remote">Remote</option>
                          <option value="hybrid">Hybrid</option>
                          <option value="on-site">On-Site</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-600 font-medium mb-1">Description & Requirements</label>
                      <textarea
                        required
                        rows={5}
                        value={desc}
                        onChange={(e) => setDesc(e.target.value)}
                        placeholder="Detail job tasks, candidate expectations..."
                        className="w-full px-3 py-2 border rounded-lg text-xs focus:outline-none"
                      ></textarea>
                    </div>

                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setShowPostForm(false)}
                        className="px-4 py-2 border rounded-lg hover:bg-slate-50 font-bold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg cursor-pointer"
                      >
                        Submit Post
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* LISTINGS DISPLAY GRID */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myListings.length === 0 ? (
                  <div className="col-span-2 text-center py-12 border bg-white rounded-2xl p-6 text-slate-400 text-xs">
                    You haven't posted any opportunities yet. Click 'Post New Internship' to launch!
                  </div>
                ) : (
                  myListings.map((listing) => (
                    <div key={listing.id} className="bg-white border p-5 rounded-xl shadow-xs space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-bold text-slate-800">{listing.title}</h4>
                          <span className="text-[10px] text-slate-400 block mt-0.5">{listing.category} ({listing.type})</span>
                        </div>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                          listing.approved 
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                            : "bg-amber-50 text-amber-700 border-amber-100"
                        }`}>
                          {listing.approved ? "Active Live" : "Awaiting Approval"}
                        </span>
                      </div>

                      <div className="flex gap-4 text-[10px] text-slate-500">
                        <span>Openings: <b>{listing.openings}</b></span>
                        <span>Stipend: <b>{listing.stipend}</b></span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeSubTab === "applicants" && (
            <div className="space-y-4">
              <span className="text-xs font-semibold text-slate-500 uppercase">Incoming Candidate Pipelines</span>

              <div className="space-y-4">
                {managedApplicants.length === 0 ? (
                  <div className="text-center py-12 bg-white border rounded-2xl text-xs text-slate-400">
                    No student applications have been received for your listings yet.
                  </div>
                ) : (
                  managedApplicants.map((app) => (
                    <div key={app.id} className="bg-white border p-5 rounded-xl shadow-xs space-y-4 text-xs">
                      
                      {/* Header */}
                      <div className="flex justify-between items-start flex-wrap gap-2">
                        <div>
                          <h4 className="font-bold text-slate-800">{app.studentName}</h4>
                          <p className="text-[10px] text-slate-500">Applied for: <b>{app.internshipTitle}</b> • {app.appliedDate}</p>
                        </div>
                        
                        {/* Status updating action row */}
                        <div className="flex gap-1.5 items-center flex-wrap">
                          <span className="text-[10px] text-slate-400 font-semibold uppercase">Stage:</span>
                          <select
                            value={app.status}
                            onChange={(e) => updateApplicationStatus(app.id, e.target.value as any)}
                            className="p-1 border rounded text-[10px] bg-slate-50 hover:bg-white cursor-pointer font-bold text-slate-700"
                          >
                            <option value="Applied">Applied</option>
                            <option value="Viewed">Viewed</option>
                            <option value="Shortlisted">Shortlisted</option>
                            <option value="Interview Scheduled">Interview Scheduled</option>
                            <option value="Selected">Selected</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </div>
                      </div>

                      {/* Cover letter & resume view triggers */}
                      <div className="p-3 bg-slate-50 rounded-lg space-y-2">
                        <p className="font-semibold text-slate-700 text-[10px]">Student Cover Letter Statement:</p>
                        <p className="text-slate-600 leading-relaxed text-[10px] whitespace-pre-wrap">{app.coverLetter || "None specified"}</p>
                      </div>

                      {app.resumeText && (
                        <details className="text-[10px] border border-slate-100 rounded-lg p-2.5 bg-slate-50/20">
                          <summary className="font-bold text-indigo-600 cursor-pointer hover:underline flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5" />
                            Expand Candidate Resume Text
                          </summary>
                          <pre className="font-mono text-[9px] bg-white border p-3 rounded mt-2 max-h-48 overflow-y-auto leading-relaxed">{app.resumeText}</pre>
                        </details>
                      )}

                    </div>
                  ))
                )}
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}

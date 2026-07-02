import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Search, MapPin, Filter, Briefcase, Sparkles, Star, ChevronRight } from "lucide-react";

export default function InternshipSearch() {
  const { internships, setView, setSelectedInternship, currentUser } = useApp();

  // Search parameters
  const [keyword, setKeyword] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  
  // Filter parameters
  const [selectedType, setSelectedType] = useState<string>(""); // remote | hybrid | on-site
  const [isPaid, setIsPaid] = useState<string>(""); // paid | unpaid
  const [duration, setDuration] = useState<string>(""); // 3 Months, 6 Months, etc
  const [category, setCategory] = useState<string>(""); // Software Development, UI/UX Design, etc
  
  const [showFilters, setShowFilters] = useState(false);

  // Derive unique lists for categories and durations
  const categories = Array.from(new Set(internships.map(i => i.category)));
  const durations = Array.from(new Set(internships.map(i => i.duration)));

  // Calculate Match Percentage Helper
  const getMatchPercentage = (skillsRequired: string[]) => {
    if (!currentUser || !currentUser.skills) return 50;
    const studentSkills = currentUser.skills;
    const overlap = skillsRequired.filter(skill => 
      studentSkills.some(s => s.toLowerCase().includes(skill.toLowerCase()))
    );
    return skillsRequired.length > 0 
      ? Math.round((overlap.length / skillsRequired.length) * 100)
      : 50;
  };

  // Filter listings
  const filteredListings = internships
    .filter(i => i.approved) // Only show approved listings
    .filter(intern => {
      const matchKeyword = !keyword || 
        intern.title.toLowerCase().includes(keyword.toLowerCase()) ||
        intern.companyName.toLowerCase().includes(keyword.toLowerCase()) ||
        intern.skillsRequired.some(s => s.toLowerCase().includes(keyword.toLowerCase()));

      const matchLocation = !locationQuery || 
        intern.location.toLowerCase().includes(locationQuery.toLowerCase());

      const matchType = !selectedType || intern.type === selectedType;

      const isUnpaidIntern = intern.stipend.toLowerCase().includes("unpaid") || intern.stipend.toLowerCase().includes("$0");
      const matchPaid = !isPaid || 
        (isPaid === "paid" && !isUnpaidIntern) || 
        (isPaid === "unpaid" && isUnpaidIntern);

      const matchDuration = !duration || intern.duration === duration;

      const matchCategory = !category || intern.category === category;

      return matchKeyword && matchLocation && matchType && matchPaid && matchDuration && matchCategory;
    });

  return (
    <div className="space-y-6">
      
      {/* Search Bar section */}
      <div className="bg-white border border-slate-100 p-4 sm:p-5 rounded-2xl shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by title, company name, or skills required..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="md:w-64 relative">
            <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Location..."
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-2 border rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              showFilters 
                ? "bg-indigo-50 border-indigo-200 text-indigo-700" 
                : "border-slate-200 hover:bg-slate-50 text-slate-600"
            }`}
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>

        {/* Detailed Filters Panel */}
        {showFilters && (
          <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-xl grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in text-xs">
            <div>
              <label className="block text-slate-500 font-medium mb-1.5">Internship Type</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded-lg bg-white"
              >
                <option value="">All Types</option>
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="on-site">On-Site</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-500 font-medium mb-1.5">Compensation</label>
              <select
                value={isPaid}
                onChange={(e) => setIsPaid(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded-lg bg-white"
              >
                <option value="">All listings</option>
                <option value="paid">Paid</option>
                <option value="unpaid">Unpaid</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-500 font-medium mb-1.5">Duration</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded-lg bg-white"
              >
                <option value="">Any duration</option>
                {durations.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-500 font-medium mb-1.5">Domain / Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded-lg bg-white"
              >
                <option value="">All Categories</option>
                {categories.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Results Section */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Displaying {filteredListings.length} Active Listings
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredListings.length === 0 ? (
            <div className="col-span-2 text-center py-12 bg-white border border-slate-100 rounded-2xl flex flex-col items-center justify-center p-6 space-y-2">
              <Briefcase className="w-10 h-10 text-slate-300" />
              <p className="text-sm font-semibold text-slate-600">No internships match your filter criteria.</p>
              <p className="text-xs text-slate-400">Try loosening your search terms or expanding locations.</p>
            </div>
          ) : (
            filteredListings.map((intern) => {
              const matchPercent = getMatchPercentage(intern.skillsRequired);
              return (
                <div 
                  key={intern.id}
                  onClick={() => { setSelectedInternship(intern); setView("internship-details"); }}
                  className="bg-white border border-slate-100 hover:border-indigo-100 hover:shadow-md p-5 rounded-2xl transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <img 
                          src={intern.companyLogo} 
                          alt={intern.companyName}
                          className="w-12 h-12 rounded-xl object-contain border bg-white p-1"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <h3 className="text-sm font-bold text-slate-800 line-clamp-1">{intern.title}</h3>
                          <p className="text-xs text-slate-500">{intern.companyName}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="inline-flex items-center gap-1 text-[10px] bg-amber-50 text-amber-700 font-bold border border-amber-200 rounded-full px-2 py-0.5">
                          <Star className="w-3 h-3 fill-amber-400 text-transparent" />
                          {intern.rating}
                        </span>
                      </div>
                    </div>

                    {/* Metadata tags */}
                    <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-full uppercase">{intern.type}</span>
                      <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-full">{intern.stipend}</span>
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full">{intern.duration}</span>
                    </div>

                    {/* Skills required */}
                    <div className="flex flex-wrap gap-1">
                      {intern.skillsRequired.slice(0, 4).map(skill => (
                        <span key={skill} className="px-1.5 py-0.5 bg-slate-50 text-slate-600 text-[9px] rounded-md border border-slate-100">
                          {skill}
                        </span>
                      ))}
                      {intern.skillsRequired.length > 4 && (
                        <span className="text-[9px] text-slate-400 self-center">+{intern.skillsRequired.length - 4} more</span>
                      )}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="border-t border-slate-50 pt-3 mt-4 flex justify-between items-center">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                      <span className="text-[10px] text-indigo-700 font-bold bg-indigo-50 px-2 py-0.5 rounded-full">
                        {matchPercent}% Skill Fit
                      </span>
                    </div>

                    <span className="text-[10px] text-indigo-600 font-bold hover:underline flex items-center gap-0.5">
                      View Details
                      <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>

                </div>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
}

import React from "react";
import { useApp } from "../context/AppContext";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from "recharts";
import { Shield, Check, Trash2, ShieldCheck, Users, Briefcase, FileText, BarChart3, Star } from "lucide-react";

export default function AdminDashboard() {
  const { 
    companies, 
    internships, 
    applications, 
    verifyCompany, 
    approveInternship, 
    removeInternship,
    triggerManualSeed
  } = useApp();

  // 1. Filter out unverified items
  const unverifiedCompanies = companies.filter(c => !c.verified);
  const pendingInternships = internships.filter(i => !i.approved);

  // 2. Prepare visual analytics datasets
  const categoriesData = internships.reduce((acc: any[], current) => {
    const existing = acc.find(item => item.name === current.category);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: current.category, value: 1 });
    }
    return acc;
  }, []);

  const pipelineStagesData = applications.reduce((acc: any[], current) => {
    const existing = acc.find(item => item.name === current.status);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: current.status, value: 1 });
    }
    return acc;
  }, []);

  const COLORS = ["#4f46e5", "#10b981", "#f59e0b", "#3b82f6", "#ef4444", "#8b5cf6"];

  return (
    <div className="space-y-6">
      
      {/* Admin header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md flex justify-between items-center">
        <div>
          <h2 className="text-base font-bold flex items-center gap-1.5 text-indigo-200">
            <Shield className="w-5 h-5" />
            System Administration Controls
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Approve corporate postings, audit platform accounts, and evaluate usage metrics.</p>
        </div>
        <button
          onClick={triggerManualSeed}
          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-all"
        >
          Reset/Seed Database
        </button>
      </div>

      {/* Analytics Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        <div className="bg-white p-5 border rounded-2xl shadow-xs flex items-center gap-4">
          <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Total Registered Brands</span>
            <p className="text-xl font-bold text-slate-800 mt-0.5">{companies.length}</p>
          </div>
        </div>

        <div className="bg-white p-5 border rounded-2xl shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Published Internships</span>
            <p className="text-xl font-bold text-slate-800 mt-0.5">{internships.length}</p>
          </div>
        </div>

        <div className="bg-white p-5 border rounded-2xl shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Applications Filed</span>
            <p className="text-xl font-bold text-slate-800 mt-0.5">{applications.length}</p>
          </div>
        </div>

      </div>

      {/* Row Split: Pending Approvals list */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Verification lists */}
        <div className="bg-white border p-6 rounded-2xl shadow-sm space-y-6 text-xs">
          
          {/* Company approvals */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-slate-400" />
              Pending Company Verification ({unverifiedCompanies.length})
            </h3>

            {unverifiedCompanies.length === 0 ? (
              <p className="p-3 bg-slate-50 rounded-xl text-slate-400 italic">No companies require verification.</p>
            ) : (
              unverifiedCompanies.map((c) => (
                <div key={c.id} className="p-3 border rounded-xl flex justify-between items-center bg-slate-50/40">
                  <div className="flex items-center gap-2.5">
                    <img src={c.logo} alt={c.name} className="w-8 h-8 rounded border object-contain" referrerPolicy="no-referrer" />
                    <div>
                      <h4 className="font-bold text-slate-800">{c.name}</h4>
                      <p className="text-[10px] text-slate-500">{c.location}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => verifyCompany(c.id)}
                    className="p-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg cursor-pointer"
                    title="Verify Brand"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Internship approvals */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-slate-400" />
              Pending Internship Approvals ({pendingInternships.length})
            </h3>

            {pendingInternships.length === 0 ? (
              <p className="p-3 bg-slate-50 rounded-xl text-slate-400 italic">No internships require moderation.</p>
            ) : (
              pendingInternships.map((i) => (
                <div key={i.id} className="p-3 border rounded-xl flex justify-between items-center bg-slate-50/40">
                  <div>
                    <h4 className="font-bold text-slate-800">{i.title}</h4>
                    <p className="text-[10px] text-slate-500">Brand: <b>{i.companyName}</b> • stipend: {i.stipend}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => approveInternship(i.id)}
                      className="p-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg cursor-pointer"
                      title="Approve Post"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => removeInternship(i.id)}
                      className="p-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg cursor-pointer"
                      title="Deny / Remove Post"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>

        {/* Recharts Analytics Charts */}
        <div className="bg-white border p-6 rounded-2xl shadow-sm text-xs space-y-6">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-slate-400" />
            Platform Metrics Visualization
          </h3>

          {/* Chart 1: Categories Bar Chart */}
          <div className="space-y-2">
            <p className="font-semibold text-slate-700">Internship Domain Distribution</p>
            <div className="h-44 w-full">
              {categoriesData.length === 0 ? (
                <div className="text-center py-12 text-slate-400">Awaiting database entries...</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoriesData}>
                    <XAxis dataKey="name" stroke="#888888" fontSize={9} />
                    <YAxis stroke="#888888" fontSize={9} />
                    <Tooltip contentStyle={{ fontSize: 10 }} />
                    <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Chart 2: Pipeline Stages Pie Chart */}
          <div className="space-y-2 border-t pt-4">
            <p className="font-semibold text-slate-700">Application Pipeline Funnel</p>
            <div className="h-44 w-full flex items-center justify-center">
              {pipelineStagesData.length === 0 ? (
                <div className="text-center py-12 text-slate-400">Awaiting database entries...</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pipelineStagesData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pipelineStagesData.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ fontSize: 10 }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

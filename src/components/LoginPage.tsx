import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { UserRole } from "../types";
import { Briefcase, GraduationCap, Lock, Mail, Shield, User, Globe } from "lucide-react";

export default function LoginPage() {
  const { loginWithEmail, registerWithEmail, loginWithGoogle } = useApp();
  
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<UserRole>("student");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegistering) {
        if (!name.trim()) throw new Error("Full Name is required");
        await registerWithEmail(email, password, name, role);
      } else {
        await loginWithEmail(email, password);
      }
    } catch (err: any) {
      setError(err.message || "An authentication error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setLoading(true);
    try {
      await loginWithGoogle(role);
    } catch (err: any) {
      setError(err.message || "Google Sign-In failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        {/* Banner */}
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 p-8 text-center text-white relative">
          <div className="absolute top-4 right-4 text-xs opacity-40 font-mono">v1.0.0</div>
          <div className="inline-flex items-center justify-center w-14 h-14 bg-white/10 rounded-xl mb-4">
            <GraduationCap className="w-8 h-8 text-indigo-200" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">InternConnect</h1>
          <p className="text-indigo-100/80 text-sm mt-1">Discover, Apply & Master Local Internships</p>
        </div>

        <div className="p-8">
          {/* Role selector */}
          <div className="mb-6">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Select Your Profile Role
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setRole("student")}
                className={`py-2 px-3 flex flex-col items-center justify-center border rounded-lg transition-all text-xs font-medium cursor-pointer ${
                  role === "student"
                    ? "border-indigo-600 bg-indigo-50/50 text-indigo-700"
                    : "border-slate-200 hover:bg-slate-50 text-slate-600"
                }`}
              >
                <GraduationCap className="w-4 h-4 mb-1" />
                Student
              </button>
              <button
                type="button"
                onClick={() => setRole("employer")}
                className={`py-2 px-3 flex flex-col items-center justify-center border rounded-lg transition-all text-xs font-medium cursor-pointer ${
                  role === "employer"
                    ? "border-indigo-600 bg-indigo-50/50 text-indigo-700"
                    : "border-slate-200 hover:bg-slate-50 text-slate-600"
                }`}
              >
                <Briefcase className="w-4 h-4 mb-1" />
                Employer
              </button>
              <button
                type="button"
                onClick={() => setRole("admin")}
                className={`py-2 px-3 flex flex-col items-center justify-center border rounded-lg transition-all text-xs font-medium cursor-pointer ${
                  role === "admin"
                    ? "border-indigo-600 bg-indigo-50/50 text-indigo-700"
                    : "border-slate-200 hover:bg-slate-50 text-slate-600"
                }`}
              >
                <Shield className="w-4 h-4 mb-1" />
                Admin
              </button>
            </div>
          </div>

          {/* Quick Demo Login Option */}
          <div className="mb-6 p-4 bg-indigo-50/40 rounded-xl border border-indigo-100/50">
            <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block mb-1">
              ⚡ Sandbox Demo Entry
            </span>
            <p className="text-[11px] text-slate-500 mb-3 leading-relaxed">
              Skip setup and instantly access pre-seeded dashboards to explore all features:
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={async () => {
                  setError("");
                  setLoading(true);
                  try {
                    await loginWithEmail("student@internconnect.com", "student123");
                  } catch (err: any) {
                    setError(err.message);
                  } finally {
                    setLoading(false);
                  }
                }}
                className="py-2 px-2 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-indigo-700 rounded-lg text-[11px] font-semibold transition-all shadow-xs flex flex-col items-center gap-1 cursor-pointer"
              >
                <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                Student
              </button>
              <button
                type="button"
                onClick={async () => {
                  setError("");
                  setLoading(true);
                  try {
                    await loginWithEmail("employer@internconnect.com", "employer123");
                  } catch (err: any) {
                    setError(err.message);
                  } finally {
                    setLoading(false);
                  }
                }}
                className="py-2 px-2 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-indigo-700 rounded-lg text-[11px] font-semibold transition-all shadow-xs flex flex-col items-center gap-1 cursor-pointer"
              >
                <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
                Employer
              </button>
              <button
                type="button"
                onClick={async () => {
                  setError("");
                  setLoading(true);
                  try {
                    await loginWithEmail("admin@internconnect.com", "admin123");
                  } catch (err: any) {
                    setError(err.message);
                  } finally {
                    setLoading(false);
                  }
                }}
                className="py-2 px-2 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-indigo-700 rounded-lg text-[11px] font-semibold transition-all shadow-xs flex flex-col items-center gap-1 cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5 text-indigo-600" />
                Admin
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs font-medium">
                {error}
              </div>
            )}

            {isRegistering && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-sm"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@college.edu"
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer mt-2"
            >
              {loading ? "Authenticating..." : isRegistering ? "Register Profile" : "Sign In"}
            </button>
          </form>

          {/* Social Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-100"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-slate-400 font-medium">Or continue with</span>
            </div>
          </div>

          {/* Google Sign In */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 border border-slate-200 rounded-lg text-sm text-slate-700 font-medium hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.47 14.98 1 12 1 7.35 1 3.37 3.68 1.34 7.57l3.82 2.96C6.1 7.42 8.84 5.04 12 5.04z"
              />
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.43c-.28 1.44-1.09 2.67-2.3 3.49l3.58 2.78c2.1-1.94 3.3-4.79 3.3-8.42z"
              />
              <path
                fill="#FBBC05"
                d="M5.16 14.88c-.24-.72-.38-1.49-.38-2.28 0-.79.14-1.56.38-2.28L1.34 7.36C.49 9.09 0 11 0 13s.49 3.91 1.34 5.64l3.82-2.76z"
              />
              <path
                fill="#34A853"
                d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.58-2.78c-1 .67-2.28 1.07-3.58 1.07-3.16 0-5.9-2.38-6.84-5.49L1.34 16c2.03 3.89 6.01 6.57 10.66 6.57z"
              />
            </svg>
            Google Identity Account
          </button>

          {/* Toggle */}
          <p className="text-center text-xs text-slate-500 mt-6">
            {isRegistering ? "Already have an account?" : "New to InternConnect?"}{" "}
            <button
              onClick={() => setIsRegistering(!isRegistering)}
              className="text-indigo-600 hover:underline font-semibold cursor-pointer"
            >
              {isRegistering ? "Sign In Instead" : "Register Profile"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

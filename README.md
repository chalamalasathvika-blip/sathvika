# InternConnect - Local Internship Finder

InternConnect is a modern, full-stack internship portal designed to bridge the gap between college students and local businesses. It allows students to discover local internships on an interactive map, submit applications, build custom resumes, and leverage cutting-edge Gemini AI features to audit resumes, check required skill gaps, and generate comprehensive learning roadmaps.

## 🚀 Features

### 🔐 Authentication and Profile Guarding
- **Role-Based Access Control**: Separate, secure interfaces for **Students**, **Employers**, and **Admins**.
- **Social Sign-In**: Fully configured Google Sign-In with popup authentication alongside custom email/password registry.

### 🎓 Student Workspace
- **Dashboard Overview**: Welcome banner, active application timelines, scheduled interviews, and visual achievement badges.
- **Interactive Search**: Dynamic listing search filters (Paid, remote/hybrid, stipend ranges, durations, categories).
- **Nearby Coordinates Map**: Responsive Leaflet.js mapping locating Palo Alto internships, displaying current distance, and calculating step-by-step driving routes.
- **ATS Resume Analyzer**: Paste resume content and get instant ATS compatibility scores, improvement lists, and keyword suggestions.
- **AI Skill Gap Analyzer**: Side-by-side technical skill comparison against listing requirements with specific recommended courses on Coursera/YouTube.
- **Career Roadmap Builder**: Select a goal (Full Stack, Data Scientist, UI/UX Designer, etc.) and generate a multi-phase learning roadmap with checkboxes.
- **Styled Resume Exporter**: Professional resume templates with simple `Print to PDF` options.

### 💼 Employer Workspace
- **Corporate Registry**: Create and customize company details.
- **Listings CRUD**: Create and manage internship posts (pending Admin approval).
- **Candidate Pipelines**: Review incoming student applications, read cover letters, view profiles, and update application stages (Applied, Shortlisted, Interview Scheduled, Selected, Rejected).

### 🛡️ Admin Panel
- **Telemetry Charts**: Visual Recharts bar and pie graphs charting internship distributions and pipeline statistics.
- **Entity Verification**: Verify corporate accounts and moderate listings before they go live.
- **Seed Utilities**: Instantly reset or seed mock database records.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite, Tailwind CSS, Lucide Icons, Recharts, Leaflet.js)
- **Backend**: Express (bundled with `esbuild` for production and managed using `tsx` in development)
- **Database**: Firebase (Cloud Firestore & Firebase Auth)
- **AI Model**: Google Gemini API via `@google/genai` TypeScript SDK proxy

---

## ⚙️ Setup and Configuration

Configure your environment variables in `.env.example` or your hosting portal:
```env
GEMINI_API_KEY="your-gemini-api-key"
APP_URL="your-deployment-endpoint"
```

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with User-Agent header for AI Studio telemetry
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Helper for AI responses
async function callGemini(prompt: string, systemInstruction?: string) {
  try {
    const contents = systemInstruction 
      ? `System Instructions:\n${systemInstruction}\n\nUser Request:\n${prompt}`
      : prompt;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
    });
    return response.text || "";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error?.message || "Failed to contact Gemini API");
  }
}

// AI Resume Analyzer API
app.post("/api/resume-analyze", async (req, res) => {
  const { resumeText, skills } = req.body;
  if (!resumeText) {
    return res.status(400).json({ error: "Resume text is required" });
  }

  const systemInstruction = `You are an expert AI Career Coach and Resume Analyzer. Analyze the user's resume content against their targeted skills.
  You MUST return your analysis as a clean JSON object containing EXACTLY these keys:
  - score: a number from 0 to 100
  - missingSkills: array of strings (skills they should acquire)
  - suggestions: array of strings (detailed steps to improve resume)
  - feedback: string (overall constructive feedback)
  Do not include markdown blocks like \`\`\`json, return ONLY the raw JSON string starting with { and ending with }.`;

  const prompt = `Resume Content:
  ${resumeText}

  Targeted Skills / Current Skills:
  ${skills ? skills.join(", ") : "None specified"}
  
  Perform the analysis and output the exact JSON response.`;

  try {
    const rawText = await callGemini(prompt, systemInstruction);
    // Clean potential markdown blocks
    const cleanJson = rawText.replace(/```json|```/gi, "").trim();
    const result = JSON.parse(cleanJson);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ 
      error: "AI Resume Analysis failed", 
      details: error.message,
      // fallback response so application doesn't break
      score: 72,
      missingSkills: ["Project Management", "Agile Methodologies"],
      suggestions: [
        "Include more quantifiable metrics in your experience bullets.",
        "Add a dedicated Skills section highlighting technical competencies.",
        "Include links to live GitHub portfolios or deployed applications."
      ],
      feedback: "Your resume has a strong foundation but lacks quantitative proof of your achievements."
    });
  }
});

// AI Internship Recommendations
app.post("/api/recommendations", async (req, res) => {
  const { skills, education, location, internships } = req.body;
  
  const systemInstruction = `You are an AI Internship Matchmaker. Map a student's profile to available internship listings.
  You MUST return your response as a clean JSON object containing EXACTLY this key:
  - matches: array of objects, where each object has:
    - internshipId: string
    - matchPercentage: number (0 to 100)
    - reason: string (brief explanation of why they match)
  Do not include markdown blocks, return ONLY the raw JSON string starting with { and ending with }.`;

  const prompt = `Student Profile:
  - Skills: ${skills ? skills.join(", ") : "None specified"}
  - Education: ${education || "None specified"}
  - Preferred Location: ${location || "None specified"}

  Available Internships:
  ${JSON.stringify(internships)}

  Evaluate matches and output the exact JSON.`;

  try {
    const rawText = await callGemini(prompt, systemInstruction);
    const cleanJson = rawText.replace(/```json|```/gi, "").trim();
    const result = JSON.parse(cleanJson);
    res.json(result);
  } catch (error: any) {
    // Fallback response mapping available internships
    const matches = (internships || []).map((intern: any) => {
      let score = 50;
      const skillsRequired = intern.skillsRequired || [];
      const userSkills = skills || [];
      const overlap = skillsRequired.filter((s: string) => 
        userSkills.some((us: string) => us.toLowerCase().includes(s.toLowerCase()))
      );
      score += Math.min(overlap.length * 15, 45);
      return {
        internshipId: intern.id,
        matchPercentage: score,
        reason: `Matches due to skill overlay: ${overlap.join(", ") || "General category alignment"}.`
      };
    });
    res.json({ matches });
  }
});

// AI Skill Gap Analyzer
app.post("/api/skill-gap", async (req, res) => {
  const { studentSkills, requiredSkills } = req.body;

  const systemInstruction = `You are an AI Technical Skills Consultant. Compare student's current skills to an internship's requirements.
  You MUST return your response as a clean JSON object containing EXACTLY these keys:
  - matchingSkills: array of strings
  - missingSkills: array of strings
  - recommendedCourses: array of objects with keys: "title" (string) and "platform" (string, e.g. Coursera, Udemy, YouTube, Google AI)
  Do not include markdown blocks, return ONLY raw JSON.`;

  const prompt = `Student Skills: ${JSON.stringify(studentSkills)}
  Required Skills: ${JSON.stringify(requiredSkills)}`;

  try {
    const rawText = await callGemini(prompt, systemInstruction);
    const cleanJson = rawText.replace(/```json|```/gi, "").trim();
    const result = JSON.parse(cleanJson);
    res.json(result);
  } catch (error: any) {
    const studentSet = new Set((studentSkills || []).map((s: string) => s.toLowerCase()));
    const matching = (requiredSkills || []).filter((s: string) => studentSet.has(s.toLowerCase()));
    const missing = (requiredSkills || []).filter((s: string) => !studentSet.has(s.toLowerCase()));
    
    res.json({
      matchingSkills: matching,
      missingSkills: missing,
      recommendedCourses: missing.map((s: string) => ({
        title: `Mastering ${s} - Complete Bootcamp`,
        platform: "Coursera / YouTube"
      }))
    });
  }
});

// AI Career Roadmap Generator
app.post("/api/roadmap", async (req, res) => {
  const { role } = req.body;
  if (!role) {
    return res.status(400).json({ error: "Role is required" });
  }

  const systemInstruction = `You are an elite Career Roadmap Architect. Generate a step-by-step career milestones roadmap for a targeted tech role.
  You MUST return your response as a clean JSON object containing EXACTLY these keys:
  - role: string
  - description: string
  - phases: array of objects, where each object has:
    - title: string (e.g. "Phase 1: Foundations")
    - duration: string (e.g. "Months 1-2")
    - skillsToLearn: array of strings
    - milestones: array of strings
    - actionItems: array of strings
  Do not include markdown blocks, return ONLY raw JSON.`;

  const prompt = `Generate a detailed learning roadmap to become an expert: ${role}`;

  try {
    const rawText = await callGemini(prompt, systemInstruction);
    const cleanJson = rawText.replace(/```json|```/gi, "").trim();
    const result = JSON.parse(cleanJson);
    res.json(result);
  } catch (error: any) {
    // Provide a neat pre-defined fallback roadmap depending on the role
    const fallbackRoadmaps: Record<string, any> = {
      "Full Stack Developer": {
        role: "Full Stack Developer",
        description: "Path to mastering frontend components, state containers, robust backends, and databases.",
        phases: [
          {
            title: "Phase 1: Modern Frontend Core",
            duration: "Months 1-2",
            skillsToLearn: ["HTML5", "CSS3 / Tailwind", "ES6+ JavaScript", "React Basics"],
            milestones: ["Build 3 responsive landing pages", "Deploy an interactive React calculator"],
            actionItems: ["Complete freeCodeCamp responsive web design course", "Practice custom hooks and state encapsulation"]
          },
          {
            title: "Phase 2: Backend Engines & Databases",
            duration: "Months 3-4",
            skillsToLearn: ["Node.js", "Express.js", "RESTful APIs", "MongoDB / Firestore"],
            milestones: ["Build a secure backend API proxy", "Integrate user session authentication and token flows"],
            actionItems: ["Code a full CRUD backend task manager", "Set up Firestore security guards"]
          }
        ]
      }
    };

    res.json(fallbackRoadmaps[role] || {
      role: role,
      description: `Ultimate guide to succeeding as a ${role}.`,
      phases: [
        {
          title: "Phase 1: Core Fundamentals",
          duration: "Weeks 1-4",
          skillsToLearn: ["Fundamental Technologies", "Coding Foundations", "Version Control (Git)"],
          milestones: ["Master core mechanics", "Publish first open source project"],
          actionItems: ["Watch structured introductory video playlists", "Solve 20 coding exercises on LeetCode"]
        },
        {
          title: "Phase 2: Project Applications",
          duration: "Weeks 5-8",
          skillsToLearn: ["Advanced Frameworks", "API Integration", "Database Design"],
          milestones: ["Deploy full working prototype", "Implement complex state patterns"],
          actionItems: ["Construct a portfolio item using live APIs", "Incorporate security protocols and storage caches"]
        }
      ]
    });
  }
});

// Setup Vite Dev Server / Static Assets handling
async function initServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[InternConnect Server] Running at http://localhost:${PORT}`);
  });
}

initServer().catch((err) => {
  console.error("Failed to start full stack Express+Vite application:", err);
});

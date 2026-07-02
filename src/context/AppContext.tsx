import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  auth, 
  db, 
  googleProvider,
  signInWithPopup,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile as firebaseUpdateProfile,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  deleteDoc
} from "../firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { 
  UserProfile, 
  UserRole, 
  Internship, 
  Company, 
  Application, 
  ForumPost, 
  AppNotification, 
  LeaderboardUser 
} from "../types";
import { seedDatabase, SEED_INTERNSHIPS, SEED_COMPANIES, SEED_POSTS, SEED_LEADERBOARD } from "../utils/seedData";

interface AppContextType {
  currentUser: UserProfile | null;
  loading: boolean;
  internships: Internship[];
  companies: Company[];
  applications: Application[];
  forumPosts: ForumPost[];
  leaderboard: LeaderboardUser[];
  notifications: AppNotification[];
  currentView: string;
  selectedInternship: Internship | null;
  selectedRoadmapRole: string;
  aiRoadmapData: any;
  activeTab: string; // "student" | "employer" | "admin"
  setView: (view: string) => void;
  setSelectedInternship: (internship: Internship | null) => void;
  setSelectedRoadmapRole: (role: string) => void;
  setAiRoadmapData: (data: any) => void;
  
  // Auth Operations
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (email: string, pass: string, name: string, role: UserRole) => Promise<void>;
  loginWithGoogle: (role?: UserRole) => Promise<void>;
  logoutUser: () => Promise<void>;
  updateStudentProfile: (fields: Partial<UserProfile>) => Promise<void>;
  earnPoints: (amount: number, badgeName?: string) => Promise<void>;
  
  // DB Core
  fetchInternships: () => Promise<void>;
  fetchCompanies: () => Promise<void>;
  fetchApplications: () => Promise<void>;
  fetchForumPosts: () => Promise<void>;
  fetchLeaderboard: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
  
  // Student Actions
  applyToInternship: (internshipId: string, coverLetter: string) => Promise<void>;
  saveInternship: (id: string) => void;
  savedInternshipIds: string[];
  
  // Forum Actions
  createForumPost: (title: string, content: string, category: ForumPost["category"]) => Promise<void>;
  likePost: (postId: string) => Promise<void>;
  commentOnPost: (postId: string, text: string) => Promise<void>;
  
  // Employer Actions
  createCompanyProfile: (name: string, description: string, location: string, logoUrl?: string) => Promise<void>;
  postNewInternship: (internship: Omit<Internship, "id" | "companyId" | "companyName" | "companyLogo" | "rating" | "approved">) => Promise<void>;
  updateApplicationStatus: (appId: string, newStatus: Application["status"]) => Promise<void>;
  
  // Admin Actions
  verifyCompany: (companyId: string) => Promise<void>;
  approveInternship: (internshipId: string) => Promise<void>;
  removeInternship: (internshipId: string) => Promise<void>;
  
  // Notifications Helper
  sendSystemNotification: (userId: string, message: string, type?: AppNotification["type"]) => Promise<void>;
  markNotificationAsRead: (id: string) => Promise<void>;
  
  // AI APIs Proxy
  aiAnalyzeResume: (resumeText: string) => Promise<any>;
  aiGetRecommendations: () => Promise<any>;
  aiGetSkillGap: (internshipRequired: string[]) => Promise<any>;
  aiGenerateRoadmap: (role: string) => Promise<any>;
  
  // Seeding
  triggerManualSeed: () => Promise<void>;
  
  // Auth view states
  isLoggedOut: boolean;
  setIsLoggedOut: (value: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Core lists
  const [internships, setInternships] = useState<Internship[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [forumPosts, setForumPosts] = useState<ForumPost[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [savedInternshipIds, setSavedInternshipIds] = useState<string[]>([]);
  
  // Navigation State
  const [currentView, setCurrentView] = useState("explore");
  const [selectedInternship, setSelectedInternship] = useState<Internship | null>(null);
  const [selectedRoadmapRole, setSelectedRoadmapRole] = useState("Full Stack Developer");
  const [aiRoadmapData, setAiRoadmapData] = useState<any>(null);
  const [isLoggedOut, setIsLoggedOut] = useState(false);

  // Set view utility
  const setView = (view: string) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Auth Observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        // Fetch or create custom user profile in Firestore
        try {
          const userDocRef = doc(db, "users", user.uid);
          const userDoc = await getDoc(userDocRef);
          
          if (userDoc.exists()) {
            setCurrentUser(userDoc.data() as UserProfile);
          } else {
            // Default to student if not configured
            const defaultProfile: UserProfile = {
              id: user.uid,
              name: user.displayName || "Anonymous User",
              email: user.email || "",
              role: "student",
              points: 100,
              level: 1,
              badges: ["Fresh Explorer"],
              skills: ["JavaScript", "HTML/CSS"],
              collegeName: "State University",
              degree: "B.S. Computer Science",
              graduationYear: "2027",
              location: "San Francisco, CA"
            };
            await setDoc(userDocRef, defaultProfile);
            setCurrentUser(defaultProfile);
          }
        } catch (e) {
          console.warn("Firestore error on auth change, using offline local profile fallback:", e);
          const defaultProfile: UserProfile = {
            id: user.uid,
            name: user.displayName || "Anonymous User",
            email: user.email || "",
            role: "student",
            points: 100,
            level: 1,
            badges: ["Fresh Explorer"],
            skills: ["JavaScript", "HTML/CSS"],
            collegeName: "State University",
            degree: "B.S. Computer Science",
            graduationYear: "2027",
            location: "San Francisco, CA"
          };
          setCurrentUser(defaultProfile);
        }
      } else {
        // Restore demo session if exists
        const savedSession = localStorage.getItem("internconnect_demo_user");
        if (savedSession) {
          try {
            setCurrentUser(JSON.parse(savedSession));
          } catch {
            setCurrentUser(null);
          }
        } else {
          setCurrentUser(null);
        }
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Fetch core lists on startup
  useEffect(() => {
    const initData = async () => {
      if (!currentUser) return;
      await fetchInternships();
      await fetchCompanies();
      await fetchForumPosts();
      await fetchLeaderboard();
      await fetchApplications();
      await fetchNotifications();
    };
    initData();
  }, [currentUser]);

  // Seeding Database if empty
  const triggerManualSeed = async () => {
    setLoading(true);
    await seedDatabase();
    await fetchInternships();
    await fetchCompanies();
    await fetchForumPosts();
    await fetchLeaderboard();
    setLoading(false);
  };

  // 1. Core Fetchers
  const fetchInternships = async () => {
    try {
      const q = collection(db, "internships");
      const snap = await getDocs(q);
      const list: Internship[] = [];
      snap.forEach((d) => list.push({ ...d.data(), id: d.id } as Internship));
      
      if (list.length === 0) {
        console.warn("Database empty. Auto seeding!");
        await seedDatabase();
        const snapRetry = await getDocs(q);
        const listRetry: Internship[] = [];
        snapRetry.forEach((d) => listRetry.push({ ...d.data(), id: d.id } as Internship));
        setInternships(listRetry);
        localStorage.setItem("internconnect_local_internships", JSON.stringify(listRetry));
      } else {
        setInternships(list);
        localStorage.setItem("internconnect_local_internships", JSON.stringify(list));
      }
    } catch (err) {
      console.warn("fetchInternships Firestore query failed, falling back to local cache:", err);
      const cached = localStorage.getItem("internconnect_local_internships");
      if (cached) {
        try {
          setInternships(JSON.parse(cached));
        } catch {
          setInternships(SEED_INTERNSHIPS);
        }
      } else {
        setInternships(SEED_INTERNSHIPS);
        localStorage.setItem("internconnect_local_internships", JSON.stringify(SEED_INTERNSHIPS));
      }
    }
  };

  const fetchCompanies = async () => {
    try {
      const q = collection(db, "companies");
      const snap = await getDocs(q);
      const list: Company[] = [];
      snap.forEach((d) => list.push({ ...d.data(), id: d.id } as Company));
      if (list.length === 0) {
        setCompanies(SEED_COMPANIES);
        localStorage.setItem("internconnect_local_companies", JSON.stringify(SEED_COMPANIES));
      } else {
        setCompanies(list);
        localStorage.setItem("internconnect_local_companies", JSON.stringify(list));
      }
    } catch (err) {
      console.warn("fetchCompanies Firestore query failed, falling back to local cache:", err);
      const cached = localStorage.getItem("internconnect_local_companies");
      if (cached) {
        try {
          setCompanies(JSON.parse(cached));
        } catch {
          setCompanies(SEED_COMPANIES);
        }
      } else {
        setCompanies(SEED_COMPANIES);
        localStorage.setItem("internconnect_local_companies", JSON.stringify(SEED_COMPANIES));
      }
    }
  };

  const fetchApplications = async () => {
    if (!currentUser) return;
    try {
      const q = collection(db, "applications");
      let snap;
      if (currentUser.role === "student") {
        snap = await getDocs(query(q, where("studentId", "==", currentUser.id)));
      } else {
        snap = await getDocs(q);
      }
      const list: Application[] = [];
      snap?.forEach((d) => list.push({ ...d.data(), id: d.id } as Application));
      setApplications(list);
      localStorage.setItem("internconnect_local_applications", JSON.stringify(list));
    } catch (err) {
      console.warn("fetchApplications Firestore query failed, falling back to local cache:", err);
      const cached = localStorage.getItem("internconnect_local_applications");
      if (cached) {
        try {
          const list = JSON.parse(cached) as Application[];
          if (currentUser.role === "student") {
            setApplications(list.filter(a => a.studentId === currentUser.id));
          } else {
            setApplications(list);
          }
        } catch {
          setApplications([]);
        }
      } else {
        setApplications([]);
      }
    }
  };

  const fetchForumPosts = async () => {
    try {
      const q = collection(db, "forum_posts");
      const snap = await getDocs(q);
      const list: ForumPost[] = [];
      snap.forEach((d) => list.push({ ...d.data(), id: d.id } as ForumPost));
      if (list.length === 0) {
        setForumPosts(SEED_POSTS);
        localStorage.setItem("internconnect_local_forum_posts", JSON.stringify(SEED_POSTS));
      } else {
        setForumPosts(list);
        localStorage.setItem("internconnect_local_forum_posts", JSON.stringify(list));
      }
    } catch (err) {
      console.warn("fetchForumPosts Firestore query failed, falling back to local cache:", err);
      const cached = localStorage.getItem("internconnect_local_forum_posts");
      if (cached) {
        try {
          setForumPosts(JSON.parse(cached));
        } catch {
          setForumPosts(SEED_POSTS);
        }
      } else {
        setForumPosts(SEED_POSTS);
        localStorage.setItem("internconnect_local_forum_posts", JSON.stringify(SEED_POSTS));
      }
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const q = collection(db, "leaderboard");
      const snap = await getDocs(q);
      const list: LeaderboardUser[] = [];
      snap.forEach((d) => list.push({ ...d.data(), id: d.id } as LeaderboardUser));
      if (list.length === 0) {
        setLeaderboard(SEED_LEADERBOARD);
        localStorage.setItem("internconnect_local_leaderboard", JSON.stringify(SEED_LEADERBOARD));
      } else {
        const sorted = list.sort((a, b) => b.points - a.points);
        setLeaderboard(sorted);
        localStorage.setItem("internconnect_local_leaderboard", JSON.stringify(sorted));
      }
    } catch (err) {
      console.warn("fetchLeaderboard Firestore query failed, falling back to local cache:", err);
      const cached = localStorage.getItem("internconnect_local_leaderboard");
      if (cached) {
        try {
          setLeaderboard(JSON.parse(cached));
        } catch {
          setLeaderboard(SEED_LEADERBOARD);
        }
      } else {
        setLeaderboard(SEED_LEADERBOARD);
        localStorage.setItem("internconnect_local_leaderboard", JSON.stringify(SEED_LEADERBOARD));
      }
    }
  };

  const fetchNotifications = async () => {
    if (!currentUser) return;
    try {
      const q = query(
        collection(db, "notifications"), 
        where("userId", "==", currentUser.id)
      );
      const snap = await getDocs(q);
      const list: AppNotification[] = [];
      snap.forEach((d) => list.push({ ...d.data(), id: d.id } as AppNotification));
      const sorted = list.sort((a,b) => b.date.localeCompare(a.date));
      setNotifications(sorted);
      localStorage.setItem("internconnect_local_notifications", JSON.stringify(sorted));
    } catch (err) {
      console.warn("fetchNotifications Firestore query failed, falling back to local cache:", err);
      const cached = localStorage.getItem("internconnect_local_notifications");
      if (cached) {
        try {
          const list = JSON.parse(cached) as AppNotification[];
          setNotifications(list.filter(n => n.userId === currentUser.id).sort((a,b) => b.date.localeCompare(a.date)));
        } catch {
          setNotifications([]);
        }
      } else {
        setNotifications([]);
      }
    }
  };

  // 2. Auth Actions
  const loginWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    try {
      setIsLoggedOut(false);
      // Direct offline / demo credential check
      if (email === "student@internconnect.com" && pass === "student123") {
        const demoUser: UserProfile = {
          id: "demo_student_id",
          name: "Sathvika (Student)",
          email: "student@internconnect.com",
          role: "student",
          points: 380,
          level: 2,
          badges: ["Demo Explorer", "Welcome Aboard", "Fresh Explorer"],
          skills: ["React", "TypeScript", "Tailwind CSS", "JavaScript", "HTML/CSS"],
          collegeName: "Silicon Valley University",
          degree: "B.S. Software Engineering",
          graduationYear: "2027",
          location: "San Jose, CA",
          linkedinUrl: "https://linkedin.com/in/demo-student"
        };
        localStorage.setItem("internconnect_demo_user", JSON.stringify(demoUser));
        setCurrentUser(demoUser);
        return;
      }
      if (email === "employer@internconnect.com" && pass === "employer123") {
        const demoUser: UserProfile = {
          id: "demo_employer_id",
          name: "Tech Solutions Inc. (Employer)",
          email: "employer@internconnect.com",
          role: "employer",
          points: 500,
          level: 1,
          badges: ["Verified Partner"],
          skills: [],
          location: "San Francisco, CA"
        };
        localStorage.setItem("internconnect_demo_user", JSON.stringify(demoUser));
        setCurrentUser(demoUser);
        return;
      }
      if (email === "admin@internconnect.com" && pass === "admin123") {
        const demoUser: UserProfile = {
          id: "demo_admin_id",
          name: "Portal Administrator",
          email: "admin@internconnect.com",
          role: "admin",
          points: 1000,
          level: 1,
          badges: ["System Controller"],
          skills: [],
          location: "Mainframe"
        };
        localStorage.setItem("internconnect_demo_user", JSON.stringify(demoUser));
        setCurrentUser(demoUser);
        return;
      }

      await signInWithEmailAndPassword(auth, email, pass);
    } catch (err: any) {
      console.warn("Firebase sign-in error, trying fallback:", err);
      // Fallback: If Firebase auth is not fully configured, log them in as a student demo profile automatically
      if (err.code === "auth/operation-not-allowed" || err.code === "auth/network-request-failed" || err.message?.includes("not-allowed") || err.message?.includes("network")) {
        const demoUser: UserProfile = {
          id: `demo_${Date.now()}`,
          name: email.split("@")[0] || "Fallback Student",
          email: email,
          role: "student",
          points: 150,
          level: 1,
          badges: ["Sandbox User"],
          skills: ["React", "JavaScript"],
          collegeName: "State University",
          degree: "Computer Science",
          graduationYear: "2027",
          location: "San Francisco, CA"
        };
        localStorage.setItem("internconnect_demo_user", JSON.stringify(demoUser));
        setCurrentUser(demoUser);
        return;
      }
      throw new Error(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const registerWithEmail = async (email: string, pass: string, name: string, role: UserRole) => {
    setLoading(true);
    try {
      setIsLoggedOut(false);
      const credential = await createUserWithEmailAndPassword(auth, email, pass);
      await firebaseUpdateProfile(credential.user, { displayName: name });
      
      const defaultProfile: UserProfile = {
        id: credential.user.uid,
        name,
        email,
        role,
        points: 150, // Starting bonus points for registering!
        level: 1,
        badges: ["Welcome Aboard"],
        skills: role === "student" ? ["JavaScript", "HTML/CSS"] : [],
        collegeName: role === "student" ? "Your College" : undefined,
        degree: role === "student" ? "Your Degree" : undefined,
        graduationYear: role === "student" ? "2027" : undefined,
        location: ""
      };
      
      try {
        await setDoc(doc(db, "users", credential.user.uid), defaultProfile);
        // Add leaderboard entry
        if (role === "student") {
          await setDoc(doc(db, "leaderboard", credential.user.uid), {
            id: credential.user.uid,
            name,
            points: 150,
            badges: ["Welcome Aboard"],
            role: "student"
          });
        }
      } catch (dbErr) {
        console.warn("Firestore error during registration, continuing with local session:", dbErr);
      }
      
      localStorage.setItem("internconnect_demo_user", JSON.stringify(defaultProfile));
      setCurrentUser(defaultProfile);
    } catch (err: any) {
      console.warn("Firebase registration error, trying fallback:", err);
      // Fallback: If Firebase registration fails (e.g. auth disabled/not configured), let them create an offline session
      if (err.code === "auth/operation-not-allowed" || err.code === "auth/network-request-failed" || err.message?.includes("not-allowed") || err.message?.includes("network")) {
        const fallbackProfile: UserProfile = {
          id: `demo_${Date.now()}`,
          name,
          email,
          role,
          points: 150,
          level: 1,
          badges: ["Sandbox User"],
          skills: role === "student" ? ["JavaScript", "HTML/CSS"] : [],
          collegeName: role === "student" ? "Your College" : undefined,
          degree: role === "student" ? "Your Degree" : undefined,
          graduationYear: role === "student" ? "2027" : undefined,
          location: ""
        };
        localStorage.setItem("internconnect_demo_user", JSON.stringify(fallbackProfile));
        setCurrentUser(fallbackProfile);
        return;
      }
      throw new Error(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async (role: UserRole = "student") => {
    setLoading(true);
    try {
      setIsLoggedOut(false);
      const credential = await signInWithPopup(auth, googleProvider);
      const userDocRef = doc(db, "users", credential.user.uid);
      
      let existingProfile: UserProfile | null = null;
      try {
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          existingProfile = userDoc.data() as UserProfile;
        }
      } catch (dbErr) {
        console.warn("Firestore read failed on Google Sign-In, continuing locally", dbErr);
      }
      
      if (!existingProfile) {
        const defaultProfile: UserProfile = {
          id: credential.user.uid,
          name: credential.user.displayName || "Google User",
          email: credential.user.email || "",
          role,
          points: 150,
          level: 1,
          badges: ["Google Pioneer"],
          skills: ["React", "JavaScript"],
          collegeName: "Unconfigured University",
          degree: "Computer Science",
          graduationYear: "2027",
          location: "United States"
        };
        try {
          await setDoc(userDocRef, defaultProfile);
          // Add to leaderboard
          if (role === "student") {
            await setDoc(doc(db, "leaderboard", credential.user.uid), {
              id: credential.user.uid,
              name: credential.user.displayName || "Google User",
              points: 150,
              badges: ["Google Pioneer"],
              role: "student"
            });
          }
        } catch (dbErr) {
          console.warn("Firestore write failed on Google Sign-In", dbErr);
        }
        localStorage.setItem("internconnect_demo_user", JSON.stringify(defaultProfile));
        setCurrentUser(defaultProfile);
      } else {
        localStorage.setItem("internconnect_demo_user", JSON.stringify(existingProfile));
        setCurrentUser(existingProfile);
      }
    } catch (err: any) {
      console.warn("Google authentication error, trying sandbox:", err);
      // Fallback: If Google popup is blocked or fails, use sandbox student profile
      const demoUser: UserProfile = {
        id: `demo_google_${Date.now()}`,
        name: "Sathvika (Google Guest)",
        email: "guest@google.com",
        role,
        points: 150,
        level: 1,
        badges: ["Google Guest Pioneer"],
        skills: ["React", "JavaScript"],
        collegeName: "Silicon Valley University",
        degree: "Computer Science",
        graduationYear: "2027",
        location: "Mountain View, CA"
      };
      localStorage.setItem("internconnect_demo_user", JSON.stringify(demoUser));
      setCurrentUser(demoUser);
    } finally {
      setLoading(false);
    }
  };

  const logoutUser = async () => {
    setLoading(true);
    try {
      localStorage.removeItem("internconnect_demo_user");
      try {
        await signOut(auth);
      } catch (authErr) {
        console.warn("Firebase signOut error, continuing offline logout", authErr);
      }
      setCurrentUser(null);
      setSavedInternshipIds([]);
      setApplications([]);
      setNotifications([]);
      setIsLoggedOut(true);
      setView("explore");
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStudentProfile = async (fields: Partial<UserProfile>) => {
    if (!currentUser) return;
    try {
      const userDocRef = doc(db, "users", currentUser.id);
      const updated = { ...currentUser, ...fields };
      
      // Calculate profile completeness points
      let pointsGained = 0;
      let badgeEarned = "";
      if (!currentUser.linkedinUrl && fields.linkedinUrl) {
        pointsGained += 50;
        badgeEarned = "Social Connected";
      }
      if (!currentUser.resumeText && fields.resumeText) {
        pointsGained += 100;
        badgeEarned = "Profile Complete";
      }

      if (pointsGained > 0) {
        updated.points = (updated.points || 0) + pointsGained;
        if (badgeEarned && !updated.badges?.includes(badgeEarned)) {
          updated.badges = [...(updated.badges || []), badgeEarned];
        }
        // Calculate new level
        updated.level = Math.floor((updated.points || 0) / 300) + 1;
        
        // Update leaderboard as well
        try {
          await setDoc(doc(db, "leaderboard", currentUser.id), {
            id: currentUser.id,
            name: updated.name,
            points: updated.points,
            badges: updated.badges || [],
            role: "student"
          });
        } catch (dbErr) {
          console.warn("Firestore leaderboard update failed:", dbErr);
        }
        
        const cachedLeaderboard = localStorage.getItem("internconnect_local_leaderboard");
        let localLboard: LeaderboardUser[] = cachedLeaderboard ? JSON.parse(cachedLeaderboard) : SEED_LEADERBOARD;
        const idx = localLboard.findIndex(u => u.id === currentUser.id);
        const lEntry = { id: currentUser.id, name: updated.name, points: updated.points, badges: updated.badges || [], role: "student" as const };
        if (idx >= 0) {
          localLboard[idx] = lEntry;
        } else {
          localLboard.push(lEntry);
        }
        localLboard.sort((a, b) => b.points - a.points);
        setLeaderboard(localLboard);
        localStorage.setItem("internconnect_local_leaderboard", JSON.stringify(localLboard));
      }

      try {
        await setDoc(userDocRef, updated);
      } catch (dbErr) {
        console.warn("Firestore profile update failed, saved locally:", dbErr);
      }
      localStorage.setItem("internconnect_demo_user", JSON.stringify(updated));
      setCurrentUser(updated);
      
      if (pointsGained > 0) {
        await sendSystemNotification(
          currentUser.id, 
          `Congratulations! You gained ${pointsGained} points and achieved badge '${badgeEarned}' for completing profile attributes!`,
          "status"
        );
      }
      await fetchLeaderboard();
    } catch (err) {
      console.warn("Profile update failed:", err);
    }
  };

  const earnPoints = async (amount: number, badgeName?: string) => {
    if (!currentUser) return;
    try {
      const userDocRef = doc(db, "users", currentUser.id);
      const updated = { ...currentUser };
      updated.points = (updated.points || 0) + amount;
      updated.level = Math.floor(updated.points / 300) + 1;
      
      if (badgeName && !updated.badges?.includes(badgeName)) {
        updated.badges = [...(updated.badges || []), badgeName];
      }

      try {
        await setDoc(userDocRef, updated);
      } catch (dbErr) {
        console.warn("Firestore user points update failed:", dbErr);
      }
      localStorage.setItem("internconnect_demo_user", JSON.stringify(updated));
      setCurrentUser(updated);

      // Leaderboard
      const leaderboardEntry = {
        id: currentUser.id,
        name: updated.name,
        points: updated.points,
        badges: updated.badges || [],
        role: "student" as const
      };
      try {
        await setDoc(doc(db, "leaderboard", currentUser.id), leaderboardEntry);
      } catch (dbErr) {
        console.warn("Firestore leaderboard points update failed:", dbErr);
      }
      const cachedLeaderboard = localStorage.getItem("internconnect_local_leaderboard");
      let localLboard: LeaderboardUser[] = cachedLeaderboard ? JSON.parse(cachedLeaderboard) : SEED_LEADERBOARD;
      const idx = localLboard.findIndex(u => u.id === currentUser.id);
      if (idx >= 0) {
        localLboard[idx] = leaderboardEntry;
      } else {
        localLboard.push(leaderboardEntry);
      }
      localLboard.sort((a, b) => b.points - a.points);
      setLeaderboard(localLboard);
      localStorage.setItem("internconnect_local_leaderboard", JSON.stringify(localLboard));

      await sendSystemNotification(
        currentUser.id,
        `You earned +${amount} points! ${badgeName ? `New badge: ${badgeName}` : ""}`,
        "status"
      );
      await fetchLeaderboard();
    } catch (err) {
      console.warn("earnPoints error:", err);
    }
  };

  // 3. Internship and applications interaction
  const applyToInternship = async (internshipId: string, coverLetter: string) => {
    if (!currentUser) throw new Error("Please log in to apply");
    const intern = internships.find(i => i.id === internshipId);
    if (!intern) throw new Error("Internship not found");

    try {
      // Create Application
      const appData: Application = {
        id: "app_" + Math.random().toString(36).substr(2, 9),
        studentId: currentUser.id,
        studentName: currentUser.name,
        studentEmail: currentUser.email,
        internshipId,
        internshipTitle: intern.title,
        companyName: intern.companyName,
        companyLogo: intern.companyLogo,
        status: "Applied",
        appliedDate: new Date().toISOString().split("T")[0],
        coverLetter,
        resumeText: currentUser.resumeText || "Profile Resume Context Used"
      };

      try {
        await setDoc(doc(db, "applications", appData.id), appData);
      } catch (dbErr) {
        console.warn("Firestore application submission failed, saved locally:", dbErr);
      }

      // Save locally as well
      const cachedApps = localStorage.getItem("internconnect_local_applications");
      let localApps: Application[] = cachedApps ? JSON.parse(cachedApps) : [];
      localApps.push(appData);
      localStorage.setItem("internconnect_local_applications", JSON.stringify(localApps));
      setApplications(prev => [...prev, appData]);
      
      // Earn points for applying
      await earnPoints(40, "Active Candidate");

      // Notify Employer if managing
      const comp = companies.find(c => c.id === intern.companyId);
      if (comp && comp.employerId) {
        await sendSystemNotification(
          comp.employerId,
          `New application from ${currentUser.name} for your internship: ${intern.title}`,
          "alert"
        );
      }

      await sendSystemNotification(
        currentUser.id,
        `Successfully applied to ${intern.companyName} for ${intern.title}!`,
        "status"
      );

      await fetchApplications();
    } catch (err: any) {
      console.warn(err);
      throw new Error(err.message || "Failed to submit application");
    }
  };

  const saveInternship = (id: string) => {
    setSavedInternshipIds(prev => {
      const isSaved = prev.includes(id);
      let updated;
      if (isSaved) {
        updated = prev.filter(i => i !== id);
      } else {
        updated = [...prev, id];
        sendSystemNotification(currentUser?.id || "anonymous", "Internship bookmarked for later review", "reminder");
      }
      return updated;
    });
  };

  // 4. Forum Operations
  const createForumPost = async (title: string, content: string, category: ForumPost["category"]) => {
    if (!currentUser) throw new Error("Log in required to create posts");
    try {
      const postData: ForumPost = {
        id: "post_" + Math.random().toString(36).substr(2, 9),
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorRole: currentUser.role,
        title,
        content,
        category,
        likes: [],
        comments: [],
        date: new Date().toISOString().split("T")[0]
      };
      try {
        await setDoc(doc(db, "forum_posts", postData.id), postData);
      } catch (dbErr) {
        console.warn("Firestore create post failed, saved locally:", dbErr);
      }

      // Save locally as well
      const cachedPosts = localStorage.getItem("internconnect_local_forum_posts");
      let localPosts: ForumPost[] = cachedPosts ? JSON.parse(cachedPosts) : SEED_POSTS;
      localPosts.push(postData);
      localStorage.setItem("internconnect_local_forum_posts", JSON.stringify(localPosts));
      setForumPosts(localPosts);

      await earnPoints(30, "Knowledge Sharer");
      await fetchForumPosts();
    } catch (err: any) {
      console.warn(err);
      throw new Error(err.message);
    }
  };

  const likePost = async (postId: string) => {
    if (!currentUser) return;
    try {
      const post = forumPosts.find(p => p.id === postId);
      if (!post) return;

      const userLiked = post.likes.includes(currentUser.id);
      const updatedLikes = userLiked 
        ? post.likes.filter(id => id !== currentUser.id)
        : [...post.likes, currentUser.id];

      const updatedPost = { ...post, likes: updatedLikes };

      try {
        await updateDoc(doc(db, "forum_posts", postId), { likes: updatedLikes });
      } catch (dbErr) {
        console.warn("Firestore likePost failed, saved locally:", dbErr);
      }

      // Update locally
      const cachedPosts = localStorage.getItem("internconnect_local_forum_posts");
      let localPosts: ForumPost[] = cachedPosts ? JSON.parse(cachedPosts) : SEED_POSTS;
      const idx = localPosts.findIndex(p => p.id === postId);
      if (idx >= 0) {
        localPosts[idx] = updatedPost;
      }
      localStorage.setItem("internconnect_local_forum_posts", JSON.stringify(localPosts));
      setForumPosts(localPosts);
      
      // Reward poster
      if (!userLiked && post.authorId !== currentUser.id) {
        await sendSystemNotification(post.authorId, `${currentUser.name} liked your post: "${post.title}"`, "status");
      }

      await fetchForumPosts();
    } catch (err) {
      console.warn(err);
    }
  };

  const commentOnPost = async (postId: string, text: string) => {
    if (!currentUser) return;
    try {
      const post = forumPosts.find(p => p.id === postId);
      if (!post) return;

      const newComment = {
        id: Math.random().toString(36).substr(2, 9),
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorRole: currentUser.role,
        content: text,
        date: new Date().toISOString().split("T")[0]
      };

      const updatedComments = [...post.comments, newComment];
      const updatedPost = { ...post, comments: updatedComments };

      try {
        await updateDoc(doc(db, "forum_posts", postId), { comments: updatedComments });
      } catch (dbErr) {
        console.warn("Firestore commentOnPost failed, saved locally:", dbErr);
      }

      // Update locally
      const cachedPosts = localStorage.getItem("internconnect_local_forum_posts");
      let localPosts: ForumPost[] = cachedPosts ? JSON.parse(cachedPosts) : SEED_POSTS;
      const idx = localPosts.findIndex(p => p.id === postId);
      if (idx >= 0) {
        localPosts[idx] = updatedPost;
      }
      localStorage.setItem("internconnect_local_forum_posts", JSON.stringify(localPosts));
      setForumPosts(localPosts);
      
      // Notify poster
      if (post.authorId !== currentUser.id) {
        await sendSystemNotification(post.authorId, `${currentUser.name} commented on your forum post.`, "status");
      }

      await fetchForumPosts();
    } catch (err) {
      console.warn(err);
    }
  };

  // 5. Employer Actions
  const createCompanyProfile = async (name: string, description: string, location: string, logoUrl?: string) => {
    if (!currentUser) return;
    try {
      const compId = "comp_" + Math.random().toString(36).substr(2, 9);
      const newComp: Company = {
        id: compId,
        name,
        description,
        location,
        logo: logoUrl || "https://upload.wikimedia.org/wikipedia/commons/2/2a/Icon_Company.svg",
        verified: false, // requires admin verification
        employerId: currentUser.id
      };
      try {
        await setDoc(doc(db, "companies", compId), newComp);
      } catch (dbErr) {
        console.warn("Firestore createCompanyProfile failed, saved locally:", dbErr);
      }

      // Update locally
      const cachedComps = localStorage.getItem("internconnect_local_companies");
      let localComps: Company[] = cachedComps ? JSON.parse(cachedComps) : SEED_COMPANIES;
      localComps.push(newComp);
      localStorage.setItem("internconnect_local_companies", JSON.stringify(localComps));
      setCompanies(localComps);

      await fetchCompanies();
      await sendSystemNotification(currentUser.id, `Company profile '${name}' registered successfully! Verification is pending Admin approval.`, "status");
    } catch (err) {
      console.warn(err);
    }
  };

  const postNewInternship = async (data: Omit<Internship, "id" | "companyId" | "companyName" | "companyLogo" | "rating" | "approved">) => {
    if (!currentUser) return;
    const empCompany = companies.find(c => c.employerId === currentUser.id);
    if (!empCompany) throw new Error("Register a company profile before posting listings");

    try {
      const internId = "intern_" + Math.random().toString(36).substr(2, 9);
      const newIntern: Internship = {
        ...data,
        id: internId,
        companyId: empCompany.id,
        companyName: empCompany.name,
        companyLogo: empCompany.logo,
        rating: 5.0,
        approved: false // Requires admin verification
      };
      try {
        await setDoc(doc(db, "internships", internId), newIntern);
      } catch (dbErr) {
        console.warn("Firestore postNewInternship failed, saved locally:", dbErr);
      }

      // Update locally
      const cachedList = localStorage.getItem("internconnect_local_internships");
      let localList: Internship[] = cachedList ? JSON.parse(cachedList) : SEED_INTERNSHIPS;
      localList.push(newIntern);
      localStorage.setItem("internconnect_local_internships", JSON.stringify(localList));
      setInternships(localList);

      await fetchInternships();
      await sendSystemNotification(currentUser.id, `Listing '${data.title}' submitted! It will go live once approved by system admins.`, "status");
    } catch (err: any) {
      console.warn(err);
      throw new Error(err.message);
    }
  };

  const updateApplicationStatus = async (appId: string, newStatus: Application["status"]) => {
    try {
      try {
        await updateDoc(doc(db, "applications", appId), { status: newStatus });
      } catch (dbErr) {
        console.warn("Firestore updateApplicationStatus failed, saved locally:", dbErr);
      }

      // Update locally
      const cachedApps = localStorage.getItem("internconnect_local_applications");
      let localApps: Application[] = cachedApps ? JSON.parse(cachedApps) : [];
      const idx = localApps.findIndex(a => a.id === appId);
      if (idx >= 0) {
        localApps[idx].status = newStatus;
      }
      localStorage.setItem("internconnect_local_applications", JSON.stringify(localApps));
      setApplications(localApps);

      await fetchApplications();

      const app = applications.find(a => a.id === appId);
      if (app) {
        await sendSystemNotification(
          app.studentId,
          `Application Update: Your application for ${app.internshipTitle} at ${app.companyName} is now [${newStatus}]!`,
          "status"
        );
      }
    } catch (err) {
      console.warn(err);
    }
  };

  // 6. Admin Actions
  const verifyCompany = async (companyId: string) => {
    try {
      try {
        await updateDoc(doc(db, "companies", companyId), { verified: true });
      } catch (dbErr) {
        console.warn("Firestore verifyCompany failed, saved locally:", dbErr);
      }

      // Update locally
      const cachedComps = localStorage.getItem("internconnect_local_companies");
      let localComps: Company[] = cachedComps ? JSON.parse(cachedComps) : SEED_COMPANIES;
      const idx = localComps.findIndex(c => c.id === companyId);
      if (idx >= 0) {
        localComps[idx].verified = true;
      }
      localStorage.setItem("internconnect_local_companies", JSON.stringify(localComps));
      setCompanies(localComps);

      await fetchCompanies();
      
      const comp = companies.find(c => c.id === companyId);
      if (comp && comp.employerId) {
        await sendSystemNotification(comp.employerId, `Your company profile ${comp.name} has been verified by the administrator!`, "status");
      }
    } catch (err) {
      console.warn(err);
    }
  };

  const approveInternship = async (internshipId: string) => {
    try {
      try {
        await updateDoc(doc(db, "internships", internshipId), { approved: true });
      } catch (dbErr) {
        console.warn("Firestore approveInternship failed, saved locally:", dbErr);
      }

      // Update locally
      const cachedList = localStorage.getItem("internconnect_local_internships");
      let localList: Internship[] = cachedList ? JSON.parse(cachedList) : SEED_INTERNSHIPS;
      const idx = localList.findIndex(i => i.id === internshipId);
      if (idx >= 0) {
        localList[idx].approved = true;
      }
      localStorage.setItem("internconnect_local_internships", JSON.stringify(localList));
      setInternships(localList);

      await fetchInternships();

      const intern = internships.find(i => i.id === internshipId);
      const comp = companies.find(c => c.id === intern?.companyId);
      if (comp && comp.employerId && intern) {
        await sendSystemNotification(comp.employerId, `Your internship listing '${intern.title}' is approved and active!`, "status");
      }
    } catch (err) {
      console.warn(err);
    }
  };

  const removeInternship = async (internshipId: string) => {
    try {
      try {
        await deleteDoc(doc(db, "internships", internshipId));
      } catch (dbErr) {
        console.warn("Firestore removeInternship failed, saved locally:", dbErr);
      }

      // Update locally
      const cachedList = localStorage.getItem("internconnect_local_internships");
      let localList: Internship[] = cachedList ? JSON.parse(cachedList) : SEED_INTERNSHIPS;
      localList = localList.filter(i => i.id !== internshipId);
      localStorage.setItem("internconnect_local_internships", JSON.stringify(localList));
      setInternships(localList);

      await fetchInternships();
    } catch (err) {
      console.warn(err);
    }
  };

  // 7. Notification Helpers
  const sendSystemNotification = async (userId: string, message: string, type: AppNotification["type"] = "alert") => {
    try {
      const notif: AppNotification = {
        id: "notif_" + Math.random().toString(36).substr(2, 9),
        userId,
        message,
        read: false,
        date: new Date().toISOString(),
        type
      };
      try {
        await setDoc(doc(db, "notifications", notif.id), notif);
      } catch (dbErr) {
        console.warn("Firestore sendSystemNotification failed, saved locally:", dbErr);
      }

      // Update locally
      const cachedNotifs = localStorage.getItem("internconnect_local_notifications");
      let localNotifs: AppNotification[] = cachedNotifs ? JSON.parse(cachedNotifs) : [];
      localNotifs.unshift(notif);
      localStorage.setItem("internconnect_local_notifications", JSON.stringify(localNotifs));
      
      if (userId === currentUser?.id) {
        setNotifications(prev => [notif, ...prev]);
        await fetchNotifications();
      }
    } catch (err) {
      console.warn("sendSystemNotification error:", err);
    }
  };

  const markNotificationAsRead = async (id: string) => {
    try {
      try {
        await updateDoc(doc(db, "notifications", id), { read: true });
      } catch (dbErr) {
        console.warn("Firestore markNotificationAsRead failed, saved locally:", dbErr);
      }

      // Update locally
      const cachedNotifs = localStorage.getItem("internconnect_local_notifications");
      let localNotifs: AppNotification[] = cachedNotifs ? JSON.parse(cachedNotifs) : [];
      const idx = localNotifs.findIndex(n => n.id === id);
      if (idx >= 0) {
        localNotifs[idx].read = true;
      }
      localStorage.setItem("internconnect_local_notifications", JSON.stringify(localNotifs));
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));

      await fetchNotifications();
    } catch (err) {
      console.warn(err);
    }
  };

  // 8. AI APIs Proxy Functions talking to the Express Backend
  const aiAnalyzeResume = async (resumeText: string) => {
    const response = await fetch("/api/resume-analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resumeText, skills: currentUser?.skills || [] }),
    });
    return response.json();
  };

  const aiGetRecommendations = async () => {
    const response = await fetch("/api/recommendations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        skills: currentUser?.skills || [],
        education: `${currentUser?.degree || ""} from ${currentUser?.collegeName || ""}`,
        location: currentUser?.location || "",
        internships: internships.filter(i => i.approved)
      }),
    });
    return response.json();
  };

  const aiGetSkillGap = async (internshipRequired: string[]) => {
    const response = await fetch("/api/skill-gap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentSkills: currentUser?.skills || [],
        requiredSkills: internshipRequired
      }),
    });
    return response.json();
  };

  const aiGenerateRoadmap = async (role: string) => {
    const response = await fetch("/api/roadmap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    return response.json();
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      loading,
      internships,
      companies,
      applications,
      forumPosts,
      leaderboard,
      notifications,
      currentView,
      selectedInternship,
      selectedRoadmapRole,
      aiRoadmapData,
      setView,
      setSelectedInternship,
      setSelectedRoadmapRole,
      setAiRoadmapData,
      loginWithEmail,
      registerWithEmail,
      loginWithGoogle,
      logoutUser,
      updateStudentProfile,
      earnPoints,
      fetchInternships,
      fetchCompanies,
      fetchApplications,
      fetchForumPosts,
      fetchLeaderboard,
      fetchNotifications,
      applyToInternship,
      saveInternship,
      savedInternshipIds,
      createForumPost,
      likePost,
      commentOnPost,
      createCompanyProfile,
      postNewInternship,
      updateApplicationStatus,
      verifyCompany,
      approveInternship,
      removeInternship,
      sendSystemNotification,
      markNotificationAsRead,
      aiAnalyzeResume,
      aiGetRecommendations,
      aiGetSkillGap,
      aiGenerateRoadmap,
      triggerManualSeed,
      isLoggedOut,
      setIsLoggedOut,
      activeTab: currentUser?.role || "student"
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside an AppProvider");
  return context;
};

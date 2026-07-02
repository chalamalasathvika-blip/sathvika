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
      } else {
        setCurrentUser(null);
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
        // Automatically seed to create excellent workspace preview experience
        console.log("Database empty. Auto seeding!");
        await seedDatabase();
        // retry
        const snapRetry = await getDocs(q);
        const listRetry: Internship[] = [];
        snapRetry.forEach((d) => listRetry.push({ ...d.data(), id: d.id } as Internship));
        setInternships(listRetry);
      } else {
        setInternships(list);
      }
    } catch (err) {
      console.error("fetchInternships error:", err);
      // Fallback to avoid complete empty lists
      setInternships(SEED_INTERNSHIPS);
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
      } else {
        setCompanies(list);
      }
    } catch (err) {
      console.error("fetchCompanies error:", err);
      setCompanies(SEED_COMPANIES);
    }
  };

  const fetchApplications = async () => {
    if (!currentUser) return;
    try {
      const q = collection(db, "applications");
      let snap;
      if (currentUser.role === "student") {
        snap = await getDocs(query(q, where("studentId", "==", currentUser.id)));
      } else if (currentUser.role === "employer") {
        // Employers see applications for internships they posted or general list
        snap = await getDocs(q);
      } else {
        // Admin sees all applications
        snap = await getDocs(q);
      }
      const list: Application[] = [];
      snap?.forEach((d) => list.push({ ...d.data(), id: d.id } as Application));
      setApplications(list);
    } catch (err) {
      console.error("fetchApplications error:", err);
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
      } else {
        setForumPosts(list);
      }
    } catch (err) {
      console.error("fetchForumPosts error:", err);
      setForumPosts(SEED_POSTS);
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
      } else {
        setLeaderboard(list.sort((a, b) => b.points - a.points));
      }
    } catch (err) {
      console.error("fetchLeaderboard error:", err);
      setLeaderboard(SEED_LEADERBOARD);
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
      setNotifications(list.sort((a,b) => b.date.localeCompare(a.date)));
    } catch (err) {
      console.error("fetchNotifications error:", err);
    }
  };

  // 2. Auth Actions
  const loginWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (err: any) {
      console.error(err);
      throw new Error(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const registerWithEmail = async (email: string, pass: string, name: string, role: UserRole) => {
    setLoading(true);
    try {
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
      
      await setDoc(doc(db, "users", credential.user.uid), defaultProfile);
      setCurrentUser(defaultProfile);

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
    } catch (err: any) {
      console.error(err);
      throw new Error(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async (role: UserRole = "student") => {
    setLoading(true);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const userDocRef = doc(db, "users", credential.user.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (!userDoc.exists()) {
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
        await setDoc(userDocRef, defaultProfile);
        setCurrentUser(defaultProfile);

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
      } else {
        setCurrentUser(userDoc.data() as UserProfile);
      }
    } catch (err: any) {
      console.error(err);
      throw new Error(err.message || "Google Authenticate error");
    } finally {
      setLoading(false);
    }
  };

  const logoutUser = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      setCurrentUser(null);
      setSavedInternshipIds([]);
      setApplications([]);
      setNotifications([]);
      setView("explore");
    } catch (err) {
      console.error(err);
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
        await setDoc(doc(db, "leaderboard", currentUser.id), {
          id: currentUser.id,
          name: updated.name,
          points: updated.points,
          badges: updated.badges || [],
          role: "student"
        });
      }

      await setDoc(userDocRef, updated);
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
      console.error("Profile update failed:", err);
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

      await setDoc(userDocRef, updated);
      setCurrentUser(updated);

      // Leaderboard
      await setDoc(doc(db, "leaderboard", currentUser.id), {
        id: currentUser.id,
        name: updated.name,
        points: updated.points,
        badges: updated.badges || [],
        role: "student"
      });

      await sendSystemNotification(
        currentUser.id,
        `You earned +${amount} points! ${badgeName ? `New badge: ${badgeName}` : ""}`,
        "status"
      );
      await fetchLeaderboard();
    } catch (err) {
      console.error("earnPoints error:", err);
    }
  };

  // 3. Internship and applications interaction
  const applyToInternship = async (internshipId: string, coverLetter: string) => {
    if (!currentUser) throw new Error("Please log in to apply");
    const intern = internships.find(i => i.id === internshipId);
    if (!intern) throw new Error("Internship not found");

    try {
      // Create Application
      const appData: Omit<Application, "id"> = {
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

      const docRef = await addDoc(collection(db, "applications"), appData);
      
      // Earn points for applying
      await earnPoints(40, "Active Candidate");

      // Notify Employer if managing
      // Fetch company employer to notify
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
      console.error(err);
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
      const postData: Omit<ForumPost, "id"> = {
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
      await addDoc(collection(db, "forum_posts"), postData);
      await earnPoints(30, "Knowledge Sharer");
      await fetchForumPosts();
    } catch (err: any) {
      console.error(err);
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

      await updateDoc(doc(db, "forum_posts", postId), { likes: updatedLikes });
      
      // Reward poster
      if (!userLiked && post.authorId !== currentUser.id) {
        // notify and reward poster
        await sendSystemNotification(post.authorId, `${currentUser.name} liked your post: "${post.title}"`, "status");
      }

      await fetchForumPosts();
    } catch (err) {
      console.error(err);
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
      await updateDoc(doc(db, "forum_posts", postId), { comments: updatedComments });
      
      // Notify poster
      if (post.authorId !== currentUser.id) {
        await sendSystemNotification(post.authorId, `${currentUser.name} commented on your forum post.`, "status");
      }

      await fetchForumPosts();
    } catch (err) {
      console.error(err);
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
      await setDoc(doc(db, "companies", compId), newComp);
      await fetchCompanies();
      await sendSystemNotification(currentUser.id, `Company profile '${name}' registered successfully! Verification is pending Admin approval.`, "status");
    } catch (err) {
      console.error(err);
    }
  };

  const postNewInternship = async (data: Omit<Internship, "id" | "companyId" | "companyName" | "companyLogo" | "rating" | "approved">) => {
    if (!currentUser) return;
    // Find the company managed by this employer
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
      await setDoc(doc(db, "internships", internId), newIntern);
      await fetchInternships();
      await sendSystemNotification(currentUser.id, `Listing '${data.title}' submitted! It will go live once approved by system admins.`, "status");
    } catch (err: any) {
      console.error(err);
      throw new Error(err.message);
    }
  };

  const updateApplicationStatus = async (appId: string, newStatus: Application["status"]) => {
    try {
      await updateDoc(doc(db, "applications", appId), { status: newStatus });
      await fetchApplications();

      // Find application to notify the student
      const app = applications.find(a => a.id === appId);
      if (app) {
        await sendSystemNotification(
          app.studentId,
          `Application Update: Your application for ${app.internshipTitle} at ${app.companyName} is now [${newStatus}]!`,
          "status"
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 6. Admin Actions
  const verifyCompany = async (companyId: string) => {
    try {
      await updateDoc(doc(db, "companies", companyId), { verified: true });
      await fetchCompanies();
      
      const comp = companies.find(c => c.id === companyId);
      if (comp && comp.employerId) {
        await sendSystemNotification(comp.employerId, `Your company profile ${comp.name} has been verified by the administrator!`, "status");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const approveInternship = async (internshipId: string) => {
    try {
      await updateDoc(doc(db, "internships", internshipId), { approved: true });
      await fetchInternships();

      const intern = internships.find(i => i.id === internshipId);
      const comp = companies.find(c => c.id === intern?.companyId);
      if (comp && comp.employerId && intern) {
        await sendSystemNotification(comp.employerId, `Your internship listing '${intern.title}' is approved and active!`, "status");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const removeInternship = async (internshipId: string) => {
    try {
      await deleteDoc(doc(db, "internships", internshipId));
      await fetchInternships();
    } catch (err) {
      console.error(err);
    }
  };

  // 7. Notification Helpers
  const sendSystemNotification = async (userId: string, message: string, type: AppNotification["type"] = "alert") => {
    try {
      const notif: Omit<AppNotification, "id"> = {
        userId,
        message,
        read: false,
        date: new Date().toISOString(),
        type
      };
      await addDoc(collection(db, "notifications"), notif);
      if (userId === currentUser?.id) {
        await fetchNotifications();
      }
    } catch (err) {
      console.error("sendSystemNotification error:", err);
    }
  };

  const markNotificationAsRead = async (id: string) => {
    try {
      await updateDoc(doc(db, "notifications", id), { read: true });
      await fetchNotifications();
    } catch (err) {
      console.error(err);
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

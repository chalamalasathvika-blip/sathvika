export type UserRole = "student" | "employer" | "admin";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  collegeName?: string;
  degree?: string;
  graduationYear?: string;
  skills?: string[];
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  location?: string;
  profilePicture?: string;
  resumeText?: string; // Stored resume text for AI analysis
  resumeFilename?: string;
  referralCode?: string;
  referredCount?: number;
  badges?: string[];
  points?: number;
  level?: number;
}

export interface Company {
  id: string;
  name: string;
  description: string;
  logo: string;
  location: string;
  verified: boolean;
  employerId: string; // The user id of the employer who manages this
}

export type InternshipType = "remote" | "hybrid" | "on-site";

export interface Internship {
  id: string;
  companyId: string;
  companyName: string;
  companyLogo: string;
  title: string;
  description: string;
  skillsRequired: string[];
  stipend: string;
  duration: string;
  location: string;
  deadline: string;
  type: InternshipType;
  category: string;
  openings: number;
  rating: number;
  approved: boolean;
}

export type ApplicationStatus = 
  | "Applied" 
  | "Viewed" 
  | "Shortlisted" 
  | "Interview Scheduled" 
  | "Selected" 
  | "Rejected";

export interface Application {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  internshipId: string;
  internshipTitle: string;
  companyName: string;
  companyLogo: string;
  status: ApplicationStatus;
  appliedDate: string;
  coverLetter?: string;
  resumeText?: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  message: string;
  read: boolean;
  date: string;
  type?: "alert" | "status" | "reminder";
}

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  content: string;
  date: string;
}

export interface ForumPost {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  title: string;
  content: string;
  category: "Interview Tips" | "Q&A" | "Experience Sharing" | "General";
  likes: string[]; // List of user IDs who liked
  comments: Comment[];
  date: string;
}

export interface LeaderboardUser {
  id: string;
  name: string;
  points: number;
  badges: string[];
  role: string;
}

import { db } from "../firebase";
import { doc, setDoc, getDocs, collection } from "firebase/firestore";
import { Company, Internship, ForumPost, LeaderboardUser } from "../types";

export const SEED_COMPANIES: Company[] = [
  {
    id: "comp_google",
    name: "Google",
    description: "Building a more helpful Google for everyone. Our internship programs offer students technical learning, professional growth, and mentorship.",
    logo: "https://www.gstatic.com/images/branding/product/2x/googleg_64dp.png",
    location: "Mountain View, CA",
    verified: true,
    employerId: "emp_google_admin"
  },
  {
    id: "comp_meta",
    name: "Meta",
    description: "Giving people the power to build community and bring the world closer together. Move fast and build things.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/7/7b/Meta_Platforms_Inc._logo.svg",
    location: "Menlo Park, CA",
    verified: true,
    employerId: "emp_meta_admin"
  },
  {
    id: "comp_amazon",
    name: "Amazon",
    description: "Earth's most customer-centric company. Join us as a developer, designer, or researcher to help pioneer the future of cloud computing, e-commerce, and logistics.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg",
    location: "Seattle, WA",
    verified: true,
    employerId: "emp_amazon_admin"
  },
  {
    id: "comp_figma",
    name: "Figma",
    description: "Figma is a leading web-based design tool. We support design teams globally with robust collaboration features.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/3/33/Figma-logo.svg",
    location: "San Francisco, CA",
    verified: true,
    employerId: "emp_figma_admin"
  },
  {
    id: "comp_crowdstrike",
    name: "CrowdStrike",
    description: "A global leader in cybersecurity, helping secure businesses against ever-evolving digital threats.",
    logo: "https://upload.wikimedia.org/wikipedia/commons/8/87/CrowdStrike_Logo.svg",
    location: "Austin, TX",
    verified: false,
    employerId: "emp_crowdstrike_admin"
  }
];

export const SEED_INTERNSHIPS: Internship[] = [
  {
    id: "intern_sf_eng",
    companyId: "comp_google",
    companyName: "Google",
    companyLogo: "https://www.gstatic.com/images/branding/product/2x/googleg_64dp.png",
    title: "Software Engineering Intern",
    description: "We are looking for students passionate about writing performant algorithms, working on high-performance distributed systems, and building beautiful user interfaces. You will collaborate with senior Googlers on products used by billions of people.",
    skillsRequired: ["React", "TypeScript", "Python", "Data Structures", "Algorithms"],
    stipend: "$1,500 / month",
    duration: "3 Months",
    location: "Mountain View, CA",
    deadline: "2026-08-30",
    type: "hybrid",
    category: "Software Development",
    openings: 12,
    rating: 4.9,
    approved: true
  },
  {
    id: "intern_meta_front",
    companyId: "comp_meta",
    companyName: "Meta",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/7/7b/Meta_Platforms_Inc._logo.svg",
    title: "Frontend Engineering Intern",
    description: "Build immersive visual interfaces and interactions. You will work within Meta engineering teams to integrate user feedback loops, deploy modular components, and optimize application speeds on products like Instagram, Quest, and Facebook.",
    skillsRequired: ["React", "Tailwind CSS", "JavaScript", "HTML/CSS", "Next.js"],
    stipend: "$1,200 / month",
    duration: "6 Months",
    location: "Menlo Park, CA",
    deadline: "2026-09-15",
    type: "remote",
    category: "Software Development",
    openings: 5,
    rating: 4.8,
    approved: true
  },
  {
    id: "intern_amazon_data",
    companyId: "comp_amazon",
    companyName: "Amazon",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg",
    title: "Data Science Intern",
    description: "Analyze giant data streams using advanced machine learning pipelines. Build prediction models, create data dashboards, and present statistics to senior business stakeholders.",
    skillsRequired: ["Python", "SQL", "Machine Learning", "Pandas", "PowerBI"],
    stipend: "$1,400 / month",
    duration: "4 Months",
    location: "Seattle, WA",
    deadline: "2026-07-25",
    type: "on-site",
    category: "Data Science",
    openings: 8,
    rating: 4.7,
    approved: true
  },
  {
    id: "intern_figma_design",
    companyId: "comp_figma",
    companyName: "Figma",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/3/33/Figma-logo.svg",
    title: "UI/UX Design Intern",
    description: "Work side-by-side with designers and product managers to map detailed customer journeys, design wireframes, compile brand kits, and run prototyping experiments.",
    skillsRequired: ["Figma", "UI Design", "User Research", "Wireframing", "Prototyping"],
    stipend: "$900 / month",
    duration: "3 Months",
    location: "San Francisco, CA",
    deadline: "2026-08-10",
    type: "remote",
    category: "UI/UX Design",
    openings: 3,
    rating: 4.6,
    approved: true
  },
  {
    id: "intern_cs_security",
    companyId: "comp_crowdstrike",
    companyName: "CrowdStrike",
    companyLogo: "https://upload.wikimedia.org/wikipedia/commons/8/87/CrowdStrike_Logo.svg",
    title: "Cybersecurity Analyst Intern",
    description: "Monitor cloud assets and endpoint telemetry to prevent unauthorized network penetration. You will research recent cyber attack vectors, write custom incident response code, and inspect network logs.",
    skillsRequired: ["Network Security", "Linux", "Python", "Cybersecurity", "Bash"],
    stipend: "$1,300 / month",
    duration: "6 Months",
    location: "Austin, TX",
    deadline: "2026-08-05",
    type: "on-site",
    category: "Cybersecurity",
    openings: 2,
    rating: 4.4,
    approved: false
  }
];

export const SEED_POSTS: ForumPost[] = [
  {
    id: "post_interview_google",
    authorId: "user_seed_1",
    authorName: "Alex Mercer",
    authorRole: "student",
    title: "My Google SWE Intern Interview Experience 2026",
    content: "Just finished my final round interviews for Google SWE Intern position! Here are some key tips:\n1. Focus heavily on graphs, trees, and dynamic programming.\n2. Speak out loud during technical solving. They value collaboration over silence!\n3. Ask clarifying questions before coding.",
    category: "Interview Tips",
    likes: ["user_seed_2", "user_seed_3"],
    comments: [
      {
        id: "comment_1",
        authorId: "user_seed_2",
        authorName: "Sarah Connor",
        authorRole: "student",
        content: "Super helpful Alex! Did they ask any system design questions?",
        date: "2026-06-22"
      },
      {
        id: "comment_2",
        authorId: "user_seed_1",
        authorName: "Alex Mercer",
        authorRole: "student",
        content: "No, mostly data structures and space-time complexity analysis!",
        date: "2026-06-23"
      }
    ],
    date: "2026-06-21"
  },
  {
    id: "post_figma_intern",
    authorId: "user_seed_3",
    authorName: "David Kim",
    authorRole: "student",
    title: "How I landed a Figma UI/UX Design Intern Offer",
    content: "Landing a UI/UX offer is all about your portfolio. I built an interactive case study focused on resolving complex accessibility loops. Don't just show static final mockups—show your wireframes, user testing feedback, and explain why you made every design decision!",
    category: "Experience Sharing",
    likes: ["user_seed_1"],
    comments: [],
    date: "2026-06-19"
  }
];

export const SEED_LEADERBOARD: LeaderboardUser[] = [
  { id: "leader_1", name: "Alex Mercer", points: 850, badges: ["Fast Learner", "Referral Champion", "Resume Verified"], role: "student" },
  { id: "leader_2", name: "Sarah Connor", points: 720, badges: ["Fast Learner", "Active Contributor"], role: "student" },
  { id: "leader_3", name: "David Kim", points: 640, badges: ["Active Contributor", "Resume Verified"], role: "student" },
  { id: "leader_4", name: "Emily Watson", points: 420, badges: ["Referral Champion"], role: "student" }
];

export async function seedDatabase() {
  try {
    // 1. Seed Companies
    for (const company of SEED_COMPANIES) {
      await setDoc(doc(db, "companies", company.id), company);
    }
    // 2. Seed Internships
    for (const internship of SEED_INTERNSHIPS) {
      await setDoc(doc(db, "internships", internship.id), internship);
    }
    // 3. Seed Posts
    for (const post of SEED_POSTS) {
      await setDoc(doc(db, "forum_posts", post.id), post);
    }
    // 4. Seed Leaderboard
    for (const leader of SEED_LEADERBOARD) {
      await setDoc(doc(db, "leaderboard", leader.id), leader);
    }
    console.log("Database seeded successfully with initial mock records!");
    return true;
  } catch (err) {
    console.error("Error seeding database: ", err);
    return false;
  }
}

import { UserProfile } from "@/types";

export const SAMPLE_PROFILES: { label: string; badge: string; profile: UserProfile }[] = [
  {
    label: "Aarav Mehta — IIT Madras CS & AI Systems",
    badge: "AI / Full-Stack",
    profile: {
      fullName: "Aarav Mehta",
      email: "aarav.mehta.demo@example.com",
      currentRoleOrDegree: "B.Tech Computer Science, IIT Madras (2025)",
      targetRole: "Founding / Applied AI Engineer",
      preferredCity: "Bengaluru",
      preferredSectors: ["AI & Agents", "DevTools & SaaS", "Fintech"],
      education: ["IIT Madras (B.Tech Computer Science)"],
      pastCompanies: ["Hasura", "AI4Bharat (IIT Madras)"],
      skills: [
        "TypeScript",
        "Python",
        "Next.js",
        "React",
        "AI Agents",
        "RAG",
        "PyTorch",
        "Node.js",
        "PostgreSQL",
      ],
      interests: ["AI Agents", "DevTools", "Indic NLP", "Open Source"],
      notableProject:
        "Built an open-source multi-agent code review & browser automation runner with sub-400ms streaming evals (1.4k GitHub stars)",
      whyStartups:
        "Want to work closely with technical founders shipping zero-to-one developer and AI products out of India for global users.",
      cvFileName: "Aarav_Mehta_IITM_Resume.pdf",
    },
  },
  {
    label: "Diya Nair — BITS Pilani Product & Fintech",
    badge: "Product / Founder's Office",
    profile: {
      fullName: "Diya Nair",
      email: "diya.nair.demo@example.com",
      currentRoleOrDegree: "B.E. + M.Sc. Economics, BITS Pilani (2024)",
      targetRole: "Product Manager / Founder's Office",
      preferredCity: "Bengaluru",
      preferredSectors: ["Fintech", "SpaceTech & DeepTech", "Consumer Tech"],
      education: ["BITS Pilani (B.E. + M.Sc. Economics)"],
      pastCompanies: ["Flipkart", "Razorpay"],
      skills: [
        "Product Management",
        "SQL",
        "Python",
        "GTM",
        "Growth",
        "Fintech APIs",
        "UI/UX",
        "Figma",
      ],
      interests: ["Consumer Fintech", "India Stack", "SpaceTech", "Product Strategy"],
      notableProject:
        "Led an Account Aggregator onboarding redesign at Razorpay that lifted SMB KYC completion by 18%",
      whyStartups:
        "Excited by small, high-ownership teams building category-defining fintech and deep-tech products from India.",
      cvFileName: "Diya_Nair_BITS_Product_CV.pdf",
    },
  },
];

export const EMPTY_PROFILE: UserProfile = {
  fullName: "",
  email: "",
  currentRoleOrDegree: "",
  targetRole: "Founding / Product Engineer",
  preferredCity: "Bengaluru",
  preferredSectors: ["AI & Agents", "DevTools & SaaS"],
  education: [],
  pastCompanies: [],
  skills: [],
  interests: [],
  notableProject: "",
  whyStartups: "",
};

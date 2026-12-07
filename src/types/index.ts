export type Sector =
  | "AI & Agents"
  | "DevTools & SaaS"
  | "Fintech"
  | "SpaceTech & DeepTech"
  | "Climate & EV"
  | "Consumer Tech";

export type Stage =
  | "Pre-Seed / YC"
  | "Seed"
  | "Series A"
  | "Series B"
  | "Series C+";

export interface Startup {
  id: string;
  name: string;
  domain: string;
  website: string;
  hqCity: string;
  sector: Sector;
  stage: Stage;
  funding: string;
  foundedYear: number;
  oneLiner: string;
  description: string;
  recentMilestone: string;
  whyWorkHere: string;
  techAndRoles: string[];
  tags: string[];
  expectedEmailPattern: "{first}@{domain}" | "{first}.{last}@{domain}" | "{f}{last}@{domain}";
}

export interface Founder {
  id: string;
  startupId: string;
  name: string;
  firstName: string;
  lastName: string;
  role: string;
  education: string[];
  institutions: string[];
  pastCompanies: string[];
  experienceSummary: string;
  interests: string[];
  location: string;
  linkedinUrl: string;
  inferredEmail: string;
}

export interface UserProfile {
  fullName: string;
  email: string;
  currentRoleOrDegree: string;
  targetRole: string;
  preferredCity: string;
  preferredSectors: Sector[];
  education: string[];
  pastCompanies: string[];
  skills: string[];
  interests: string[];
  notableProject: string;
  whyStartups: string;
  rawCvText?: string;
  cvFileName?: string;
}

export interface ScoreBreakdown {
  education: number; // max 28
  pastCompanies: number; // max 18
  sectorInterest: number; // max 24
  skillsTfIdf: number; // max 20
  locationStage: number; // max 10
}

export interface MatchHook {
  category: "Education" | "Company" | "Sector" | "Skills" | "Location";
  label: string;
  detail: string;
}

export interface RankedFounderMatch {
  founder: Founder;
  startup: Startup;
  totalScore: number;
  breakdown: ScoreBreakdown;
  hooks: MatchHook[];
  relevanceSummary: string;
}

export interface EmailCandidate {
  email: string;
  pattern: string;
  confidence: "High" | "Medium" | "Low";
  rationale: string;
}

export interface EmailVerificationResult {
  domain: string;
  hasMx: boolean;
  mxRecords: { exchange: string; priority: number }[];
  mailProvider: string;
  hasSpf: boolean;
  hasDmarc: boolean;
  catchAllRisk: "Low" | "Moderate" | "Unknown (SMTP Port 25 blocked locally)";
  verificationScore: number;
  candidates: EmailCandidate[];
  checkedAt: string;
  error?: string;
}

export type EmailTone = "shared_hook" | "builder_technical" | "direct_concise";

export interface FactGrounding {
  claim: string;
  sourceType: "CV Fact" | "Founder Profile" | "Startup Milestone";
  sourceDetail: string;
}

export interface GeneratedEmail {
  subject: string;
  body: string;
  tone: EmailTone;
  wordCount: number;
  grounding: FactGrounding[];
  usedOllama?: boolean;
}

export type OutreachStatus =
  | "Drafted"
  | "Test Sent"
  | "Follow-up Due"
  | "Replied"
  | "Coffee Chat Booked"
  | "Skipped";

export interface OutreachRecord {
  founderId: string;
  startupId: string;
  founderName: string;
  startupName: string;
  inferredEmail: string;
  subject: string;
  body: string;
  status: OutreachStatus;
  notes: string;
  updatedAt: string;
  testSentAt?: string;
  testSentTo?: string;
  previewUrl?: string;
  followUpDay?: number;
}

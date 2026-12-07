import { Sector, UserProfile } from "@/types";

const KNOWN_INSTITUTIONS: { pattern: RegExp; label: string }[] = [
  { pattern: /\b(iit\s*bombay|indian institute of technology\s*,?\s*bombay|iitb)\b/i, label: "IIT Bombay" },
  { pattern: /\b(iit\s*delhi|indian institute of technology\s*,?\s*delhi|iitd)\b/i, label: "IIT Delhi" },
  { pattern: /\b(iit\s*madras|indian institute of technology\s*,?\s*madras|iitm)\b/i, label: "IIT Madras" },
  { pattern: /\b(iit\s*kanpur|indian institute of technology\s*,?\s*kanpur|iitk)\b/i, label: "IIT Kanpur" },
  { pattern: /\b(iit\s*kharagpur|indian institute of technology\s*,?\s*kharagpur|iitkgp)\b/i, label: "IIT Kharagpur" },
  { pattern: /\b(iit\s*roorkee|indian institute of technology\s*,?\s*roorkee|iitr)\b/i, label: "IIT Roorkee" },
  { pattern: /\b(iit\s*guwahati|indian institute of technology\s*,?\s*guwahati|iitg)\b/i, label: "IIT Guwahati" },
  { pattern: /\b(iit\s*hyderabad|iith)\b/i, label: "IIT Hyderabad" },
  { pattern: /\b(bits\s*pilani|birla institute of technology and science|bits\s*goa|bits\s*hyderabad)\b/i, label: "BITS Pilani" },
  { pattern: /\b(iiit\s*hyderabad|iiith|international institute of information technology\s*,?\s*hyderabad)\b/i, label: "IIIT Hyderabad" },
  { pattern: /\b(iiit\s*vadodara|iiitv|indian institute of information technology\s*,?\s*vadodara)\b/i, label: "IIIT Vadodara" },
  { pattern: /\b(iiit\s*bangalore|iiitb)\b/i, label: "IIIT Bangalore" },
  { pattern: /\b(iiit\s*[a-z]+|indian institute of information technology\s+[a-z]+)\b/i, label: "IIIT" },
  { pattern: /\b(nit\s*trichy|nit\s*surathkal|nit\s*warangal|national institute of technology)\b/i, label: "NIT" },
  { pattern: /\b(iim\s*ahmedabad|iima)\b/i, label: "IIM Ahmedabad" },
  { pattern: /\b(iim\s*bangalore|iimb)\b/i, label: "IIM Bangalore" },
  { pattern: /\b(iim\s*calcutta|iimc)\b/i, label: "IIM Calcutta" },
  { pattern: /\b(indian school of business|isb)\b/i, label: "ISB" },
  { pattern: /\b(stanford university|stanford gsb|stanford)\b/i, label: "Stanford University" },
  { pattern: /\b(carnegie mellon|cmu)\b/i, label: "Carnegie Mellon University" },
  { pattern: /\b(georgia tech|georgia institute of technology)\b/i, label: "Georgia Tech" },
  { pattern: /\b(harvard|oxford)\b/i, label: "Harvard / Oxford" },
  { pattern: /\b(pes university|pesit)\b/i, label: "PES University" },
  { pattern: /\b(dtu|delhi technological university|nsut|nsit)\b/i, label: "DTU / NSUT" },
  { pattern: /\b(vit|vellore institute of technology)\b/i, label: "VIT" },
  { pattern: /\b(manipal|mit manipal)\b/i, label: "Manipal Institute of Technology" },
  { pattern: /\b(srcc|st\.?\s*stephen|delhi university|lsr)\b/i, label: "Delhi University" },
];

const KNOWN_COMPANIES: string[] = [
  "Google",
  "Microsoft",
  "Amazon",
  "Flipkart",
  "Razorpay",
  "CRED",
  "Zerodha",
  "Swiggy",
  "Zomato",
  "Ather Energy",
  "Freshworks",
  "Postman",
  "BrowserStack",
  "Hasura",
  "Coinbase",
  "Atlassian",
  "Uber",
  "Stripe",
  "Goldman Sachs",
  "McKinsey",
  "BCG",
  "Bain",
  "ISRO",
  "Rubrik",
  "Nutanix",
  "Pine Labs",
  "PhonePe",
  "Meesho",
  "Groww",
  "Ola",
  "Sprinklr",
  "Zoho",
  "DeShaw",
  "D. E. Shaw",
  "Tower Research",
  "AI4Bharat",
];

const KNOWN_SKILLS: string[] = [
  "Python",
  "TypeScript",
  "JavaScript",
  "React.js",
  "React",
  "Next.js",
  "Redux Toolkit",
  "Tailwind CSS",
  "Node.js",
  "Express.js",
  "Flask",
  "PyTorch",
  "TensorFlow",
  "Machine Learning",
  "LLM",
  "AI Agents",
  "RAG",
  "NLP",
  "Speech AI",
  "Computer Vision",
  "Go",
  "Rust",
  "Java",
  "C++",
  "C",
  "SQL",
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "NeonDB",
  "Redis",
  "Drizzle ORM",
  "Zod",
  "JWT",
  "RBAC",
  "Docker",
  "Kubernetes",
  "AWS",
  "GCP",
  "GraphQL",
  "REST APIs",
  "Postman",
  "Monaco Editor",
  "Distributed Systems",
  "Data Engineering",
  "Product Management",
  "Product Design",
  "UI/UX",
  "Growth",
  "GTM",
  "Developer Relations",
  "Open Source",
  "Embedded Systems",
  "Firmware",
  "React Native",
  "FastAPI",
  "Spring Boot",
  "Cloud Security",
  "Figma",
];

const SECTOR_KEYWORDS: { sector: Sector; keywords: RegExp }[] = [
  {
    sector: "AI & Agents",
    keywords: /\b(ai|llm|agent|rag|nlp|speech|voice|pytorch|ml|machine learning|deep learning|generative)\b/i,
  },
  {
    sector: "DevTools & SaaS",
    keywords: /\b(saas|devtools|sdk|api|open source|b2b|gtm|cloud|security|compliance|developer|observability)\b/i,
  },
  {
    sector: "Fintech",
    keywords: /\b(fintech|upi|payments|credit|lending|insurance|banking|account aggregator|risk|trading)\b/i,
  },
  {
    sector: "SpaceTech & DeepTech",
    keywords: /\b(space|satellite|aerospace|rocket|robotics|embedded|optics|geospatial|isro|deeptech)\b/i,
  },
  {
    sector: "Climate & EV",
    keywords: /\b(ev|electric vehicle|battery|climate|energy|charging|bms|thermal|sustainability)\b/i,
  },
  {
    sector: "Consumer Tech",
    keywords: /\b(consumer|d2c|wearable|mobile app|social|health|fitness|travel|growth marketing)\b/i,
  },
];

function uniqueStrings(items: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of items) {
    const clean = item.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }
  return result;
}

function extractName(text: string): string {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 1 && l.length < 60);

  for (const line of lines.slice(0, 6)) {
    if (
      /@|http|linkedin|github|phone|\+91|\d{5}|resume|curriculum/i.test(line)
    ) {
      continue;
    }
    const words = line.split(/\s+/);
    if (words.length >= 2 && words.length <= 4 && /^[a-zA-Z.\-'\s]+$/.test(line)) {
      return line;
    }
  }
  return "";
}

function extractSectionLines(text: string, headerRegex: RegExp): string[] {
  const lines = text.split(/\r?\n/).map((l) => l.trim());
  const collected: string[] = [];
  let inSection = false;
  const anyHeader =
    /^(education|experience|work experience|internships|projects|skills|technical skills|interests|summary|achievements|publications)\b/i;

  for (const line of lines) {
    if (!line) continue;
    if (headerRegex.test(line) && line.length < 40) {
      inSection = true;
      continue;
    }
    if (inSection && anyHeader.test(line) && line.length < 40) {
      break;
    }
    if (inSection) {
      collected.push(line);
      if (collected.length >= 8) break;
    }
  }
  return collected;
}

export function extractFactsFromCvText(
  rawText: string,
  fileName?: string
): Partial<UserProfile> {
  const text = rawText.replace(/\u0000/g, " ").trim();
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const fullName = extractName(text);

  // Education extraction
  const educationMatches: string[] = [];
  for (const inst of KNOWN_INSTITUTIONS) {
    if (inst.pattern.test(text)) {
      if (inst.label === "IIIT" && educationMatches.some((e) => e.startsWith("IIIT"))) {
        continue;
      }
      educationMatches.push(inst.label);
    }
  }
  if (educationMatches.length === 0) {
    const eduLines = extractSectionLines(text, /^education\b/i);
    for (const line of eduLines) {
      if (/(b\.?tech|m\.?tech|b\.?e\.?|mba|b\.?sc|m\.?s\.?|phd|university|institute|college)/i.test(line)) {
        if (line.length <= 95 && educationMatches.length < 3) {
          educationMatches.push(line.replace(/^[•\-*]\s*/, ""));
        }
      }
    }
  }

  // Past companies extraction
  const companyMatches: string[] = [];
  for (const company of KNOWN_COMPANIES) {
    const escaped = company.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`\\b${escaped}\\b`, "i").test(text)) {
      companyMatches.push(company);
    }
  }
  // Also catch "Intern at X" / "Engineer at X" / "Worked at X"
  const atCompanyRegex =
    /\b(?:intern|engineer|developer|analyst|manager|associate|fellow|lead)\s+(?:at|@)\s+([A-Z][A-Za-z0-9.&\- ]{2,35})/g;
  let match: RegExpExecArray | null;
  while ((match = atCompanyRegex.exec(text)) !== null) {
    const candidate = match[1].split(/[,\n(|•]/)[0].trim();
    if (candidate.length >= 2 && candidate.length <= 35) {
      companyMatches.push(candidate);
    }
  }
  // Catch standalone company line directly above an Experience role line (e.g., "Edgenius Skillfied Mentor Pvt. Ltd.\nFull Stack Developer Intern")
  const expLines = extractSectionLines(text, /^(experience|work experience|internships)\b/i);
  for (let i = 0; i < expLines.length; i++) {
    const line = expLines[i];
    if (/(pvt\.?\s*ltd\.?|private limited|technologies|labs|inc\.?|corp\.?)/i.test(line)) {
      const cleanComp = line.replace(/\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b.*$/i, "").trim();
      if (cleanComp.length >= 3 && cleanComp.length <= 50) {
        companyMatches.push(cleanComp);
      }
    }
  }

  // Skills extraction
  const skillMatches: string[] = [];
  for (const skill of KNOWN_SKILLS) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`(?:^|[^a-zA-Z0-9])${escaped}(?:$|[^a-zA-Z0-9])`, "i").test(text)) {
      skillMatches.push(skill);
    }
  }

  // Sector & interests extraction
  const detectedSectors: Sector[] = [];
  const interests: string[] = [];
  for (const item of SECTOR_KEYWORDS) {
    if (item.keywords.test(text)) {
      detectedSectors.push(item.sector);
      interests.push(item.sector);
    }
  }

  // Notable project line
  const projectLines = extractSectionLines(text, /^projects?\b/i);
  const notableProject =
    projectLines
      .find((l) => l.length > 20)
      ?.replace(/^[•\-*]\s*/, "")
      .slice(0, 180) ?? "";

  // City heuristic
  let preferredCity = "Bengaluru";
  if (/\bmumbai\b/i.test(text)) preferredCity = "Mumbai";
  else if (/\bhyderabad\b/i.test(text)) preferredCity = "Hyderabad";
  else if (/\bchennai\b/i.test(text)) preferredCity = "Chennai";
  else if (/\bpune\b/i.test(text)) preferredCity = "Pune";
  else if (/\b(delhi|gurugram|gurgaon|noida)\b/i.test(text)) preferredCity = "Delhi-NCR";

  // Target role heuristic
  let targetRole = "Founding / Product Engineer";
  if (/\b(product manager|apm|product management)\b/i.test(text)) {
    targetRole = "Product Manager / Founder's Office";
  } else if (/\b(ml|machine learning|ai|nlp|research|pytorch)\b/i.test(text)) {
    targetRole = "Applied AI / ML Engineer";
  } else if (/\b(growth|gtm|marketing|sales|operations|strategy)\b/i.test(text)) {
    targetRole = "Growth / Founder's Office";
  }

  return {
    fullName,
    email: emailMatch ? emailMatch[0] : "",
    targetRole,
    preferredCity,
    preferredSectors: detectedSectors.length > 0 ? detectedSectors.slice(0, 3) : ["AI & Agents", "DevTools & SaaS"],
    education: uniqueStrings(educationMatches).slice(0, 5),
    pastCompanies: uniqueStrings(companyMatches).slice(0, 6),
    skills: uniqueStrings(skillMatches).slice(0, 14),
    interests: uniqueStrings(interests).slice(0, 6),
    notableProject,
    rawCvText: text.slice(0, 12000),
    cvFileName: fileName,
  };
}

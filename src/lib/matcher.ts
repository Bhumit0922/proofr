import { FOUNDERS, STARTUPS_BY_ID } from "@/data/startups";
import {
  Founder,
  MatchHook,
  RankedFounderMatch,
  ScoreBreakdown,
  Startup,
  UserProfile,
} from "@/types";

const INSTITUTION_ALIASES: Record<string, string[]> = {
  "iit madras": ["iit madras", "iitm", "madras"],
  "iit bombay": ["iit bombay", "iitb", "bombay"],
  "iit delhi": ["iit delhi", "iitd", "delhi"],
  "iit kanpur": ["iit kanpur", "iitk", "kanpur"],
  "iit kharagpur": ["iit kharagpur", "iitkgp", "kharagpur"],
  "iit roorkee": ["iit roorkee", "iitr", "roorkee"],
  "iit guwahati": ["iit guwahati", "iitg", "guwahati"],
  "bits pilani": ["bits pilani", "bits", "pilani"],
  "iiit hyderabad": ["iiit hyderabad", "iiith"],
  stanford: ["stanford", "stanford gsb"],
  isb: ["isb", "indian school of business"],
  "iim bangalore": ["iim bangalore", "iimb"],
  "pes university": ["pes university", "pes"],
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+.#/\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2);
}

function buildTfVector(tokens: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const t of tokens) {
    counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  const total = tokens.length || 1;
  for (const [k, v] of counts.entries()) {
    counts.set(k, v / total);
  }
  return counts;
}

function cosineSimilarity(a: Map<string, number>, b: Map<string, number>): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (const [k, va] of a.entries()) {
    normA += va * va;
    const vb = b.get(k);
    if (vb) dot += va * vb;
  }
  for (const vb of b.values()) {
    normB += vb * vb;
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function normalizeText(items: string[]): string {
  return items.join(" ").toLowerCase();
}

function matchEducation(
  user: UserProfile,
  founder: Founder
): { score: number; hook?: MatchHook } {
  const userEduText = normalizeText([
    ...user.education,
    user.currentRoleOrDegree,
    user.rawCvText ?? "",
  ]);

  // 1. Exact alma mater match
  for (const inst of founder.institutions) {
    const aliases = INSTITUTION_ALIASES[inst] ?? [inst];
    for (const alias of aliases) {
      if (alias.length >= 3 && userEduText.includes(alias)) {
        const displayInst =
          founder.education[0]?.split("(")[0].trim() || inst.toUpperCase();
        return {
          score: 28,
          hook: {
            category: "Education",
            label: `Shared Alma Mater (${displayInst})`,
            detail: `Both connected to ${displayInst} — strongest warm-intro signal in Indian startup outreach.`,
          },
        };
      }
    }
  }

  // 2. Peer network / ecosystem match (e.g., both IIT / BITS / IIIT / IIM)
  const userIsIIT = /\biit\b|\biit[bdkmrg]\b/i.test(userEduText);
  const founderIsIIT = founder.institutions.some((i) => i.startsWith("iit"));
  if (userIsIIT && founderIsIIT) {
    return {
      score: 16,
      hook: {
        category: "Education",
        label: "IIT Alumni Network",
        detail: `Fellow IITian connection (${founder.education[0]}).`,
      },
    };
  }

  const userIsPremier =
    /\b(bits|iiit|nit|iim|isb|stanford|harvard|oxford|cmu)\b/i.test(userEduText);
  const founderIsPremier = founder.institutions.some((i) =>
    /(bits|iiit|iim|isb|stanford|harvard|oxford|cmu|georgia)/i.test(i)
  );
  const userIsIIIT = /\biiit\b/i.test(userEduText);
  const founderIsIIIT = founder.institutions.some((i) => i.startsWith("iiit"));
  if (userIsIIIT && founderIsIIIT) {
    return {
      score: 18,
      hook: {
        category: "Education",
        label: "IIIT Alumni Network",
        detail: `Fellow IIIT engineering background (${founder.education[0]}).`,
      },
    };
  }
  if (userIsPremier && founderIsPremier) {
    return {
      score: 10,
      hook: {
        category: "Education",
        label: "Peer Engineering / B-School Network",
        detail: `Shared technical/founder ecosystem (${founder.education[0]}).`,
      },
    };
  }

  return { score: 4 };
}

function matchPastCompanies(
  user: UserProfile,
  founder: Founder
): { score: number; hook?: MatchHook } {
  const userCompanyTokens = new Set(
    user.pastCompanies.map((c) => c.toLowerCase().trim()).filter(Boolean)
  );
  const userFull = normalizeText([
    ...user.pastCompanies,
    user.rawCvText ?? "",
  ]);

  for (const company of founder.pastCompanies) {
    const clean = company.split("(")[0].trim().toLowerCase();
    if (clean.length < 3) continue;
    if (userCompanyTokens.has(clean) || userFull.includes(clean)) {
      return {
        score: 18,
        hook: {
          category: "Company",
          label: `Shared Past Org (${company.split("(")[0].trim()})`,
          detail: `Overlap around ${company} creates immediate operator trust.`,
        },
      };
    }
  }

  // High-growth startup / big-tech operator signal
  if (user.pastCompanies.length > 0 && founder.pastCompanies.length > 0) {
    return { score: 7 };
  }
  return { score: 3 };
}

function matchSectorAndInterests(
  user: UserProfile,
  founder: Founder,
  startup: Startup
): { score: number; hook?: MatchHook } {
  let score = 0;
  const preferredMatch = user.preferredSectors.includes(startup.sector);
  if (preferredMatch) score += 14;

  const userInterestSet = new Set(
    [...user.interests, ...user.preferredSectors].map((s) => s.toLowerCase())
  );
  const matchedInterests: string[] = [];

  for (const item of [...founder.interests, ...startup.tags]) {
    const low = item.toLowerCase();
    for (const u of userInterestSet) {
      if (low.includes(u) || u.includes(low) || low.split(" ").some((w) => w.length > 3 && u.includes(w))) {
        matchedInterests.push(item);
        break;
      }
    }
  }

  if (matchedInterests.length > 0) {
    score = Math.min(24, score + 10);
    return {
      score,
      hook: {
        category: "Sector",
        label: `${startup.sector} Alignment`,
        detail: `Matches your focus on ${[...new Set(matchedInterests)].slice(0, 2).join(" & ")}.`,
      },
    };
  }

  if (preferredMatch) {
    return {
      score,
      hook: {
        category: "Sector",
        label: `Target Sector: ${startup.sector}`,
        detail: `Aligns with your stated interest in ${startup.sector}.`,
      },
    };
  }

  return { score: 6 };
}

function matchSkillsTfIdf(
  user: UserProfile,
  founder: Founder,
  startup: Startup
): { score: number; hook?: MatchHook } {
  const userTokens = tokenize(
    [
      ...user.skills,
      user.targetRole,
      user.notableProject,
      user.whyStartups,
      ...(user.interests ?? []),
    ].join(" ")
  );
  const targetTokens = tokenize(
    [
      ...startup.techAndRoles,
      ...startup.tags,
      startup.oneLiner,
      startup.description,
      founder.experienceSummary,
      ...founder.interests,
    ].join(" ")
  );

  const sim = cosineSimilarity(
    buildTfVector(userTokens),
    buildTfVector(targetTokens)
  );

  // Direct skill overlaps
  const userSkillsLower = user.skills.map((s) => s.toLowerCase());
  const overlappingSkills = startup.techAndRoles.filter((req) =>
    userSkillsLower.some(
      (us) =>
        req.toLowerCase().includes(us) || us.includes(req.toLowerCase())
    )
  );

  const overlapBonus = Math.min(10, overlappingSkills.length * 3.5);
  const simPoints = Math.min(10, Math.round(sim * 38));
  const score = Math.min(20, Math.round(overlapBonus + simPoints + 2));

  if (overlappingSkills.length > 0) {
    return {
      score,
      hook: {
        category: "Skills",
        label: `Skill Match (${overlappingSkills.slice(0, 2).join(", ")})`,
        detail: `Your background in ${overlappingSkills.slice(0, 3).join(", ")} maps directly to ${startup.name}'s stack.`,
      },
    };
  }

  return { score };
}

function matchLocationAndStage(
  user: UserProfile,
  startup: Startup
): { score: number; hook?: MatchHook } {
  const pref = user.preferredCity.toLowerCase().trim();
  const hq = startup.hqCity.toLowerCase();

  if (!pref || pref === "any" || pref === "remote") {
    return { score: 8 };
  }

  if (hq.includes(pref)) {
    return {
      score: 10,
      hook: {
        category: "Location",
        label: `Based in ${startup.hqCity}`,
        detail: `Matches your preferred hub (${user.preferredCity}).`,
      },
    };
  }

  return { score: 4 };
}

export function rankFoundersForUser(user: UserProfile): RankedFounderMatch[] {
  const results: RankedFounderMatch[] = FOUNDERS.map((founder) => {
    const startup = STARTUPS_BY_ID[founder.startupId];
    const edu = matchEducation(user, founder);
    const comp = matchPastCompanies(user, founder);
    const sec = matchSectorAndInterests(user, founder, startup);
    const skl = matchSkillsTfIdf(user, founder, startup);
    const loc = matchLocationAndStage(user, startup);

    const breakdown: ScoreBreakdown = {
      education: edu.score,
      pastCompanies: comp.score,
      sectorInterest: sec.score,
      skillsTfIdf: skl.score,
      locationStage: loc.score,
    };

    const totalScore = Math.min(
      99,
      breakdown.education +
        breakdown.pastCompanies +
        breakdown.sectorInterest +
        breakdown.skillsTfIdf +
        breakdown.locationStage
    );

    const hooks = [edu.hook, comp.hook, sec.hook, skl.hook, loc.hook].filter(
      (h): h is MatchHook => Boolean(h)
    );

    const topReasonParts = hooks.slice(0, 2).map((h) => h.label);
    const relevanceSummary =
      topReasonParts.length > 0
        ? `${topReasonParts.join(" + ")} — ${startup.oneLiner}`
        : `${startup.sector} builder at ${startup.name}: ${startup.oneLiner}`;

    return {
      founder,
      startup,
      totalScore,
      breakdown,
      hooks,
      relevanceSummary,
    };
  });

  return results.sort((a, b) => b.totalScore - a.totalScore);
}

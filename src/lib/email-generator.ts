import {
  EmailTone,
  FactGrounding,
  GeneratedEmail,
  RankedFounderMatch,
  UserProfile,
} from "@/types";

export function generateFactGroundedEmail(
  user: UserProfile,
  match: RankedFounderMatch,
  tone: EmailTone = "shared_hook"
): GeneratedEmail {
  const { founder, startup, hooks } = match;
  const senderName = user.fullName?.trim() || "Aarav Mehta";
  const senderEdu = user.education[0] || user.currentRoleOrDegree || "engineering";
  const topSkills =
    user.skills.slice(0, 3).join(", ") || "full-stack and AI systems";
  const projectHook =
    user.notableProject?.trim() ||
    `built production systems using ${user.skills.slice(0, 2).join(" & ") || "TypeScript and Python"}`;
  const targetRole = user.targetRole?.trim() || "product & engineering";

  const eduHook = hooks.find((h) => h.category === "Education");
  const companyHook = hooks.find((h) => h.category === "Company");
  const skillHook = hooks.find((h) => h.category === "Skills");

  let connectionLine = "";
  const grounding: FactGrounding[] = [];

  if (eduHook) {
    connectionLine = `As a fellow ${eduHook.label.replace("Shared Alma Mater (", "").replace(")", "")} connection, I've been following ${startup.name}'s work closely.`;
    grounding.push({
      claim: eduHook.label,
      sourceType: "Founder Profile",
      sourceDetail: `${founder.name}: ${founder.education.join(", ")}`,
    });
  } else if (companyHook) {
    connectionLine = `Having crossed paths in the ${companyHook.label.replace("Shared Past Org (", "").replace(")", "")} ecosystem, I've been closely tracking ${startup.name}.`;
    grounding.push({
      claim: companyHook.label,
      sourceType: "Founder Profile",
      sourceDetail: `${founder.name}: ${founder.pastCompanies.join(", ")}`,
    });
  } else {
    connectionLine = `I've been tracking ${startup.name}'s trajectory in ${startup.sector} from ${startup.hqCity}.`;
  }

  grounding.push({
    claim: startup.recentMilestone,
    sourceType: "Startup Milestone",
    sourceDetail: `${startup.name} (${startup.funding})`,
  });

  grounding.push({
    claim: projectHook,
    sourceType: "CV Fact",
    sourceDetail: `Extracted from ${user.cvFileName || "User Profile"} (${topSkills})`,
  });

  let subject = "";
  let body = "";

  if (tone === "shared_hook") {
    const hookTag = eduHook
      ? eduHook.label.split("(")[0].trim()
      : skillHook
      ? skillHook.label
      : startup.sector;
    subject = `${hookTag} -> ${startup.name} (${targetRole})`;
    body = `Hi ${founder.firstName},

${connectionLine} Congrats on how ${startup.name} has ${lowercaseFirst(startup.recentMilestone)}

I'm ${senderName} (${senderEdu}), working with ${topSkills}. Most recently, I ${lowercaseFirst(ensureNoTrailingPeriod(projectHook))}.

I'd love to contribute on the ${targetRole} side as you scale — open to a quick 10-minute chat next week?

Best,
${senderName}`;
  } else if (tone === "builder_technical") {
    subject = `Built with ${user.skills[0] || startup.techAndRoles[0]} — quick note on ${startup.name}`;
    body = `Hi ${founder.firstName},

Really admire how ${startup.name} is tackling ${lowercaseFirst(ensureNoTrailingPeriod(startup.oneLiner))} Especially impressive seeing your team ${lowercaseFirst(startup.recentMilestone)}

My background is in ${topSkills} (${senderEdu}), and I recently ${lowercaseFirst(ensureNoTrailingPeriod(projectHook))}.

If you're hiring high-agency builders for ${targetRole}, I'd love to share a quick 2-minute teardown/idea for ${startup.name} or hop on a brief call.

Cheers,
${senderName}`;
  } else {
    subject = `Quick question — ${targetRole} at ${startup.name}`;
    body = `Hi ${founder.firstName},

${connectionLine} Seeing ${startup.name} ${lowercaseFirst(ensureNoTrailingPeriod(startup.recentMilestone))} stood out.

I'm ${senderName} (${senderEdu}, ${topSkills}) — recently ${lowercaseFirst(ensureNoTrailingPeriod(projectHook))}.

Worth a brief 10-minute intro to see if I can help on ${targetRole}?

Thanks,
${senderName}`;
  }

  const wordCount = body.trim().split(/\s+/).length;

  return {
    subject,
    body,
    tone,
    wordCount,
    grounding,
    usedOllama: false,
  };
}

function lowercaseFirst(str: string): string {
  if (!str) return "";
  // Preserve acronyms like AI, YC, IIT, API, LLM, EV
  if (/^[A-Z]{2,}/.test(str)) return str;
  return str.charAt(0).toLowerCase() + str.slice(1);
}

function ensureNoTrailingPeriod(str: string): string {
  return str.replace(/\.+$/, "");
}

import { NextRequest, NextResponse } from "next/server";
import { generateFactGroundedEmail } from "@/lib/email-generator";
import { EmailTone, RankedFounderMatch, UserProfile } from "@/types";

export const runtime = "nodejs";

async function tryLocalOllamaRewrite(
  user: UserProfile,
  match: RankedFounderMatch,
  draft: { subject: string; body: string },
  ollamaModel?: string
): Promise<{ subject: string; body: string; modelUsed: string } | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    // Discover available local Ollama model if none specified
    let targetModel = ollamaModel || "";
    if (!targetModel) {
      const tagsRes = await fetch("http://127.0.0.1:11434/api/tags", {
        signal: controller.signal,
      });
      if (!tagsRes.ok) {
        clearTimeout(timeout);
        return null;
      }
      const tagsJson = await tagsRes.json();
      const first = tagsJson?.models?.[0]?.name;
      if (!first) {
        clearTimeout(timeout);
        return null;
      }
      targetModel = first;
    }

    const prompt = `Rewrite this cold email to be even crisper (80-110 words), warm, and authentic.
CRITICAL RULES:
- Use ONLY the facts already present in the draft and context below. Do NOT invent any company, metric, degree, or project.
- Keep the exact sender name (${user.fullName || "Aarav Mehta"}) and founder first name (${match.founder.firstName}).
- Return valid JSON with keys "subject" and "body".

Context:
Startup: ${match.startup.name} (${match.startup.oneLiner})
Milestone: ${match.startup.recentMilestone}
Founder: ${match.founder.name}, ${match.founder.role} (${match.founder.education.join(", ")})
Candidate: ${user.fullName}, ${user.education.join(", ")}, Skills: ${user.skills.join(", ")}, Project: ${user.notableProject}

Draft Subject: ${draft.subject}
Draft Body:
${draft.body}`;

    const genRes = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: targetModel,
        prompt,
        format: "json",
        stream: false,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!genRes.ok) return null;
    const data = await genRes.json();
    const parsed = JSON.parse(data.response || "{}");
    if (typeof parsed.subject === "string" && typeof parsed.body === "string") {
      return {
        subject: parsed.subject.trim(),
        body: parsed.body.trim(),
        modelUsed: targetModel,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const user = body.user as UserProfile;
    const match = body.match as RankedFounderMatch;
    const tone = (body.tone as EmailTone) || "shared_hook";
    const useOllama = Boolean(body.useOllama);
    const ollamaModel =
      typeof body.ollamaModel === "string" ? body.ollamaModel : undefined;

    if (!user || !match) {
      return NextResponse.json(
        { error: "Missing user profile or founder match data." },
        { status: 400 }
      );
    }

    const baseEmail = generateFactGroundedEmail(user, match, tone);

    if (useOllama) {
      const rewritten = await tryLocalOllamaRewrite(
        user,
        match,
        { subject: baseEmail.subject, body: baseEmail.body },
        ollamaModel
      );
      if (rewritten) {
        return NextResponse.json({
          ...baseEmail,
          subject: rewritten.subject,
          body: rewritten.body,
          wordCount: rewritten.body.split(/\s+/).length,
          usedOllama: true,
          ollamaModel: rewritten.modelUsed,
        });
      }
    }

    return NextResponse.json({
      ...baseEmail,
      ollamaFallbackReason: useOllama
        ? "Local Ollama (127.0.0.1:11434) not detected — used deterministic fact-grounded engine."
        : undefined,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to generate email",
      },
      { status: 500 }
    );
  }
}

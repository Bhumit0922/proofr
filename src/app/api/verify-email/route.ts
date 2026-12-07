import dns from "node:dns/promises";
import { NextRequest, NextResponse } from "next/server";
import { EmailCandidate, EmailVerificationResult } from "@/types";

export const runtime = "nodejs";

async function resolveMxWithFallback(
  domain: string
): Promise<{ records: { exchange: string; priority: number }[]; error?: string }> {
  // 1. Default system resolver
  try {
    const mx = await dns.resolveMx(domain);
    if (mx.length > 0) {
      return {
        records: mx
          .map((r) => ({ exchange: r.exchange, priority: r.priority }))
          .sort((a, b) => a.priority - b.priority),
      };
    }
  } catch {
    // Fall through to public resolver
  }

  // 2. Explicit public DNS resolvers (fixes Windows ISP/c-ares ESERVFAIL)
  try {
    const resolver = new dns.Resolver();
    resolver.setServers(["1.1.1.1", "8.8.8.8"]);
    const mx = await resolver.resolveMx(domain);
    if (mx.length > 0) {
      return {
        records: mx
          .map((r) => ({ exchange: r.exchange, priority: r.priority }))
          .sort((a, b) => a.priority - b.priority),
      };
    }
  } catch {
    // Fall through to DNS-over-HTTPS
  }

  // 3. Free DNS-over-HTTPS fallback (works even if UDP port 53 is blocked)
  try {
    const res = await fetch(
      `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (res.ok) {
      const json = await res.json();
      const answers = Array.isArray(json.Answer) ? json.Answer : [];
      const parsed = answers
        .map((a: { data?: string }) => {
          const parts = String(a.data || "").trim().split(/\s+/);
          if (parts.length >= 2) {
            return {
              priority: Number(parts[0]) || 10,
              exchange: parts[1].replace(/\.$/, ""),
            };
          }
          return null;
        })
        .filter(
          (x: { exchange: string; priority: number } | null): x is {
            exchange: string;
            priority: number;
          } => Boolean(x)
        )
        .sort(
          (
            a: { exchange: string; priority: number },
            b: { exchange: string; priority: number }
          ) => a.priority - b.priority
        );
      if (parsed.length > 0) return { records: parsed };
    }
  } catch (err) {
    return {
      records: [],
      error: err instanceof Error ? err.message : "MX lookup failed",
    };
  }

  return { records: [], error: "No MX records returned" };
}

async function resolveTxtWithFallback(domain: string): Promise<string[]> {
  try {
    const txt = await dns.resolveTxt(domain);
    return txt.map((c) => c.join(""));
  } catch {
    try {
      const resolver = new dns.Resolver();
      resolver.setServers(["1.1.1.1", "8.8.8.8"]);
      const txt = await resolver.resolveTxt(domain);
      return txt.map((c) => c.join(""));
    } catch {
      try {
        const res = await fetch(
          `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=TXT`,
          { signal: AbortSignal.timeout(4000) }
        );
        if (res.ok) {
          const json = await res.json();
          const answers = Array.isArray(json.Answer) ? json.Answer : [];
          return answers.map((a: { data?: string }) => String(a.data || ""));
        }
      } catch {
        return [];
      }
      return [];
    }
  }
}

function identifyMailProvider(mxHosts: string[]): string {
  const joined = mxHosts.join(" ").toLowerCase();
  if (joined.includes("google") || joined.includes("aspmx")) {
    return "Google Workspace";
  }
  if (joined.includes("outlook") || joined.includes("protection.outlook")) {
    return "Microsoft 365";
  }
  if (joined.includes("zoho")) return "Zoho Mail";
  if (joined.includes("protonmail") || joined.includes("proton.ch")) {
    return "Proton Mail";
  }
  if (joined.includes("mimecast")) return "Mimecast / Enterprise Gateway";
  if (joined.includes("secureserver")) return "GoDaddy Mail";
  if (mxHosts.length > 0) return `Custom MX (${mxHosts[0]})`;
  return "No MX records detected";
}

function buildCandidates(
  firstName: string,
  lastName: string,
  domain: string,
  expectedPattern?: string
): EmailCandidate[] {
  const f = firstName.toLowerCase().replace(/[^a-z0-9]/g, "");
  const l = lastName.toLowerCase().replace(/[^a-z0-9]/g, "");
  const fi = f.charAt(0);

  const raw: {
    pattern: string;
    email: string;
    baseConf: "High" | "Medium" | "Low";
    note: string;
  }[] = [
    {
      pattern: "{first}@{domain}",
      email: `${f}@${domain}`,
      baseConf: "High",
      note: "Most common pattern at early-stage Indian startups (Seed–Series B).",
    },
    {
      pattern: "{first}.{last}@{domain}",
      email: `${f}.${l}@${domain}`,
      baseConf: "Medium",
      note: "Standard format when companies grow past ~40 employees or share first names.",
    },
    {
      pattern: "{f}{last}@{domain}",
      email: `${fi}${l}@${domain}`,
      baseConf: "Low",
      note: "Compact corporate alias fallback.",
    },
    {
      pattern: "{f}.{last}@{domain}",
      email: `${fi}.${l}@${domain}`,
      baseConf: "Low",
      note: "Secondary corporate alias fallback.",
    },
  ];

  return raw
    .map((c) => ({
      email: c.email,
      pattern: c.pattern,
      confidence:
        expectedPattern && c.pattern === expectedPattern
          ? ("High" as const)
          : c.baseConf,
      rationale:
        expectedPattern && c.pattern === expectedPattern
          ? `Primary domain pattern for ${domain}. ${c.note}`
          : c.note,
    }))
    .sort((a, b) => {
      const rank = { High: 0, Medium: 1, Low: 2 };
      return rank[a.confidence] - rank[b.confidence];
    });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const domain = String(body.domain || "")
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .split("/")[0];
    const firstName = String(body.firstName || "founder").trim();
    const lastName = String(body.lastName || "name").trim();
    const expectedPattern =
      typeof body.expectedPattern === "string" ? body.expectedPattern : undefined;

    if (!domain || !domain.includes(".")) {
      return NextResponse.json(
        { error: "Invalid domain provided for DNS verification." },
        { status: 400 }
      );
    }

    const [{ records: mxRecords, error: lookupError }, rootTxt, dmarcTxt] =
      await Promise.all([
        resolveMxWithFallback(domain),
        resolveTxtWithFallback(domain),
        resolveTxtWithFallback(`_dmarc.${domain}`),
      ]);

    const hasSpf = /v=spf1/i.test(rootTxt.join(" "));
    const hasDmarc = /v=dmarc1/i.test(dmarcTxt.join(" "));
    const hasMx = mxRecords.length > 0;
    const mailProvider = identifyMailProvider(mxRecords.map((m) => m.exchange));
    const candidates = buildCandidates(
      firstName,
      lastName,
      domain,
      expectedPattern
    );

    let verificationScore = 25;
    if (hasMx) verificationScore += 45;
    if (hasSpf) verificationScore += 15;
    if (hasDmarc) verificationScore += 15;

    const result: EmailVerificationResult = {
      domain,
      hasMx,
      mxRecords,
      mailProvider,
      hasSpf,
      hasDmarc,
      catchAllRisk: hasMx ? "Unknown (SMTP Port 25 blocked locally)" : "Moderate",
      verificationScore: hasMx ? verificationScore : 15,
      candidates,
      checkedAt: new Date().toISOString(),
      error: lookupError,
    };

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Email verification failed",
      },
      { status: 500 }
    );
  }
}

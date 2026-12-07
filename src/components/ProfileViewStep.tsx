"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { EmailVerificationResult, RankedFounderMatch } from "@/types";

interface ProfileViewStepProps {
  match: RankedFounderMatch;
  onBack: () => void;
  onDraftEmail: (founderId: string) => void;
}

export function ProfileViewStep({
  match,
  onBack,
  onDraftEmail,
}: ProfileViewStepProps) {
  const { founder, startup, breakdown, hooks, totalScore } = match;
  const [verifying, setVerifying] = useState(false);
  const [verification, setVerification] =
    useState<EmailVerificationResult | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  async function runVerification() {
    setVerifying(true);
    setVerifyError(null);
    try {
      const res = await fetch("/api/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          domain: startup.domain,
          firstName: founder.firstName,
          lastName: founder.lastName,
          expectedPattern: startup.expectedEmailPattern,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVerifyError(data.error || "DNS verification failed");
      } else {
        setVerification(data);
      }
    } catch {
      setVerifyError("Could not reach DNS verification endpoint.");
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Ranked Founders
        </button>

        <button
          type="button"
          onClick={() => onDraftEmail(founder.id)}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
        >
          <Mail className="h-4 w-4" />
          Draft Personalized Email
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Founder Dossier & Startup Profile */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-lg font-bold text-white">
                  {founder.firstName[0]}
                  {founder.lastName[0]}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {founder.name}
                  </h2>
                  <p className="text-sm font-medium text-slate-600">
                    {founder.role} &middot;{" "}
                    <span className="text-indigo-600">{startup.name}</span>
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {founder.location}
                    </span>
                    <a
                      href={founder.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                    >
                      LinkedIn Profile
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <a
                      href={startup.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-slate-600 hover:underline"
                    >
                      {startup.domain}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="font-mono-num rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-center">
                <div className="text-xl font-bold text-emerald-700">
                  {totalScore}
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600">
                  Match Score
                </div>
              </div>
            </div>

            <p className="mt-4 rounded-lg bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700">
              {founder.experienceSummary}
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <GraduationCap className="h-3.5 w-3.5 text-indigo-600" />
                  Education
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {founder.education.map((edu) => (
                    <li key={edu} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                      {edu}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Briefcase className="h-3.5 w-3.5 text-emerald-600" />
                  Past Experience
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {founder.pastCompanies.map((comp) => (
                    <li key={comp} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                      {comp}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Focus Areas & Interests
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {founder.interests.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Startup Deep Dive */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <Building2 className="h-4 w-4 text-indigo-600" />
                About {startup.name}
              </h3>
              <div className="flex items-center gap-2 text-xs">
                <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700">
                  {startup.sector}
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                  {startup.stage} &middot; Est. {startup.foundedYear}
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-700">{startup.description}</p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Funding & Backing
                </div>
                <div className="mt-1 text-xs font-medium text-slate-800">
                  {startup.funding}
                </div>
              </div>
              <div className="rounded-lg border border-amber-100 bg-amber-50/60 p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                  Recent Milestone (Email Hook)
                </div>
                <div className="mt-1 text-xs font-medium text-slate-800">
                  {startup.recentMilestone}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-indigo-100 bg-indigo-50/40 p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
                Why Work Here (Curated Thesis)
              </div>
              <div className="mt-1 text-xs leading-relaxed text-slate-700">
                {startup.whyWorkHere}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Stack & Key Functions
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {startup.techAndRoles.map((role) => (
                  <span
                    key={role}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700"
                  >
                    {role}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Transparent Match Breakdown & Live Email Discovery */}
        <div className="space-y-5 lg:col-span-5">
          {/* Score Breakdown */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              Why {founder.firstName} Matches Your Background
            </h3>

            <div className="space-y-2.5">
              <ScoreBar
                label="Alma Mater / Network"
                value={breakdown.education}
                max={28}
              />
              <ScoreBar
                label="Past Companies Overlap"
                value={breakdown.pastCompanies}
                max={18}
              />
              <ScoreBar
                label="Sector & Interest Fit"
                value={breakdown.sectorInterest}
                max={24}
              />
              <ScoreBar
                label="Skills TF-IDF Similarity"
                value={breakdown.skillsTfIdf}
                max={20}
              />
              <ScoreBar
                label="Hub & Stage Alignment"
                value={breakdown.locationStage}
                max={10}
              />
            </div>

            {hooks.length > 0 && (
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <div className="text-xs font-semibold text-slate-700">
                  Detected Shared Hooks
                </div>
                {hooks.map((h) => (
                  <div
                    key={h.label}
                    className="rounded-lg border border-indigo-100 bg-indigo-50/50 p-2.5 text-xs"
                  >
                    <div className="font-semibold text-indigo-900">
                      {h.label}
                    </div>
                    <div className="mt-0.5 text-indigo-700/90">{h.detail}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live Email Discovery & Verification */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Founder Email Discovery & DNS Check
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Zero-API pattern permutation + live DNS MX/SPF/DMARC lookup on{" "}
                  <code className="rounded bg-slate-100 px-1 py-0.5 text-slate-700">
                    {startup.domain}
                  </code>
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Primary Pattern-Inferred Address
              </div>
              <div className="mt-1 flex items-center justify-between">
                <code className="text-sm font-semibold text-slate-900">
                  {founder.inferredEmail}
                </code>
                <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                  Assignment Safe Mode (No Real Send)
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={runVerification}
              disabled={verifying}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-900 bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
            >
              <Zap className="h-3.5 w-3.5" />
              {verifying
                ? `Checking DNS MX / SPF / DMARC for ${startup.domain}...`
                : `Run Live DNS/MX Verification on ${startup.domain}`}
            </button>

            {verifyError && (
              <p className="rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700">
                {verifyError}
              </p>
            )}

            {verification && (
              <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/40 p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" />
                    {verification.hasMx
                      ? `Live MX Verified (${verification.mailProvider})`
                      : "No MX Records Found"}
                  </span>
                  <span className="font-mono-num rounded bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">
                    {verification.verificationScore}/100
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <span
                    className={`rounded px-2 py-0.5 font-medium ${
                      verification.hasMx
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    MX: {verification.mxRecords.length} record(s)
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 font-medium ${
                      verification.hasSpf
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    SPF: {verification.hasSpf ? "Pass" : "Missing"}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 font-medium ${
                      verification.hasDmarc
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    DMARC: {verification.hasDmarc ? "Pass" : "Missing"}
                  </span>
                </div>

                {verification.mxRecords.length > 0 && (
                  <div className="text-[11px] text-slate-600">
                    Top MX:{" "}
                    <code className="text-slate-800">
                      {verification.mxRecords[0].exchange}
                    </code>
                  </div>
                )}

                <div className="space-y-1.5 border-t border-emerald-200/70 pt-2">
                  <div className="font-semibold text-slate-700">
                    Ranked Candidate Patterns:
                  </div>
                  {verification.candidates.map((c) => (
                    <div
                      key={c.email}
                      className="flex items-center justify-between rounded bg-white px-2.5 py-1.5"
                    >
                      <code className="font-medium text-slate-900">
                        {c.email}
                      </code>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          c.confidence === "High"
                            ? "bg-emerald-100 text-emerald-800"
                            : c.confidence === "Medium"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {c.confidence}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ScoreBar({
  label,
  value,
  max,
}: {
  label: string;
  value: number;
  max: number;
}) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div>
      <div className="flex justify-between text-xs">
        <span className="text-slate-600">{label}</span>
        <span className="font-mono-num font-semibold text-slate-900">
          {value} / {max}
        </span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

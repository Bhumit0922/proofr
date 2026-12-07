"use client";

import React, { useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  GraduationCap,
  Briefcase,
  Sparkles,
  Upload,
  Plus,
  X,
  Building2,
  MapPin,
  Wrench,
} from "lucide-react";
import { SAMPLE_PROFILES } from "@/data/sample-profile";
import { FOUNDERS, STARTUPS } from "@/data/startups";
import { Sector, UserProfile } from "@/types";

const ALL_SECTORS: Sector[] = [
  "AI & Agents",
  "DevTools & SaaS",
  "Fintech",
  "SpaceTech & DeepTech",
  "Climate & EV",
  "Consumer Tech",
];

interface BackgroundStepProps {
  profile: UserProfile;
  onChange: (updated: UserProfile) => void;
  onProceed: () => void;
}

export function BackgroundStep({
  profile,
  onChange,
  onProceed,
}: BackgroundStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [rawText, setRawText] = useState(profile.rawCvText || "");
  const [isParsing, setIsParsing] = useState(false);
  const [parseMessage, setParseMessage] = useState<string | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);

  const [newEdu, setNewEdu] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newSkill, setNewSkill] = useState("");
  const [newInterest, setNewInterest] = useState("");

  async function handleFileUpload(file: File) {
    setIsParsing(true);
    setParseError(null);
    setParseMessage(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/parse-cv", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setParseError(data.error || "Could not parse uploaded CV.");
        return;
      }
      mergeExtracted(data.extracted, file.name);
      setParseMessage(
        `Extracted facts from ${file.name} (${data.textLength.toLocaleString()} chars) locally.`
      );
    } catch {
      setParseError("Network or file-reading error while parsing CV.");
    } finally {
      setIsParsing(false);
    }
  }

  async function handleTextExtract() {
    if (!rawText.trim()) return;
    setIsParsing(true);
    setParseError(null);
    setParseMessage(null);
    try {
      const res = await fetch("/api/parse-cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: rawText, fileName: "Pasted Resume" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setParseError(data.error || "Could not extract facts.");
        return;
      }
      mergeExtracted(data.extracted, "Pasted Resume");
      setParseMessage("Extracted education, companies, skills & interests locally.");
    } catch {
      setParseError("Failed to extract facts from pasted text.");
    } finally {
      setIsParsing(false);
    }
  }

  function mergeExtracted(extracted: Partial<UserProfile>, fileName: string) {
    onChange({
      ...profile,
      fullName: extracted.fullName || profile.fullName,
      email: extracted.email || profile.email,
      targetRole: extracted.targetRole || profile.targetRole,
      preferredCity: extracted.preferredCity || profile.preferredCity,
      preferredSectors:
        extracted.preferredSectors && extracted.preferredSectors.length > 0
          ? extracted.preferredSectors
          : profile.preferredSectors,
      education:
        extracted.education && extracted.education.length > 0
          ? extracted.education
          : profile.education,
      pastCompanies:
        extracted.pastCompanies && extracted.pastCompanies.length > 0
          ? extracted.pastCompanies
          : profile.pastCompanies,
      skills:
        extracted.skills && extracted.skills.length > 0
          ? extracted.skills
          : profile.skills,
      interests:
        extracted.interests && extracted.interests.length > 0
          ? extracted.interests
          : profile.interests,
      notableProject: extracted.notableProject || profile.notableProject,
      rawCvText: extracted.rawCvText || rawText,
      cvFileName: fileName,
    });
  }

  function toggleSector(sector: Sector) {
    const exists = profile.preferredSectors.includes(sector);
    const updated = exists
      ? profile.preferredSectors.filter((s) => s !== sector)
      : [...profile.preferredSectors, sector];
    onChange({ ...profile, preferredSectors: updated });
  }

  function addTag(
    field: "education" | "pastCompanies" | "skills" | "interests",
    val: string,
    clear: () => void
  ) {
    const clean = val.trim();
    if (!clean) return;
    if (!profile[field].some((x) => x.toLowerCase() === clean.toLowerCase())) {
      onChange({ ...profile, [field]: [...profile[field], clean] });
    }
    clear();
  }

  function removeTag(
    field: "education" | "pastCompanies" | "skills" | "interests",
    idx: number
  ) {
    onChange({
      ...profile,
      [field]: profile[field].filter((_, i) => i !== idx),
    });
  }

  const factCount =
    profile.education.length +
    profile.pastCompanies.length +
    profile.skills.length +
    profile.interests.length;

  return (
    <div className="space-y-6">
      {/* Header + 1-click Demo Loaders */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Step 1 — Add your background
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Upload a CV (PDF, DOCX, TXT) or fill your profile. Facts are
            extracted locally with zero API keys.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400">
            Quick demo:
          </span>
          {SAMPLE_PROFILES.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => {
                onChange(sample.profile);
                setParseMessage(`Loaded sample profile: ${sample.label}`);
                setParseError(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-1.5 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {sample.badge}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: CV Upload + Quick Answers */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Upload className="h-4 w-4 text-indigo-600" />
              Upload CV or Paste Resume Text
            </h3>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) handleFileUpload(file);
              }}
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center transition hover:border-indigo-300 hover:bg-indigo-50/30"
            >
              <FileText className="h-7 w-7 text-slate-400" />
              <p className="mt-2 text-sm font-medium text-slate-700">
                {isParsing
                  ? "Extracting facts locally..."
                  : "Drop PDF, DOCX, or TXT resume here"}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                or click to browse from your computer
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt,.md"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileUpload(f);
                }}
              />
            </div>

            {profile.cvFileName && (
              <div className="mt-3 flex items-center gap-2 rounded-md bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                Active source: {profile.cvFileName}
              </div>
            )}

            <div className="mt-4">
              <label className="text-xs font-medium text-slate-600">
                Or paste resume / LinkedIn summary
              </label>
              <textarea
                rows={4}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Paste education, internships, projects, and skills..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                disabled={isParsing || !rawText.trim()}
                onClick={handleTextExtract}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-900 px-3 py-2 text-xs font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isParsing ? "Extracting..." : "Extract Facts from Pasted Text"}
              </button>
            </div>

            {parseMessage && (
              <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                {parseMessage}
              </p>
            )}
            {parseError && (
              <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {parseError}
              </p>
            )}
          </div>

          {/* Quick Onboarding Questions */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3.5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Briefcase className="h-4 w-4 text-indigo-600" />
              Profile & Preferences
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profile.fullName}
                  onChange={(e) =>
                    onChange({ ...profile, fullName: e.target.value })
                  }
                  placeholder="e.g. Bhumit Solanki"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Your Email (for test sends)
                </label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) =>
                    onChange({ ...profile, email: e.target.value })
                  }
<<<<<<< HEAD
                  placeholder="you@example.com"
=======
                  placeholder="you@gmail.com"
>>>>>>> a029f6860c37489567cb7e4705eb948dc5f4223d
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600">
                Current Degree / Role
              </label>
              <input
                type="text"
                value={profile.currentRoleOrDegree}
                onChange={(e) =>
                  onChange({ ...profile, currentRoleOrDegree: e.target.value })
                }
<<<<<<< HEAD
                placeholder="e.g. B.Tech Computer Science, IIT Madras"
=======
                placeholder="e.g. B.Tech CSE, IIIT Vadodara"
>>>>>>> a029f6860c37489567cb7e4705eb948dc5f4223d
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Target Role
                </label>
                <input
                  type="text"
                  value={profile.targetRole}
                  onChange={(e) =>
                    onChange({ ...profile, targetRole: e.target.value })
                  }
                  placeholder="e.g. Founding Engineer / APM"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Preferred Startup Hub
                </label>
                <div className="relative mt-1">
                  <MapPin className="pointer-events-none absolute left-2.5 top-2 h-4 w-4 text-slate-400" />
                  <select
                    value={profile.preferredCity}
                    onChange={(e) =>
                      onChange({ ...profile, preferredCity: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Pune">Pune</option>
                    <option value="Any">Any / Remote</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600">
                Standout Project / Proof of Work (used in email hook)
              </label>
              <textarea
                rows={2}
                value={profile.notableProject}
                onChange={(e) =>
                  onChange({ ...profile, notableProject: e.target.value })
                }
                placeholder="e.g. Built an open-source LLM router handling 50k requests/day..."
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600">
                Preferred Sectors
              </label>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {ALL_SECTORS.map((sec) => {
                  const active = profile.preferredSectors.includes(sec);
                  return (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => toggleSector(sec)}
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                        active
                          ? "border-indigo-600 bg-indigo-600 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {sec}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Extracted Structured Facts */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Extracted Facts Used for Matching & Emails
                </h3>
                <p className="text-xs text-slate-500">
                  Every match score and email sentence traces strictly to these
                  verified facts.
                </p>
              </div>
              <span className="font-mono-num rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                {factCount} facts
              </span>
            </div>

            {/* Education */}
            <TagEditor
              icon={<GraduationCap className="h-4 w-4 text-indigo-600" />}
              title="Education & Institutions"
              tags={profile.education}
              placeholder="Add college/degree (e.g. IIT Bombay, BITS Pilani)"
              inputValue={newEdu}
              setInputValue={setNewEdu}
              onAdd={() => addTag("education", newEdu, () => setNewEdu(""))}
              onRemove={(idx) => removeTag("education", idx)}
              chipClass="bg-indigo-50 text-indigo-700 border-indigo-200"
            />

            {/* Past Companies */}
            <TagEditor
              icon={<Building2 className="h-4 w-4 text-emerald-600" />}
              title="Past Companies / Internships / Labs"
              tags={profile.pastCompanies}
              placeholder="Add org (e.g. Flipkart, Razorpay, Hasura, ISRO)"
              inputValue={newCompany}
              setInputValue={setNewCompany}
              onAdd={() =>
                addTag("pastCompanies", newCompany, () => setNewCompany(""))
              }
              onRemove={(idx) => removeTag("pastCompanies", idx)}
              chipClass="bg-emerald-50 text-emerald-700 border-emerald-200"
            />

            {/* Skills */}
            <TagEditor
              icon={<Wrench className="h-4 w-4 text-amber-600" />}
              title="Extracted Skills & Stack"
              tags={profile.skills}
              placeholder="Add skill (e.g. TypeScript, PyTorch, Product Management)"
              inputValue={newSkill}
              setInputValue={setNewSkill}
              onAdd={() => addTag("skills", newSkill, () => setNewSkill(""))}
              onRemove={(idx) => removeTag("skills", idx)}
              chipClass="bg-slate-100 text-slate-800 border-slate-200"
            />

            {/* Interests */}
            <TagEditor
              icon={<Sparkles className="h-4 w-4 text-violet-600" />}
              title="Domain Interests"
              tags={profile.interests}
              placeholder="Add interest (e.g. Voice AI, India Stack, SpaceTech)"
              inputValue={newInterest}
              setInputValue={setNewInterest}
              onAdd={() =>
                addTag("interests", newInterest, () => setNewInterest(""))
              }
              onRemove={(idx) => removeTag("interests", idx)}
              chipClass="bg-violet-50 text-violet-700 border-violet-200"
            />
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Pool:{" "}
              <strong className="text-slate-700">
                {STARTUPS.length} curated Indian startups
              </strong>{" "}
              &middot;{" "}
              <strong className="text-slate-700">
                {FOUNDERS.length} founders
              </strong>
            </p>
            <button
              type="button"
              onClick={onProceed}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
            >
              Find & Rank Matching Founders
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TagEditor({
  icon,
  title,
  tags,
  placeholder,
  inputValue,
  setInputValue,
  onAdd,
  onRemove,
  chipClass,
}: {
  icon: React.ReactNode;
  title: string;
  tags: string[];
  placeholder: string;
  inputValue: string;
  setInputValue: (v: string) => void;
  onAdd: () => void;
  onRemove: (idx: number) => void;
  chipClass: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
        {icon}
        {title}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {tags.length === 0 && (
          <span className="text-xs italic text-slate-400">
            None extracted yet — upload CV, load a demo profile, or add below.
          </span>
        )}
        {tags.map((tag, idx) => (
          <span
            key={`${tag}-${idx}`}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium ${chipClass}`}
          >
            {tag}
            <button
              type="button"
              onClick={() => onRemove(idx)}
              className="opacity-60 hover:opacity-100"
              aria-label={`Remove ${tag}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onAdd();
            }
          }}
          placeholder={placeholder}
          className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </div>
    </div>
  );
}

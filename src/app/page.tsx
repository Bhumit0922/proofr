"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Database,
  FileText,
  Mail,
  Send,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { BackgroundStep } from "@/components/BackgroundStep";
import { DatabaseModal } from "@/components/DatabaseModal";
import { OutreachTrackerStep } from "@/components/OutreachTrackerStep";
import { ProfileViewStep } from "@/components/ProfileViewStep";
import { RankedListStep } from "@/components/RankedListStep";
import { ReviewSendStep } from "@/components/ReviewSendStep";
import { EMPTY_PROFILE } from "@/data/sample-profile";
import { STARTUPS } from "@/data/startups";
import { rankFoundersForUser } from "@/lib/matcher";
import { OutreachRecord, OutreachStatus, UserProfile } from "@/types";

type StepId = "background" | "people" | "profile" | "review" | "track";

<<<<<<< HEAD
const STORAGE_PROFILE_KEY = "warmline_user_profile_v3";
=======
const STORAGE_PROFILE_KEY = "warmline_user_profile_v2";
>>>>>>> a029f6860c37489567cb7e4705eb948dc5f4223d
const STORAGE_OUTREACH_KEY = "warmline_outreach_v1";

export default function HomePage() {
  const [step, setStep] = useState<StepId>("background");
  const [profile, setProfile] = useState<UserProfile>(EMPTY_PROFILE);
  const [selectedFounderId, setSelectedFounderId] = useState<string>("");
  const [outreachMap, setOutreachMap] = useState<
    Record<string, OutreachRecord>
  >({});
  const [dbOpen, setDbOpen] = useState(false);

  // Hydrate persisted state cleanly
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem(STORAGE_PROFILE_KEY);
      if (savedProfile) setProfile(JSON.parse(savedProfile));
      const savedOutreach = localStorage.getItem(STORAGE_OUTREACH_KEY);
      if (savedOutreach) setOutreachMap(JSON.parse(savedOutreach));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  function updateProfile(updated: UserProfile) {
    setProfile(updated);
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore
    }
  }

  function saveOutreach(record: OutreachRecord) {
    setOutreachMap((prev) => {
      const next = { ...prev, [record.founderId]: record };
      try {
        localStorage.setItem(STORAGE_OUTREACH_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }

  function updateStatus(founderId: string, status: OutreachStatus) {
    setOutreachMap((prev) => {
      const existing = prev[founderId];
      if (!existing) return prev;
      const next = {
        ...prev,
        [founderId]: { ...existing, status, updatedAt: new Date().toISOString() },
      };
      try {
        localStorage.setItem(STORAGE_OUTREACH_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  function updateNotes(founderId: string, notes: string) {
    setOutreachMap((prev) => {
      const existing = prev[founderId];
      if (!existing) return prev;
      const next = { ...prev, [founderId]: { ...existing, notes } };
      try {
        localStorage.setItem(STORAGE_OUTREACH_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  function deleteRecord(founderId: string) {
    setOutreachMap((prev) => {
      const next = { ...prev };
      delete next[founderId];
      try {
        localStorage.setItem(STORAGE_OUTREACH_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  const matches = useMemo(() => rankFoundersForUser(profile), [profile]);

  const activeFounderMatch = useMemo(() => {
    return (
      matches.find((m) => m.founder.id === selectedFounderId) || matches[0]
    );
  }, [matches, selectedFounderId]);

  const outreachRecords = useMemo(
    () =>
      Object.values(outreachMap).sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      ),
    [outreachMap]
  );

  const navSteps: {
    id: StepId;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
  }[] = [
    {
      id: "background",
      label: "1. Background",
      icon: <FileText className="h-3.5 w-3.5" />,
    },
    {
      id: "people",
      label: "2. Find People",
      icon: <Users className="h-3.5 w-3.5" />,
      badge: matches.length,
    },
    {
      id: "profile",
      label: "3. Profile View",
      icon: <User className="h-3.5 w-3.5" />,
    },
    {
      id: "review",
      label: "4. Review & Send",
      icon: <Mail className="h-3.5 w-3.5" />,
    },
    {
      id: "track",
      label: "5. Track Outreach",
      icon: <Send className="h-3.5 w-3.5" />,
      badge: outreachRecords.length || undefined,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
              WL
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight text-slate-900">
                  WarmLine
                </span>
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-700">
                  India Startups
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-500 sm:block">
                Precision founder matching &amp; cold-email studio &middot; Zero
                API keys
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 md:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              Test-Send Safe Mode
            </span>
            <button
              type="button"
              onClick={() => setDbOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Database className="h-3.5 w-3.5 text-indigo-600" />
              Database ({STARTUPS.length})
            </button>
          </div>
        </div>

        {/* Guided 5-Step Bar */}
        <div className="border-t border-slate-100 bg-slate-50/70">
          <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 sm:px-6">
            {navSteps.map((item) => {
              const active = step === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStep(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-600 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  {active ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : item.icon}
                  {item.label}
                  {item.badge !== undefined && (
                    <span
                      className={`font-mono-num rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-slate-200/80 text-slate-700"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {step === "background" && (
          <BackgroundStep
            profile={profile}
            onChange={updateProfile}
            onProceed={() => setStep("people")}
          />
        )}

        {step === "people" && (
          <RankedListStep
            matches={matches}
            outreachMap={outreachMap}
            onSelectFounder={(id) => {
              setSelectedFounderId(id);
              setStep("profile");
            }}
            onDraftEmail={(id) => {
              setSelectedFounderId(id);
              setStep("review");
            }}
          />
        )}

        {step === "profile" && activeFounderMatch && (
          <ProfileViewStep
            match={activeFounderMatch}
            onBack={() => setStep("people")}
            onDraftEmail={(id) => {
              setSelectedFounderId(id);
              setStep("review");
            }}
          />
        )}

        {step === "review" && (
          <ReviewSendStep
            user={profile}
            matches={matches}
            selectedFounderId={activeFounderMatch?.founder.id || ""}
            onSelectFounder={(id) => setSelectedFounderId(id)}
            outreachMap={outreachMap}
            onSaveOutreach={saveOutreach}
            onGoToTracker={() => setStep("track")}
          />
        )}

        {step === "track" && (
          <OutreachTrackerStep
            records={outreachRecords}
            onUpdateStatus={updateStatus}
            onUpdateNotes={updateNotes}
            onDeleteRecord={deleteRecord}
            onOpenEditor={(id) => {
              setSelectedFounderId(id);
              setStep("review");
            }}
            onBackToList={() => setStep("people")}
          />
        )}
      </main>

      <DatabaseModal open={dbOpen} onClose={() => setDbOpen(false)} />
    </div>
  );
}

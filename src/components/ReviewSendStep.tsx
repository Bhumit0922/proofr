"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Cpu,
  ExternalLink,
  MailCheck,
  RefreshCw,
  Send,
  ShieldAlert,
  SkipForward,
  Sparkles,
} from "lucide-react";
import { generateFactGroundedEmail } from "@/lib/email-generator";
import {
  EmailTone,
  GeneratedEmail,
  OutreachRecord,
  RankedFounderMatch,
  UserProfile,
} from "@/types";

interface ReviewSendStepProps {
  user: UserProfile;
  matches: RankedFounderMatch[];
  selectedFounderId: string;
  onSelectFounder: (id: string) => void;
  outreachMap: Record<string, OutreachRecord>;
  onSaveOutreach: (record: OutreachRecord) => void;
  onGoToTracker: () => void;
}

export function ReviewSendStep({
  user,
  matches,
  selectedFounderId,
  onSelectFounder,
  outreachMap,
  onSaveOutreach,
  onGoToTracker,
}: ReviewSendStepProps) {
  const queue = matches.slice(0, 12);
  const activeMatch =
    matches.find((m) => m.founder.id === selectedFounderId) || queue[0];

  const [tone, setTone] = useState<EmailTone>("shared_hook");
  const [useOllama, setUseOllama] = useState(false);
  const [generated, setGenerated] = useState<GeneratedEmail | null>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Test send controls
  const [sendMode, setSendMode] = useState<"ethereal" | "custom_smtp">(
    "ethereal"
  );
  const [testRecipient, setTestRecipient] = useState(user.email || "");
  const [smtpHost, setSmtpHost] = useState("smtp.gmail.com");
  const [smtpPort, setSmtpPort] = useState("465");
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPass, setSmtpPass] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sendResult, setSendResult] = useState<{
    ok: boolean;
    message: string;
    previewUrl?: string;
  } | null>(null);
  const [ollamaNotice, setOllamaNotice] = useState<string | null>(null);

  useEffect(() => {
    if (user.email) {
      setTestRecipient(user.email);
    }
  }, [user.email]);

  useEffect(() => {
    if (!activeMatch) return;
    const existing = outreachMap[activeMatch.founder.id];
    const base = generateFactGroundedEmail(user, activeMatch, tone);
    setGenerated(base);
    if (existing) {
      setSubject(existing.subject);
      setBody(existing.body);
    } else {
      setSubject(base.subject);
      setBody(base.body);
    }
    setSendResult(null);
    setOllamaNotice(null);
  }, [activeMatch?.founder.id]);

  async function regenerate(nextTone: EmailTone = tone, nextOllama = useOllama) {
    if (!activeMatch) return;
    setIsGenerating(true);
    setOllamaNotice(null);
    try {
      const res = await fetch("/api/generate-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user,
          match: activeMatch,
          tone: nextTone,
          useOllama: nextOllama,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setGenerated(data);
        setSubject(data.subject);
        setBody(data.body);
        if (data.ollamaFallbackReason) {
          setOllamaNotice(data.ollamaFallbackReason);
        } else if (data.usedOllama) {
          setOllamaNotice(`Polished locally using Ollama (${data.ollamaModel}).`);
        }
      }
    } finally {
      setIsGenerating(false);
    }
  }

  function saveDraft(status: OutreachRecord["status"] = "Drafted") {
    if (!activeMatch) return;
    onSaveOutreach({
      founderId: activeMatch.founder.id,
      startupId: activeMatch.startup.id,
      founderName: activeMatch.founder.name,
      startupName: activeMatch.startup.name,
      inferredEmail: activeMatch.founder.inferredEmail,
      subject,
      body,
      status,
      notes: outreachMap[activeMatch.founder.id]?.notes || "",
      updatedAt: new Date().toISOString(),
    });
  }

  function skipAndAdvance() {
    saveDraft("Skipped");
    const idx = queue.findIndex((m) => m.founder.id === activeMatch.founder.id);
    if (idx >= 0 && idx + 1 < queue.length) {
      onSelectFounder(queue[idx + 1].founder.id);
    }
  }

  async function handleTestSend() {
    if (!activeMatch) return;
    setIsSending(true);
    setSendResult(null);
    try {
      const res = await fetch("/api/send-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: sendMode,
          testRecipient: testRecipient.trim(),
          subject,
          body,
          intendedFounderEmail: activeMatch.founder.inferredEmail,
          founderName: activeMatch.founder.name,
          startupName: activeMatch.startup.name,
          smtpHost,
          smtpPort: Number(smtpPort),
          smtpUser,
          smtpPass,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSendResult({ ok: false, message: data.error || "Test send failed" });
        return;
      }

      onSaveOutreach({
        founderId: activeMatch.founder.id,
        startupId: activeMatch.startup.id,
        founderName: activeMatch.founder.name,
        startupName: activeMatch.startup.name,
        inferredEmail: activeMatch.founder.inferredEmail,
        subject,
        body,
        status: "Test Sent",
        notes: outreachMap[activeMatch.founder.id]?.notes || "",
        updatedAt: new Date().toISOString(),
        testSentAt: data.sentAt,
        testSentTo: data.sentTo,
        previewUrl: data.previewUrl,
        followUpDay: 7,
      });

      setSendResult({
        ok: true,
        message:
          data.mode === "ethereal"
            ? `Real SMTP test email delivered to Ethereal sandbox (${data.sentTo}).`
            : `Test email sent to your inbox (${data.sentTo}).`,
        previewUrl: data.previewUrl,
      });
    } catch {
      setSendResult({
        ok: false,
        message: "Network error while attempting test send.",
      });
    } finally {
      setIsSending(false);
    }
  }

  if (!activeMatch) return null;

  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left Queue */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Top Match Queue
            </h3>
            <p className="text-xs text-slate-500">
              Review, edit & test-send one by one
            </p>
          </div>
          <span className="font-mono-num rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
            {queue.length}
          </span>
        </div>

        <div className="mt-3 max-h-[600px] space-y-1.5 overflow-y-auto pr-1">
          {queue.map((m) => {
            const selected = m.founder.id === activeMatch.founder.id;
            const rec = outreachMap[m.founder.id];
            return (
              <button
                key={m.founder.id}
                type="button"
                onClick={() => onSelectFounder(m.founder.id)}
                className={`w-full rounded-lg border p-3 text-left transition ${
                  selected
                    ? "border-indigo-600 bg-indigo-50/70"
                    : "border-slate-100 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-slate-900">
                    {m.founder.name}
                  </span>
                  <span className="font-mono-num shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold text-slate-700">
                    {m.totalScore}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center justify-between text-xs text-slate-500">
                  <span className="truncate">
                    {m.startup.name} &middot; {m.startup.sector}
                  </span>
                  {rec && (
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        rec.status === "Test Sent"
                          ? "bg-emerald-100 text-emerald-700"
                          : rec.status === "Skipped"
                          ? "bg-slate-200 text-slate-600"
                          : "bg-indigo-100 text-indigo-700"
                      }`}
                    >
                      {rec.status}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Editor + Fact Grounding + Test Send */}
      <div className="space-y-5 lg:col-span-8">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          {/* Safety Notice */}
          <div className="flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <strong>Safe Assignment Mode:</strong> Intended recipient is{" "}
                <code className="rounded bg-amber-100 px-1 py-0.5 font-semibold">
                  {activeMatch.founder.inferredEmail}
                </code>
                . Real founders are never emailed — sends go strictly to your
                test inbox or Ethereal sandbox.
              </div>
            </div>
          </div>

          {/* Tone & Ollama Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "shared_hook", label: "Shared Hook" },
                  { id: "builder_technical", label: "Technical Builder" },
                  { id: "direct_concise", label: "Ultra Concise" },
                ] as { id: EmailTone; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTone(t.id);
                    regenerate(t.id, useOllama);
                  }}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                    tone === t.id
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={useOllama}
                  onChange={(e) => setUseOllama(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600"
                />
                <Cpu className="h-3.5 w-3.5 text-slate-500" />
                Local Ollama
              </label>

              <button
                type="button"
                disabled={isGenerating}
                onClick={() => regenerate(tone, useOllama)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isGenerating ? "animate-spin" : ""}`}
                />
                Regenerate
              </button>
            </div>
          </div>

          {ollamaNotice && (
            <div className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-700">
              {ollamaNotice}
            </div>
          )}

          {/* Subject & Body */}
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-slate-600">
                Subject Line
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-600">
                  Email Body (Editable)
                </label>
                <span
                  className={`font-mono-num text-xs font-medium ${
                    wordCount <= 125 ? "text-emerald-600" : "text-amber-600"
                  }`}
                >
                  {wordCount} words {wordCount <= 125 ? "(crisp)" : "(trim for higher reply rate)"}
                </span>
              </div>
              <textarea
                rows={9}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-slate-800 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Fact Grounding Trace */}
          {generated && generated.grounding.length > 0 && (
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                Fact Grounding Trace (Zero Hallucinations)
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {generated.grounding.map((g, i) => (
                  <div
                    key={i}
                    className="rounded-md border border-slate-200 bg-white p-2.5 text-[11px]"
                  >
                    <span className="font-semibold text-indigo-700">
                      {g.sourceType}
                    </span>
                    <div className="mt-0.5 line-clamp-2 text-slate-700">
                      {g.sourceDetail}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Test Send Panel */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <MailCheck className="h-4 w-4 text-indigo-600" />
                Test Send to Yourself
              </h3>
              <p className="text-xs text-slate-500">
                Use free Ethereal SMTP Sandbox (0 config) or enter your Gmail
                App Password in-session only.
              </p>
            </div>

            <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => setSendMode("ethereal")}
                className={`rounded-md px-2.5 py-1 transition ${
                  sendMode === "ethereal"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500"
                }`}
              >
                Ethereal Sandbox (Free)
              </button>
              <button
                type="button"
                onClick={() => setSendMode("custom_smtp")}
                className={`rounded-md px-2.5 py-1 transition ${
                  sendMode === "custom_smtp"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500"
                }`}
              >
                Personal Gmail / SMTP
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className={sendMode === "ethereal" ? "sm:col-span-2" : ""}>
              <label className="text-xs font-medium text-slate-600">
                {sendMode === "ethereal"
                  ? "Optional Recipient Label (or leave blank for instant Ethereal inbox)"
                  : "Your Test Recipient Email"}
              </label>
              <input
                type="email"
                value={testRecipient}
                onChange={(e) => setTestRecipient(e.target.value)}
                placeholder="you@gmail.com"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {sendMode === "custom_smtp" && (
              <>
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    SMTP Host & Port
                  </label>
                  <div className="mt-1 flex gap-2">
                    <input
                      type="text"
                      value={smtpHost}
                      onChange={(e) => setSmtpHost(e.target.value)}
                      className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={smtpPort}
                      onChange={(e) => setSmtpPort(e.target.value)}
                      className="w-16 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Your SMTP Email (never saved to repo)
                  </label>
                  <input
                    type="email"
                    value={smtpUser}
                    onChange={(e) => setSmtpUser(e.target.value)}
                    placeholder="you@gmail.com"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600">
                    Gmail App Password (session-only)
                  </label>
                  <input
                    type="password"
                    value={smtpPass}
                    onChange={(e) => setSmtpPass(e.target.value)}
                    placeholder="xxxx xxxx xxxx xxxx"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                  />
                </div>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  saveDraft("Drafted");
                  setSendResult({
                    ok: true,
                    message: "Saved draft to Outreach Tracker.",
                  });
                }}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Save Draft
              </button>
              <button
                type="button"
                onClick={skipAndAdvance}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                <SkipForward className="h-3.5 w-3.5" />
                Skip
              </button>
            </div>

            <button
              type="button"
              disabled={isSending}
              onClick={handleTestSend}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {isSending ? "Sending Test Email..." : "Send Test Email to Myself"}
            </button>
          </div>

          {sendResult && (
            <div
              className={`rounded-lg border p-3 text-xs ${
                sendResult.ok
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-800"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {sendResult.message}
                </span>
                <div className="flex items-center gap-3">
                  {sendResult.previewUrl && (
                    <a
                      href={sendResult.previewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-emerald-900 underline"
                    >
                      Inspect Sent Email Preview
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={onGoToTracker}
                    className="font-semibold text-indigo-700 underline"
                  >
                    Open Tracker &rarr;
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

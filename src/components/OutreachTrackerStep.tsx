"use client";

import React from "react";
import {
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Mail,
  MessageSquare,
  Send,
  Trash2,
} from "lucide-react";
import { OutreachRecord, OutreachStatus } from "@/types";

const STATUS_OPTIONS: OutreachStatus[] = [
  "Drafted",
  "Test Sent",
  "Follow-up Due",
  "Replied",
  "Coffee Chat Booked",
  "Skipped",
];

interface OutreachTrackerStepProps {
  records: OutreachRecord[];
  onUpdateStatus: (founderId: string, status: OutreachStatus) => void;
  onUpdateNotes: (founderId: string, notes: string) => void;
  onDeleteRecord: (founderId: string) => void;
  onOpenEditor: (founderId: string) => void;
  onBackToList: () => void;
}

export function OutreachTrackerStep({
  records,
  onUpdateStatus,
  onUpdateNotes,
  onDeleteRecord,
  onOpenEditor,
  onBackToList,
}: OutreachTrackerStepProps) {
  const sentCount = records.filter((r) =>
    ["Test Sent", "Follow-up Due", "Replied", "Coffee Chat Booked"].includes(
      r.status
    )
  ).length;
  const followUpCount = records.filter(
    (r) => r.status === "Follow-up Due"
  ).length;
  const positiveCount = records.filter((r) =>
    ["Replied", "Coffee Chat Booked"].includes(r.status)
  ).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Step 5 — Track Outreach & Follow-Ups
          </h2>
          <p className="text-sm text-slate-500">
            Track who was contacted, inspect test-send previews, log replies,
            and manage 7-day follow-ups.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToList}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          + Add More Founders
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-4">
        <KpiCard
          icon={<Mail className="h-4 w-4 text-slate-600" />}
          label="Total in Pipeline"
          value={records.length}
        />
        <KpiCard
          icon={<Send className="h-4 w-4 text-indigo-600" />}
          label="Contacted (Test Sent)"
          value={sentCount}
        />
        <KpiCard
          icon={<CalendarClock className="h-4 w-4 text-amber-600" />}
          label="Follow-up Due (7d)"
          value={followUpCount}
        />
        <KpiCard
          icon={<MessageSquare className="h-4 w-4 text-emerald-600" />}
          label="Replied / Coffee Chat"
          value={positiveCount}
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        {records.length === 0 ? (
          <div className="p-10 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-medium text-slate-700">
              No outreach activity logged yet.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Review a personalized draft and click &ldquo;Send Test Email to
              Myself&rdquo; or &ldquo;Save Draft&rdquo; to track it here.
            </p>
            <button
              type="button"
              onClick={onBackToList}
              className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Browse Ranked Founders
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Founder & Startup</th>
                  <th className="px-4 py-3">Subject & Preview</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3">Next Step / Notes</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((rec) => (
                  <tr key={rec.founderId} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 align-top">
                      <div className="font-semibold text-slate-900">
                        {rec.founderName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {rec.startupName} &middot;{" "}
                        <code className="text-[11px]">{rec.inferredEmail}</code>
                      </div>
                    </td>

                    <td className="max-w-xs px-4 py-3.5 align-top">
                      <div className="truncate text-xs font-medium text-slate-800">
                        {rec.subject}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                        <span>
                          Updated{" "}
                          {new Date(rec.updatedAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        {rec.previewUrl && (
                          <a
                            href={rec.previewUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 font-semibold text-indigo-600 hover:underline"
                          >
                            SMTP Preview
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <select
                        value={rec.status}
                        onChange={(e) =>
                          onUpdateStatus(
                            rec.founderId,
                            e.target.value as OutreachStatus
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      {rec.status === "Test Sent" && (
                        <div className="mt-1 text-[11px] text-amber-700">
                          Auto-nudge scheduled: Day {rec.followUpDay || 7}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <input
                        type="text"
                        value={rec.notes}
                        onChange={(e) =>
                          onUpdateNotes(rec.founderId, e.target.value)
                        }
                        placeholder="Add reply note or next action..."
                        className="w-full min-w-[180px] rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-700 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                      />
                    </td>

                    <td className="px-4 py-3.5 text-right align-top">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenEditor(rec.founderId)}
                          className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRecord(rec.founderId)}
                          className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Remove from tracker"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between text-xs font-medium text-slate-500">
        <span>{label}</span>
        {icon}
      </div>
      <div className="font-mono-num mt-2 text-2xl font-bold text-slate-900">
        {value}
      </div>
    </div>
  );
}

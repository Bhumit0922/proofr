"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  Filter,
  Mail,
  MapPin,
  Search,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { OutreachRecord, RankedFounderMatch, Sector } from "@/types";

const SECTORS: ("All" | Sector)[] = [
  "All",
  "AI & Agents",
  "DevTools & SaaS",
  "Fintech",
  "SpaceTech & DeepTech",
  "Climate & EV",
  "Consumer Tech",
];

interface RankedListStepProps {
  matches: RankedFounderMatch[];
  outreachMap: Record<string, OutreachRecord>;
  onSelectFounder: (founderId: string) => void;
  onDraftEmail: (founderId: string) => void;
}

export function RankedListStep({
  matches,
  outreachMap,
  onSelectFounder,
  onDraftEmail,
}: RankedListStepProps) {
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState<"All" | Sector>("All");
  const [cityFilter, setCityFilter] = useState("All");

  const cities = useMemo(() => {
    const set = new Set(matches.map((m) => m.startup.hqCity));
    return ["All", ...Array.from(set)];
  }, [matches]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return matches.filter((m) => {
      if (sector !== "All" && m.startup.sector !== sector) return false;
      if (cityFilter !== "All" && m.startup.hqCity !== cityFilter) return false;
      if (!q) return true;
      const hay = [
        m.founder.name,
        m.founder.role,
        m.startup.name,
        m.startup.oneLiner,
        m.founder.education.join(" "),
        m.founder.pastCompanies.join(" "),
        m.startup.tags.join(" "),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [matches, query, sector, cityFilter]);

  return (
    <div className="space-y-5">
      {/* Header & Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Step 2 — Ranked Founders & Decision-Makers
            </h2>
            <p className="text-sm text-slate-500">
              Ranked by shared alma mater, past orgs, sector overlap, TF-IDF
              skill similarity, and hub fit.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Filter className="h-3.5 w-3.5" />
            Showing <strong className="text-slate-900">{filtered.length}</strong>{" "}
            of {matches.length} founders
          </div>
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search founder, startup, IIT/BITS, skill, or tag..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All Hubs" : c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SECTORS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSector(s)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                sector === s
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Ranked Cards */}
      <div className="space-y-3">
        {filtered.map((m, idx) => {
          const outreach = outreachMap[m.founder.id];
          const scoreTone =
            m.totalScore >= 75
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : m.totalScore >= 55
              ? "bg-indigo-50 text-indigo-700 border-indigo-200"
              : "bg-slate-100 text-slate-700 border-slate-200";

          return (
            <div
              key={m.founder.id}
              className="group rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-indigo-300 hover:shadow-sm sm:p-5"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-start gap-4">
                  {/* Rank & Avatar */}
                  <div className="flex flex-col items-center gap-1">
                    <span className="font-mono-num text-[11px] font-semibold text-slate-400">
                      #{idx + 1}
                    </span>
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                      {m.founder.firstName[0]}
                      {m.founder.lastName[0]}
                    </div>
                  </div>

                  {/* Main Details */}
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectFounder(m.founder.id)}
                        className="text-left text-base font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {m.founder.name}
                      </button>
                      <span className="text-xs text-slate-400">&bull;</span>
                      <span className="text-sm font-medium text-slate-600">
                        {m.founder.role} at{" "}
                        <strong className="text-slate-900">{m.startup.name}</strong>
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {m.startup.stage}
                      </span>
                      {outreach && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                          <UserCheck className="h-3 w-3" />
                          {outreach.status}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5 text-slate-400" />
                        {m.startup.sector}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {m.startup.hqCity}
                      </span>
                      <span>{m.founder.education[0]}</span>
                    </div>

                    {/* Why Relevant */}
                    <p className="text-sm text-slate-700">
                      <span className="font-medium text-slate-900">
                        Why relevant:{" "}
                      </span>
                      {m.relevanceSummary}
                    </p>

                    {/* Match Hook Pills */}
                    {m.hooks.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {m.hooks.map((h) => (
                          <span
                            key={h.label}
                            className="inline-flex items-center gap-1 rounded-md border border-indigo-100 bg-indigo-50/70 px-2 py-0.5 text-[11px] font-medium text-indigo-700"
                          >
                            <Sparkles className="h-3 w-3" />
                            {h.label}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Score + Actions */}
                <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-100 pt-3 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
                  <div
                    className={`font-mono-num inline-flex items-baseline gap-1 rounded-lg border px-3 py-1.5 ${scoreTone}`}
                  >
                    <span className="text-lg font-bold">{m.totalScore}</span>
                    <span className="text-[11px] font-medium opacity-75">
                      / 100 match
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectFounder(m.founder.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                    >
                      View Profile
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDraftEmail(m.founder.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-600"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Draft Email
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

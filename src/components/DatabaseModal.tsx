"use client";

import React, { useState } from "react";
import { Building2, ExternalLink, Search, X } from "lucide-react";
import { FOUNDERS, STARTUPS } from "@/data/startups";

interface DatabaseModalProps {
  open: boolean;
  onClose: () => void;
}

export function DatabaseModal({ open, onClose }: DatabaseModalProps) {
  const [filter, setFilter] = useState("");
  if (!open) return null;

  const q = filter.toLowerCase().trim();
  const visible = STARTUPS.filter(
    (s) =>
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.sector.toLowerCase().includes(q) ||
      s.hqCity.toLowerCase().includes(q) ||
      s.oneLiner.toLowerCase().includes(q)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Building2 className="h-4 w-4 text-indigo-600" />
              Curated Indian Startups Database ({STARTUPS.length} Startups &middot;{" "}
              {FOUNDERS.length} Founders)
            </h3>
            <p className="text-xs text-slate-500">
              Hand-curated across YC India, Peak XV Surge, Accel Atoms & high-conviction
              AI, DevTools, Fintech, SpaceTech & EV startups.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-100 px-6 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter startups by name, sector, or city..."
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-6">
          {visible.map((s) => {
            const founders = FOUNDERS.filter((f) => f.startupId === s.id);
            return (
              <div
                key={s.id}
                className="rounded-xl border border-slate-200 p-4 hover:border-indigo-200"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{s.name}</span>
                    <span className="rounded bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                      {s.sector}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {s.stage} &middot; {s.hqCity}
                    </span>
                  </div>
                  <a
                    href={s.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                  >
                    {s.domain}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{s.oneLiner}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-slate-500">
                  <span>
                    <strong className="text-slate-700">Founders:</strong>{" "}
                    {founders.map((f) => `${f.name} (${f.role})`).join(", ")}
                  </span>
                  <span>&bull;</span>
                  <span>
                    <strong className="text-slate-700">Pattern:</strong>{" "}
                    <code>{s.expectedEmailPattern}</code>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import type { ArgoProfile, OceanRegion, RegionKey, RegionStats } from "@/lib/types";

interface FloatExplorerProps {
  stats: Partial<Record<OceanRegion, RegionStats>>;
  profiles: ArgoProfile[];
  selectedRegion: RegionKey;
  onSelectRegion: (region: RegionKey) => void;
  selectedProfileId: string | null;
  onSelectProfile: (profile: ArgoProfile) => void;
  onAskAboutProfile: (profile: ArgoProfile) => void;
}

const REGION_META: Record<
  OceanRegion,
  { label: string; dotClass: string; badgeClass: string }
> = {
  indian_ocean: {
    label: "Indian Ocean",
    dotClass: "bg-[#22d3ee]",
    badgeClass: "text-[#22d3ee] bg-[#22d3ee]/10 border-[#22d3ee]/30",
  },
  arabian_sea: {
    label: "Arabian Sea",
    dotClass: "bg-[#f59e0b]",
    badgeClass: "text-[#f59e0b] bg-[#f59e0b]/10 border-[#f59e0b]/30",
  },
  bay_of_bengal: {
    label: "Bay of Bengal",
    dotClass: "bg-[#14b8a6]",
    badgeClass: "text-[#14b8a6] bg-[#14b8a6]/10 border-[#14b8a6]/30",
  },
};

export function FloatExplorer({
  stats,
  profiles,
  selectedRegion,
  onSelectRegion,
  selectedProfileId,
  onSelectProfile,
  onAskAboutProfile,
}: FloatExplorerProps) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles.filter((p) => {
      if (selectedRegion !== "all" && p.region !== selectedRegion) return false;
      if (!q) return true;
      return (
        p.wmo.toLowerCase().includes(q) ||
        p.file.toLowerCase().includes(q) ||
        p.institution.toLowerCase().includes(q)
      );
    });
  }, [profiles, selectedRegion, search]);

  const visibleProfiles = filtered.slice(0, 80);

  return (
    <aside className="flex flex-col h-full bg-[#0c1624] border-r border-[#1e334d] overflow-hidden">
      {/* Regional Coverage Summary */}
      <div className="p-3.5 border-b border-[#1e334d] space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#94a3b8]">
            Basin Coverage
          </h2>
          {selectedRegion !== "all" && (
            <button
              type="button"
              onClick={() => onSelectRegion("all")}
              className="text-[11px] text-[#22d3ee] hover:underline cursor-pointer"
            >
              Show all
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          {(Object.keys(REGION_META) as OceanRegion[]).map((key) => {
            const meta = REGION_META[key];
            const stat = stats[key];
            const isSelected = selectedRegion === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectRegion(isSelected ? "all" : key)}
                className={`w-full text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer flex items-center justify-between ${
                  isSelected
                    ? "bg-[#132236] border-[#22d3ee]/60"
                    : "bg-[#060d17]/60 border-[#1e334d] hover:border-[#2b476a]"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`h-2 w-2 rounded-full shrink-0 ${meta.dotClass}`} />
                  <span className="text-xs font-medium text-[#f1f5f9] truncate">
                    {meta.label}
                  </span>
                </div>
                <div className="text-right font-mono text-[11px] tabular-nums text-[#94a3b8]">
                  {stat ? `${stat.downloaded_profiles} profiles` : "—"}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-3 border-b border-[#1e334d]">
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter WMO ID, file, institution..."
            aria-label="Filter ARGO float profiles"
            className="w-full rounded-lg bg-[#060d17] border border-[#1e334d] px-3 py-1.5 text-xs text-[#f1f5f9] placeholder:text-[#64748b] focus:outline-none focus:border-[#22d3ee]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] text-[#64748b] hover:text-[#f1f5f9] cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#64748b] font-mono tabular-nums">
          <span>{filtered.length} matching floats</span>
          {filtered.length > 80 && <span>showing 80</span>}
        </div>
      </div>

      {/* Float List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        {visibleProfiles.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#64748b]">
            No float profiles match your filter.
          </div>
        ) : (
          visibleProfiles.map((p) => {
            const active = p.id === selectedProfileId;
            const meta = REGION_META[p.region];
            return (
              <div
                key={p.id}
                onClick={() => onSelectProfile(p)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectProfile(p);
                  }
                }}
                className={`rounded-lg border p-2.5 transition-colors cursor-pointer ${
                  active
                    ? "bg-[#132236] border-[#22d3ee]"
                    : "bg-[#060d17]/50 border-[#1e334d] hover:bg-[#132236]/60 hover:border-[#2b476a]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${meta.dotClass}`} />
                    <span className="font-mono text-xs font-semibold text-[#f1f5f9] tabular-nums">
                      WMO {p.wmo}
                    </span>
                    <span className="font-mono text-[11px] text-[#64748b] tabular-nums">
                      #{String(p.cycle).padStart(3, "0")}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAskAboutProfile(p);
                    }}
                    className="text-[10px] font-medium px-1.5 py-0.5 rounded border border-[#1e334d] text-[#22d3ee] hover:bg-[#22d3ee]/10 cursor-pointer shrink-0"
                  >
                    Ask AI
                  </button>
                </div>

                <div className="mt-1.5 grid grid-cols-2 gap-x-2 gap-y-0.5 font-mono text-[11px] text-[#94a3b8] tabular-nums">
                  <span>
                    {p.latitude.toFixed(2)}°, {p.longitude.toFixed(2)}°
                  </span>
                  <span className="text-right">
                    {p.depth_range[0].toFixed(0)}–{p.depth_range[1].toFixed(0)} dbar
                  </span>
                  <span className="text-[#f59e0b]">
                    {p.temp_range[0].toFixed(1)}–{p.temp_range[1].toFixed(1)} °C
                  </span>
                  <span className="text-right text-[#14b8a6]">
                    {p.sal_range[0].toFixed(2)}–{p.sal_range[1].toFixed(2)} psu
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}

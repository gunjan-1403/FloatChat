"use client";

import type { RegionKey } from "@/lib/types";

export type MobileTab = "chat" | "floats" | "map";

interface HeaderBarProps {
  selectedRegion: RegionKey;
  onSelectRegion: (region: RegionKey) => void;
  apiOnline: boolean | null;
  apiDetail?: string;
  mobileTab: MobileTab;
  onSelectMobileTab: (tab: MobileTab) => void;
  totalProfiles: number;
}

const REGION_OPTIONS: { key: RegionKey; label: string }[] = [
  { key: "all", label: "All Basins" },
  { key: "indian_ocean", label: "Indian Ocean" },
  { key: "arabian_sea", label: "Arabian Sea" },
  { key: "bay_of_bengal", label: "Bay of Bengal" },
];

export function HeaderBar({
  selectedRegion,
  onSelectRegion,
  apiOnline,
  apiDetail,
  mobileTab,
  onSelectMobileTab,
  totalProfiles,
}: HeaderBarProps) {
  return (
    <header className="h-14 shrink-0 border-b border-[#1e334d] bg-[#0c1624]/95 backdrop-blur px-4 flex items-center justify-between gap-3">
      {/* Brand */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="h-8 w-8 rounded-lg bg-[#132236] border border-[#1e334d] flex items-center justify-center text-[#22d3ee] shrink-0">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="w-4 h-4"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 15c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 3-1 3-1M3 10c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 3-1 3-1"
            />
            <circle cx="12" cy="5" r="1.5" fill="currentColor" stroke="none" />
          </svg>
        </div>
        <div className="flex items-baseline gap-2 truncate">
          <span className="font-semibold tracking-tight text-[#f1f5f9] text-sm sm:text-base">
            FloatChat
          </span>
          <span className="hidden sm:inline-block font-mono text-[11px] uppercase tracking-wider text-[#64748b]">
            ARGO Telemetry · {totalProfiles} profiles
          </span>
        </div>
      </div>

      {/* Region Filter Pills (Desktop) */}
      <nav
        aria-label="Ocean basin filter"
        className="hidden md:flex items-center gap-1 rounded-lg bg-[#060d17] p-1 border border-[#1e334d]"
      >
        {REGION_OPTIONS.map((opt) => {
          const active = selectedRegion === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => onSelectRegion(opt.key)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-[#132236] text-[#22d3ee] border border-[#22d3ee]/40"
                  : "text-[#94a3b8] hover:text-[#f1f5f9] border border-transparent"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </nav>

      {/* Mobile Tab Switcher + Backend Health */}
      <div className="flex items-center gap-2">
        <div className="flex xl:hidden items-center gap-1 rounded-lg bg-[#060d17] p-1 border border-[#1e334d]">
          {(["chat", "floats", "map"] as MobileTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => onSelectMobileTab(tab)}
              className={`px-2 py-1 rounded text-xs font-medium capitalize cursor-pointer ${
                mobileTab === tab
                  ? "bg-[#132236] text-[#22d3ee]"
                  : "text-[#94a3b8] hover:text-[#f1f5f9]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div
          title={apiDetail ?? (apiOnline ? "FloatChat Agent API online" : "Checking API...")}
          className="flex items-center gap-2 rounded-full border border-[#1e334d] bg-[#060d17] px-2.5 py-1 text-xs"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              apiOnline === null
                ? "bg-[#64748b] animate-pulse"
                : apiOnline
                  ? "bg-[#10b981] shadow-[0_0_8px_#10b981]"
                  : "bg-[#f43f5e]"
            }`}
          />
          <span className="hidden sm:inline font-mono text-[11px] text-[#94a3b8]">
            {apiOnline === null ? "Checking" : apiOnline ? "Agent Online" : "Agent Offline"}
          </span>
        </div>
      </div>
    </header>
  );
}

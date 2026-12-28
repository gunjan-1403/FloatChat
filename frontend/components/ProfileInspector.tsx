"use client";

import type { ArgoProfile, OceanRegion } from "@/lib/types";

interface ProfileInspectorProps {
  profile: ArgoProfile | null;
  onAskAboutProfile: (profile: ArgoProfile) => void;
}

const REGION_LABEL: Record<OceanRegion, string> = {
  indian_ocean: "Indian Ocean",
  arabian_sea: "Arabian Sea",
  bay_of_bengal: "Bay of Bengal",
};

function MetricRangeBar({
  label,
  min,
  max,
  domainMin,
  domainMax,
  unit,
  barColor,
}: {
  label: string;
  min: number;
  max: number;
  domainMin: number;
  domainMax: number;
  unit: string;
  barColor: string;
}) {
  const span = Math.max(domainMax - domainMin, 0.001);
  const leftPct = Math.max(0, Math.min(100, ((min - domainMin) / span) * 100));
  const rightPct = Math.max(0, Math.min(100, ((max - domainMin) / span) * 100));
  const widthPct = Math.max(4, rightPct - leftPct);

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#94a3b8]">{label}</span>
        <span className="font-mono text-[#f1f5f9] tabular-nums">
          {min.toFixed(2)} – {max.toFixed(2)} {unit}
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-[#060d17] border border-[#1e334d] relative overflow-hidden">
        <div
          className="absolute top-0 bottom-0 rounded-full"
          style={{
            left: `${leftPct}%`,
            width: `${widthPct}%`,
            backgroundColor: barColor,
          }}
        />
      </div>
    </div>
  );
}

export function ProfileInspector({
  profile,
  onAskAboutProfile,
}: ProfileInspectorProps) {
  if (!profile) {
    return (
      <div className="flex-1 p-4 flex flex-col items-center justify-center text-center text-xs text-[#64748b]">
        <p className="max-w-[220px]">
          Select any float from the Explorer or Basin Map to inspect its CTD
          depth, temperature, and salinity telemetry.
        </p>
      </div>
    );
  }

  const formattedDate = profile.date
    ? profile.date.replace("T", " ").slice(0, 16) + " UTC"
    : "Unknown";

  return (
    <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#22d3ee]">
            {REGION_LABEL[profile.region]}
          </div>
          <h3 className="text-base font-semibold font-mono text-[#f1f5f9] tabular-nums">
            WMO {profile.wmo}{" "}
            <span className="text-xs font-normal text-[#94a3b8]">
              Cycle #{String(profile.cycle).padStart(3, "0")}
            </span>
          </h3>
        </div>
        <span className="rounded border border-[#1e334d] bg-[#060d17] px-2 py-0.5 font-mono text-[10px] text-[#94a3b8]">
          {profile.institution}
        </span>
      </div>

      {/* Metadata Grid */}
      <div className="grid grid-cols-2 gap-2 rounded-lg border border-[#1e334d] bg-[#060d17]/70 p-2.5 text-xs">
        <div>
          <div className="text-[10px] uppercase text-[#64748b]">Coordinates</div>
          <div className="font-mono text-[#f1f5f9] tabular-nums">
            {profile.latitude.toFixed(3)}°, {profile.longitude.toFixed(3)}°
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-[#64748b]">Observed</div>
          <div className="font-mono text-[#f1f5f9] tabular-nums truncate">
            {formattedDate}
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-[#64748b]">Platform</div>
          <div className="font-mono text-[#94a3b8]">{profile.platform_type}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-[#64748b]">Source File</div>
          <div className="font-mono text-[#94a3b8] truncate" title={profile.file}>
            {profile.file}
          </div>
        </div>
      </div>

      {/* CTD Telemetry Bars */}
      <div className="space-y-3 rounded-lg border border-[#1e334d] bg-[#060d17]/70 p-3">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8]">
          CTD Profile Span
        </div>
        <MetricRangeBar
          label="Pressure / Depth"
          min={profile.depth_range[0]}
          max={profile.depth_range[1]}
          domainMin={0}
          domainMax={2200}
          unit="dbar"
          barColor="#22d3ee"
        />
        <MetricRangeBar
          label="Temperature"
          min={profile.temp_range[0]}
          max={profile.temp_range[1]}
          domainMin={0}
          domainMax={34}
          unit="°C"
          barColor="#f59e0b"
        />
        <MetricRangeBar
          label="Salinity"
          min={profile.sal_range[0]}
          max={profile.sal_range[1]}
          domainMin={32}
          domainMax={38}
          unit="psu"
          barColor="#14b8a6"
        />
      </div>

      {/* Parameters */}
      {profile.parameters.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {profile.parameters.map((param) => (
            <span
              key={param}
              className="rounded-md border border-[#1e334d] bg-[#132236] px-2 py-0.5 font-mono text-[10px] text-[#94a3b8]"
            >
              {param}
            </span>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => onAskAboutProfile(profile)}
        className="w-full rounded-lg bg-[#22d3ee] hover:bg-[#38bdf8] text-[#060d17] font-semibold text-xs py-2 px-3 transition-colors cursor-pointer"
      >
        Analyze WMO {profile.wmo} with FloatChat
      </button>
    </div>
  );
}

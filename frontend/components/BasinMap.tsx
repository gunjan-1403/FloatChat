"use client";

import { useMemo } from "react";
import type { ArgoProfile, OceanRegion, RegionKey } from "@/lib/types";

interface BasinMapProps {
  profiles: ArgoProfile[];
  selectedRegion: RegionKey;
  selectedProfileId: string | null;
  onSelectProfile: (profile: ArgoProfile) => void;
}

const LON_MIN = 30;
const LON_MAX = 110;
const LAT_MIN = -45;
const LAT_MAX = 30;
const WIDTH = 360;
const HEIGHT = 260;

function project(lat: number, lon: number): { x: number; y: number } {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * WIDTH;
  const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * HEIGHT;
  return {
    x: Math.max(4, Math.min(WIDTH - 4, x)),
    y: Math.max(4, Math.min(HEIGHT - 4, y)),
  };
}

const REGION_COLORS: Record<OceanRegion, string> = {
  indian_ocean: "#22d3ee",
  arabian_sea: "#f59e0b",
  bay_of_bengal: "#14b8a6",
};

export function BasinMap({
  profiles,
  selectedRegion,
  selectedProfileId,
  onSelectProfile,
}: BasinMapProps) {
  const visible = useMemo(() => {
    return profiles.filter(
      (p) => selectedRegion === "all" || p.region === selectedRegion
    );
  }, [profiles, selectedRegion]);

  const lonTicks = [40, 60, 80, 100];
  const latTicks = [20, 0, -20, -40];

  return (
    <div className="p-3.5 border-b border-[#1e334d]">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#94a3b8]">
          Basin Telemetry Map
        </h2>
        <span className="font-mono text-[11px] text-[#64748b] tabular-nums">
          {visible.length} floats
        </span>
      </div>

      <div className="relative rounded-lg border border-[#1e334d] bg-[#060d17] overflow-hidden">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Indian Ocean ARGO float positions"
        >
          {/* Graticule Grid */}
          {lonTicks.map((lon) => {
            const { x } = project(0, lon);
            return (
              <g key={`lon-${lon}`}>
                <line
                  x1={x}
                  y1={0}
                  x2={x}
                  y2={HEIGHT}
                  stroke="#1e334d"
                  strokeWidth="0.6"
                  strokeDasharray="2 3"
                />
                <text
                  x={x + 2}
                  y={HEIGHT - 4}
                  fill="#64748b"
                  fontSize="8"
                  fontFamily="monospace"
                >
                  {lon}°E
                </text>
              </g>
            );
          })}
          {latTicks.map((lat) => {
            const { y } = project(lat, LON_MIN);
            return (
              <g key={`lat-${lat}`}>
                <line
                  x1={0}
                  y1={y}
                  x2={WIDTH}
                  y2={y}
                  stroke="#1e334d"
                  strokeWidth={lat === 0 ? "0.9" : "0.6"}
                  strokeDasharray={lat === 0 ? undefined : "2 3"}
                />
                <text
                  x={4}
                  y={y - 3}
                  fill="#64748b"
                  fontSize="8"
                  fontFamily="monospace"
                >
                  {lat === 0 ? "0°" : lat > 0 ? `${lat}°N` : `${Math.abs(lat)}°S`}
                </text>
              </g>
            );
          })}

          {/* Simplified landmass silhouettes for spatial context */}
          {/* Arabian Peninsula & East Africa */}
          <path
            d="M 0,0 L 125,0 L 120,25 L 105,40 L 82,58 L 60,72 L 50,95 L 40,120 L 22,155 L 0,180 Z"
            fill="#0c1624"
            stroke="#1e334d"
            strokeWidth="0.8"
          />
          {/* Indian Subcontinent */}
          <path
            d="M 165,0 L 235,0 L 230,30 L 210,55 L 195,80 L 185,62 L 170,32 Z"
            fill="#0c1624"
            stroke="#1e334d"
            strokeWidth="0.8"
          />
          {/* Southeast Asia / Sumatra */}
          <path
            d="M 275,0 L 360,0 L 360,115 L 330,105 L 305,78 L 285,42 Z"
            fill="#0c1624"
            stroke="#1e334d"
            strokeWidth="0.8"
          />
          {/* Western Australia */}
          <path
            d="M 340,195 L 360,190 L 360,260 L 325,260 L 332,225 Z"
            fill="#0c1624"
            stroke="#1e334d"
            strokeWidth="0.8"
          />

          {/* Basin Labels */}
          <text
            x={132}
            y={56}
            fill="#f59e0b"
            fillOpacity="0.45"
            fontSize="7"
            fontFamily="monospace"
            letterSpacing="1"
          >
            ARABIAN SEA
          </text>
          <text
            x={216}
            y={64}
            fill="#14b8a6"
            fillOpacity="0.45"
            fontSize="7"
            fontFamily="monospace"
            letterSpacing="1"
          >
            BAY OF BENGAL
          </text>
          <text
            x={145}
            y={175}
            fill="#22d3ee"
            fillOpacity="0.35"
            fontSize="8"
            fontFamily="monospace"
            letterSpacing="1.5"
          >
            INDIAN OCEAN
          </text>

          {/* Float Markers */}
          {visible.map((p) => {
            const { x, y } = project(p.latitude, p.longitude);
            const selected = p.id === selectedProfileId;
            const color = REGION_COLORS[p.region];
            return (
              <g
                key={p.id}
                onClick={() => onSelectProfile(p)}
                className="cursor-pointer"
              >
                {selected && (
                  <circle
                    cx={x}
                    cy={y}
                    r={7}
                    fill="none"
                    stroke="#f1f5f9"
                    strokeWidth="1.4"
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={selected ? 3.8 : 2.3}
                  fill={color}
                  fillOpacity={selected ? 1 : 0.72}
                >
                  <title>
                    {`WMO ${p.wmo} (#${p.cycle}) | ${p.latitude.toFixed(2)}°, ${p.longitude.toFixed(2)}°`}
                  </title>
                </circle>
              </g>
            );
          })}
        </svg>

        {/* Legend */}
        <div className="flex items-center justify-between px-2.5 py-1.5 bg-[#0c1624]/90 border-t border-[#1e334d] text-[10px] font-mono text-[#94a3b8]">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#22d3ee]" /> Indian
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#f59e0b]" /> Arabian
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#14b8a6]" /> Bengal
          </span>
        </div>
      </div>
    </div>
  );
}

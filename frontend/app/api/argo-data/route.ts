import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import type { ArgoProfile, OceanRegion, RegionStats } from "@/lib/types";

interface RawProfile {
  file: string;
  float_wmo?: string;
  cycle_number?: string | number;
  date?: string;
  latitude?: number;
  longitude?: number;
  institution?: string;
  platform_type?: string;
  parameters?: string[];
  depth_range?: [number, number];
  temp_range?: [number, number];
  sal_range?: [number, number];
}

const REGIONS: OceanRegion[] = ["indian_ocean", "arabian_sea", "bay_of_bengal"];

function parseWmoAndCycle(raw: RawProfile): { wmo: string; cycle: number } {
  const match = raw.file.match(/[RD](\d+)_(\d+)/);
  const wmo =
    raw.float_wmo && raw.float_wmo !== "Unknown"
      ? String(raw.float_wmo)
      : match?.[1] ?? "Unknown";
  const cycle =
    raw.cycle_number !== undefined &&
    raw.cycle_number !== "Unknown" &&
    !Number.isNaN(Number(raw.cycle_number))
      ? Number(raw.cycle_number)
      : match?.[2]
        ? Number(match[2])
        : 0;
  return { wmo, cycle };
}

export async function GET() {
  try {
    const dataRoot = path.resolve(process.cwd(), "..", "real_argo_data");
    const statsPath = path.join(dataRoot, "collection_stats_all_regions.json");
    const statsRaw = await fs.readFile(statsPath, "utf-8");
    const stats = JSON.parse(statsRaw) as Record<OceanRegion, RegionStats>;

    const profileGroups = await Promise.all(
      REGIONS.map(async (region) => {
        const filePath = path.join(
          dataRoot,
          "profiles",
          "processed",
          `${region}_profiles_summary.json`
        );
        const content = await fs.readFile(filePath, "utf-8");
        const items = JSON.parse(content) as RawProfile[];

        return items
          .filter(
            (item) =>
              typeof item.latitude === "number" &&
              typeof item.longitude === "number"
          )
          .map((item): ArgoProfile => {
            const { wmo, cycle } = parseWmoAndCycle(item);
            return {
              id: `${region}-${item.file}`,
              file: item.file,
              region,
              wmo,
              cycle,
              date: item.date ?? "",
              latitude: item.latitude ?? 0,
              longitude: item.longitude ?? 0,
              institution: item.institution ?? "Unknown",
              platform_type: item.platform_type ?? "Unknown",
              parameters: item.parameters ?? [],
              depth_range: item.depth_range ?? [0, 0],
              temp_range: item.temp_range ?? [0, 0],
              sal_range: item.sal_range ?? [0, 0],
            };
          });
      })
    );

    const profiles = profileGroups
      .flat()
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

    return NextResponse.json({
      stats,
      profiles,
      totalProfiles: profiles.length,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load ARGO dataset";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

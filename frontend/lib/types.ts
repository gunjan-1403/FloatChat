export type RegionKey = "all" | "indian_ocean" | "arabian_sea" | "bay_of_bengal";

export type OceanRegion = Exclude<RegionKey, "all">;

export interface RegionStats {
  region: OceanRegion;
  total_index_records: number;
  regional_records: number;
  downloaded_profiles: number;
  collection_date: string;
}

export interface ArgoProfile {
  id: string;
  file: string;
  region: OceanRegion;
  wmo: string;
  cycle: number;
  date: string;
  latitude: number;
  longitude: number;
  institution: string;
  platform_type: string;
  parameters: string[];
  depth_range: [number, number];
  temp_range: [number, number];
  sal_range: [number, number];
}

export interface ArgoDatasetResponse {
  stats: Record<OceanRegion, RegionStats>;
  profiles: ArgoProfile[];
  totalProfiles: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  region?: RegionKey;
  isError?: boolean;
}

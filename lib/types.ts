/**
 * Administrative hierarchy of Bangladesh:
 *
 *   Division (8) > District (64) > Upazila (~497) > Union (~4,541)
 *                                > Thana (metropolitan police areas)
 *
 * Records live in /data/*.json. TODO(roadmap: database): these shapes map 1:1 to tables.
 */
export type AdminLevel = 'division' | 'district' | 'upazila' | 'union' | 'thana';

interface AdminUnit {
  /** Stable key, used by parent_id. Equals `code` whenever BBS has assigned one. */
  id: string;
  level: AdminLevel;
  /** BBS geocode, e.g. "BD30". Null for recently created units that have none yet. */
  code: string | null;
  name_bn: string;
  name_en: string;
  /** `id` of the unit one level up; null for divisions. */
  parent_id: string | null;
  /** URL of the GeoJSON file containing this unit's outline, or null if not available yet. */
  geojson_path: string | null;
}

export interface Division extends AdminUnit {
  level: 'division';
  parent_id: null;
}

export interface District extends AdminUnit {
  level: 'district';
  /** Division id */
  parent_id: string;
}

export interface Upazila extends AdminUnit {
  level: 'upazila';
  /** District id */
  parent_id: string;
}

export interface Union extends AdminUnit {
  level: 'union';
  /** Upazila id */
  parent_id: string;
}

export interface Thana extends AdminUnit {
  level: 'thana';
  /** District id */
  parent_id: string;
}

export interface DivisionStats {
  population: number;
  area_km2: number;
}

/** The minimum needed to show and link to a place. */
export type Place = Pick<AdminUnit, 'id' | 'name_bn' | 'name_en'>;

export interface DistrictSummary extends Place {
  /** Used in the address of the district's page: /explore/<slug> */
  slug: string;
  upazilas: Place[];
}

/** What the map and explore pages need to know about one division. */
export interface DivisionSummary extends Place {
  stats: DivisionStats;
  districts: DistrictSummary[];
}

export interface BoundaryProperties extends Place {
  parent_id: string | null;
}

export type BoundaryCollection = GeoJSON.FeatureCollection<
  GeoJSON.Polygon | GeoJSON.MultiPolygon,
  BoundaryProperties
>;

export type LocalText = Record<'bn' | 'en', string>;

interface RouteStop {
  name: LocalText;
  /** [longitude, latitude] */
  position: [number, number];
}

/** Price range in taka, as reported by the listed sources. */
export interface Fare {
  item: LocalText;
  low: number;
  high: number;
  note?: LocalText;
}

/** A one-page travel guide; see data/travel. */
export interface CheatSheet {
  slug: string;
  district_id: string;
  /** Date the prices were last collected from the sources, as YYYY-MM-DD. */
  collected: string;
  name: LocalText;
  summary: LocalText;
  start: RouteStop;
  end: RouteStop;
  journey: LocalText;
  /** Something every visitor must know first, such as a closed season. */
  alert?: LocalText;
  steps: LocalText[];
  fares: Fare[];
  tips: LocalText[];
  sources: { title: string; url: string }[];
}

export interface EmergencyNumber {
  number: string;
  label: LocalText;
  source: string;
}

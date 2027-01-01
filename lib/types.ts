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

/** What the map and explore pages need to know about one division. */
export interface DivisionSummary extends Pick<Division, 'id' | 'name_bn' | 'name_en'> {
  stats: DivisionStats;
  districts: Pick<District, 'id' | 'name_bn' | 'name_en'>[];
}

export interface BoundaryProperties {
  id: string;
  name_bn: string;
  name_en: string;
}

export type BoundaryCollection = GeoJSON.FeatureCollection<
  GeoJSON.Polygon | GeoJSON.MultiPolygon,
  BoundaryProperties
>;

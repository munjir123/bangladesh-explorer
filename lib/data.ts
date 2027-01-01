import 'server-only';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import districtsJson from '@/data/districts.json';
import statsJson from '@/data/division-stats.json';
import divisionsJson from '@/data/divisions.json';
import upazilasJson from '@/data/upazilas.json';
import type {
  BoundaryCollection,
  District,
  DistrictSummary,
  Division,
  DivisionStats,
  DivisionSummary,
  Place,
  Upazila,
} from './types';

/**
 * The only module that knows where data is stored.
 * TODO(roadmap: database): replace these bodies with queries; callers stay the same.
 * TODO(roadmap: union/thana pages): data/unions.json and data/thanas.json are ready to be
 * loaded here in the same way.
 */
const divisions = divisionsJson as Division[];
const districts = districtsJson as District[];
const upazilas = upazilasJson as Upazila[];
const divisionStats: Record<string, DivisionStats> = statsJson.divisions;

const toPlace = ({ id, name_bn, name_en }: Place): Place => ({ id, name_bn, name_en });

/** "Cox's Bazar" becomes "coxs-bazar". */
const toSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/'/g, '')
    .replace(/[^a-z0-9]+/g, '-');

const toDistrictSummary = (district: District): DistrictSummary => ({
  ...toPlace(district),
  slug: toSlug(district.name_en),
  upazilas: upazilas.filter((upazila) => upazila.parent_id === district.id).map(toPlace),
});

export function getDivisionSummaries(): DivisionSummary[] {
  return divisions.map((division) => {
    const stats = divisionStats[division.id];
    if (!stats) throw new Error(`data/division-stats.json has no entry for ${division.id}`);
    return {
      ...toPlace(division),
      stats,
      districts: districts
        .filter((district) => district.parent_id === division.id)
        .map(toDistrictSummary),
    };
  });
}

/** Every district together with the division it belongs to. */
export function getDistrictPages(): { district: DistrictSummary; division: DivisionSummary }[] {
  return getDivisionSummaries().flatMap((division) =>
    division.districts.map((district) => ({ district, division })),
  );
}

/**
 * Files in /data/geojson that are published at /geojson/<file>.
 * Add a name here after dropping in a new boundary file (e.g. 'upazilas.geojson').
 */
export const GEOJSON_FILES = ['divisions.geojson', 'districts.geojson'] as const;
type GeojsonFile = (typeof GEOJSON_FILES)[number];

export function readGeojson(file: GeojsonFile): Promise<string> {
  return readFile(path.join(process.cwd(), 'data', 'geojson', file), 'utf8');
}

export async function getBoundaries(file: GeojsonFile): Promise<BoundaryCollection> {
  return JSON.parse(await readGeojson(file));
}

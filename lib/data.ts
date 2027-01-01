import 'server-only';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import districtsJson from '@/data/districts.json';
import statsJson from '@/data/division-stats.json';
import divisionsJson from '@/data/divisions.json';
import type {
  BoundaryCollection,
  District,
  Division,
  DivisionStats,
  DivisionSummary,
} from './types';

/**
 * The only module that knows where data is stored.
 * TODO(roadmap: database): replace these bodies with queries; callers stay the same.
 * TODO(roadmap: upazila/union/thana pages): data/upazilas.json, unions.json and thanas.json
 * are ready to be loaded here in the same way.
 */
const divisions = divisionsJson as Division[];
const districts = districtsJson as District[];
const divisionStats: Record<string, DivisionStats> = statsJson.divisions;

export function getDivisionSummaries(): DivisionSummary[] {
  return divisions.map(({ id, name_bn, name_en }) => {
    const stats = divisionStats[id];
    if (!stats) throw new Error(`data/division-stats.json has no entry for ${id}`);
    return {
      id,
      name_bn,
      name_en,
      stats,
      districts: districts
        .filter((district) => district.parent_id === id)
        .map((district) => ({
          id: district.id,
          name_bn: district.name_bn,
          name_en: district.name_en,
        })),
    };
  });
}

/**
 * Files in /data/geojson that are published at /geojson/<file>.
 * Add a name here after dropping in a new boundary file (e.g. 'districts.geojson').
 */
export const GEOJSON_FILES = ['divisions.geojson'] as const;
type GeojsonFile = (typeof GEOJSON_FILES)[number];

export function readGeojson(file: GeojsonFile): Promise<string> {
  return readFile(path.join(process.cwd(), 'data', 'geojson', file), 'utf8');
}

export async function getDivisionBoundaries(): Promise<BoundaryCollection> {
  return JSON.parse(await readGeojson('divisions.geojson'));
}

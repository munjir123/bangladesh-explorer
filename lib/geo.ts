import type { Polygon, MultiPolygon, Position } from 'geojson';
import polylabel from 'polylabel';
import { SILHOUETTE_SIZE } from './quiz';
import type { BoundaryCollection } from './types';

type Area = Polygon | MultiPolygon;

const polygonsOf = (geometry: Area): Position[][][] =>
  geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;

const xy = (position: Position): [number, number] => [position[0] ?? 0, position[1] ?? 0];

/** Shrinks longitudes so shapes keep their real proportions at Bangladesh's latitude. */
const LON_SCALE = Math.cos((23.685 * Math.PI) / 180);

export type Projection = (position: Position) => [number, number];

/** Builds a projection that fits all given shapes into a width x height box. */
export function fitProjection(
  geometries: Area[],
  width: number,
  height: number,
  padding = 0,
): Projection {
  let [minX, minY, maxX, maxY] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const position of geometries.flatMap((g) => polygonsOf(g).flat(2))) {
    const [lon, lat] = xy(position);
    minX = Math.min(minX, lon * LON_SCALE);
    maxX = Math.max(maxX, lon * LON_SCALE);
    minY = Math.min(minY, lat);
    maxY = Math.max(maxY, lat);
  }
  const scale = Math.min(
    (width - 2 * padding) / (maxX - minX),
    (height - 2 * padding) / (maxY - minY),
  );
  const offsetX = (width - (maxX - minX) * scale) / 2;
  const offsetY = (height - (maxY - minY) * scale) / 2;
  return (position) => {
    const [lon, lat] = xy(position);
    return [offsetX + (lon * LON_SCALE - minX) * scale, offsetY + (maxY - lat) * scale];
  };
}

/** Converts an outline to an SVG path, dropping points that land on the same pixel. */
export function toSvgPath(geometry: Area, project: Projection): string {
  return polygonsOf(geometry)
    .flat()
    .map((ring) => {
      const points = ring.map((position) => project(position).map(Math.round).join(' '));
      const distinct = points.filter((point, index) => point !== points[index - 1]);
      return distinct.length > 3 ? `M${distinct.join('L')}Z` : '';
    })
    .join('');
}

/** The point furthest from any edge, where a label fits best. Returns [lon, lat]. */
export function labelPoint(geometry: Area): [number, number] {
  let best = { lon: 0, lat: 0, distance: -1 };
  for (const rings of polygonsOf(geometry)) {
    const point = polylabel(rings as [number, number][][], 0.01);
    if (point.distance > best.distance) {
      best = { lon: point[0] ?? 0, lat: point[1] ?? 0, distance: point.distance };
    }
  }
  return [best.lon, best.lat];
}

/**
 * Ids of the areas that share a border with the given one. Our boundary files keep identical
 * points along shared borders, so two points in common mean a common edge.
 */
export function neighbourIds({ features }: BoundaryCollection, id: string): string[] {
  const pointsOf = (geometry: Area) => new Set(polygonsOf(geometry).flat(2).map(String));
  const own = features.find(({ properties }) => properties.id === id);
  if (!own) return [];
  const ownPoints = pointsOf(own.geometry);
  return features
    .filter((feature) => feature !== own)
    .filter(({ geometry }) => {
      const shared = Array.from(pointsOf(geometry)).filter((point) => ownPoints.has(point));
      return shared.length >= 2;
    })
    .map(({ properties }) => properties.id);
}

export interface Label {
  text: string;
  x: number;
  y: number;
}

/**
 * Moves labels up or down where they would cover each other. Earlier labels keep their place,
 * so put the most important one first. Widths are estimates, as there is no browser to measure in.
 */
export function separateLabels<T extends Label>(labels: T[], fontSize: number): T[] {
  // Combining vowel signs do not add width, which matters for Bangla.
  const width = ({ text }: Label) => text.replace(/\p{Mn}/gu, '').length * fontSize * 0.55;
  const steps = [0, 0.5, -0.5, 1, -1, 1.5, -1.5].map((step) => step * fontSize);
  const placed: T[] = [];
  for (const label of labels) {
    const isFree = (y: number) =>
      placed.every(
        (other) =>
          Math.abs(other.x - label.x) > (width(other) + width(label)) / 2 ||
          Math.abs(other.y - y) >= fontSize,
      );
    const step = steps.find((candidate) => isFree(label.y + candidate)) ?? 0;
    placed.push({ ...label, y: label.y + step });
  }
  return placed;
}

/** One area on its own, filling the square in which quiz outlines are drawn. */
export function toSilhouette(geometry: Area): string {
  return toSvgPath(geometry, fitProjection([geometry], SILHOUETTE_SIZE, SILHOUETTE_SIZE, 10));
}

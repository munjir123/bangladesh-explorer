import type { Polygon, MultiPolygon, Position } from 'geojson';
import polylabel from 'polylabel';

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

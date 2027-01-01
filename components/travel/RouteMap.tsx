import type { Locale } from '@/i18n/routing';
import { getBoundaries } from '@/lib/data';
import { fitProjection, toSvgPath } from '@/lib/geo';
import type { CheatSheet } from '@/lib/types';

const WIDTH = 300;
const HEIGHT = 400;
/** Room under the country for the label of a stop in the far south. */
const LABEL_SPACE = 42;
/** East of this, a centred label could leave the map, so it is aligned to the edge instead. */
const EAST_EDGE = 235;
const OUTLINE_ID = 'bangladesh-outline';

async function getMap() {
  const { features } = await getBoundaries('districts.geojson');
  const geometries = features.map(({ geometry }) => geometry);
  return { features, project: fitProjection(geometries, WIDTH, HEIGHT, 6) };
}

/**
 * The shape of the country, which every RouteMap on the page refers to. Render it once per page:
 * it is by far the largest part of a map, so repeating it would make the overview slow to load.
 */
export async function CountryOutline() {
  const { features, project } = await getMap();
  return (
    <svg aria-hidden className="absolute size-0">
      <path
        id={OUTLINE_ID}
        d={features.map(({ geometry }) => toSvgPath(geometry, project)).join('')}
      />
    </svg>
  );
}

/** The country with the destination's district highlighted and a line from start to end. */
export async function RouteMap({
  sheet,
  locale,
  label,
}: {
  sheet: CheatSheet;
  locale: Locale;
  label: string;
}) {
  const { features, project } = await getMap();
  const district = features.find(({ properties }) => properties.id === sheet.district_id);
  const stops = [sheet.start, sheet.end].map(({ name, position }) => {
    const [x, y] = project(position);
    return { name: name[locale], x, y };
  });
  const northernY = Math.min(...stops.map(({ y }) => y));

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${WIDTH} ${HEIGHT + LABEL_SPACE}`}
      className="h-full w-full"
    >
      <use href={`#${OUTLINE_ID}`} className="fill-leaf/20" />
      {district && <path d={toSvgPath(district.geometry, project)} className="fill-leaf" />}
      <path
        d={`M${stops.map(({ x, y }) => `${x} ${y}`).join('L')}`}
        className="stroke-alta [stroke-dasharray:7_4] [stroke-width:3]"
      />
      {stops.map(({ name, x, y }) => (
        <g key={name}>
          <circle cx={x} cy={y} r={6} className="fill-alta stroke-surface [stroke-width:2]" />
          <text
            x={x > EAST_EDGE ? WIDTH - 3 : x}
            // Labels point away from each other, so that nearby stops stay readable.
            y={y === northernY ? y - 14 : y + 25}
            textAnchor={x > EAST_EDGE ? 'end' : 'middle'}
            className="fill-ink stroke-surface text-[19px] font-semibold [paint-order:stroke] [stroke-linejoin:round] [stroke-width:5]"
          >
            {name}
          </text>
        </g>
      ))}
    </svg>
  );
}

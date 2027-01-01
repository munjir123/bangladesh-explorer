import type { Locale } from '@/i18n/routing';
import { getBoundaries } from '@/lib/data';
import { fitProjection, toSvgPath } from '@/lib/geo';
import type { CheatSheet } from '@/lib/types';

const WIDTH = 300;
const HEIGHT = 400;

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
  const { features } = await getBoundaries('districts.geojson');
  const project = fitProjection(
    features.map(({ geometry }) => geometry),
    WIDTH,
    HEIGHT,
    6,
  );
  const stops = [sheet.start, sheet.end].map(({ name, position }) => {
    const [x, y] = project(position);
    return { name: name[locale], x, y };
  });

  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-full w-full">
      {features.map(({ properties, geometry }) => (
        <path
          key={properties.id}
          d={toSvgPath(geometry, project)}
          className={properties.id === sheet.district_id ? 'fill-leaf' : 'fill-leaf/20'}
        />
      ))}
      <path
        d={`M${stops.map(({ x, y }) => `${x} ${y}`).join('L')}`}
        className="stroke-alta [stroke-dasharray:7_4] [stroke-width:3]"
      />
      {stops.map(({ name, x, y }) => (
        <g key={name}>
          <circle cx={x} cy={y} r={6} className="fill-alta stroke-surface [stroke-width:2]" />
          <text
            x={x}
            y={y - 14}
            textAnchor="middle"
            className="fill-ink stroke-surface text-[19px] font-semibold [paint-order:stroke] [stroke-linejoin:round] [stroke-width:5]"
          >
            {name}
          </text>
        </g>
      ))}
    </svg>
  );
}

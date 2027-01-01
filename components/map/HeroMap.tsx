import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getDivisionBoundaries } from '@/lib/data';
import { divisionColor } from '@/lib/division-colors';
import { localName } from '@/lib/format';
import { fitProjection, labelPoint, toSvgPath } from '@/lib/geo';

const WIDTH = 640;
const HEIGHT = 840;

/** The country drawn from the same open data as the interactive map, as plain SVG. */
export async function HeroMap({ locale, label }: { locale: Locale; label: string }) {
  const { features } = await getDivisionBoundaries();
  const project = fitProjection(
    features.map((feature) => feature.geometry),
    WIDTH,
    HEIGHT,
    12,
  );

  return (
    <nav aria-label={label} className="mx-auto w-full max-w-lg">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto max-h-[78vh] w-full">
        {features.map(({ properties, geometry }) => {
          const [x, y] = project(labelPoint(geometry));
          return (
            <Link
              key={properties.id}
              href={{ pathname: '/map', query: { division: properties.id } }}
              className="group"
            >
              <path
                d={toSvgPath(geometry, project)}
                fill={divisionColor(properties.id)}
                className="stroke-paper transition-opacity [stroke-dasharray:7_4] [stroke-width:2.5] group-hover:opacity-75 group-focus-visible:stroke-alta"
              />
              <text
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="pointer-events-none fill-[#122a23] text-[22px] font-semibold"
              >
                {localName(properties, locale)}
              </text>
            </Link>
          );
        })}
      </svg>
    </nav>
  );
}

import { Link } from '@/i18n/navigation';
import { fitProjection, labelPoint, separateLabels, toSvgPath } from '@/lib/geo';
import type { BoundaryCollection } from '@/lib/types';

const WIDTH = 640;
const FONT_SIZE = 22;

interface Area {
  feature: BoundaryCollection['features'][number];
  name: string;
  href: React.ComponentProps<typeof Link>['href'];
  fill: string;
}

interface Props {
  areas: Area[];
  height: number;
  /** Describes the map, and that choosing an area opens it. */
  label: string;
  currentId?: string;
}

/** A static map drawn as SVG on the server, in which every area is a link. */
export function SvgMap({ areas, height, label, currentId }: Props) {
  const project = fitProjection(
    areas.map(({ feature }) => feature.geometry),
    WIDTH,
    height,
    12,
  );
  const labels = separateLabels(
    areas
      .map(({ feature, name, href }) => {
        const [x, y] = project(labelPoint(feature.geometry));
        return { id: feature.properties.id, text: name, href, x, y };
      })
      .sort((a, b) => Number(b.id === currentId) - Number(a.id === currentId)),
    FONT_SIZE,
  );

  return (
    <nav aria-label={label} className="mx-auto w-full max-w-lg">
      <svg viewBox={`0 0 ${WIDTH} ${height}`} className="h-auto max-h-[78vh] w-full">
        {areas.map(({ feature, href, fill }) => {
          const { id } = feature.properties;
          const isFaded = currentId !== undefined && id !== currentId;
          return (
            // The matching text link below carries the name for keyboards and screen readers.
            <Link key={id} href={href} aria-hidden tabIndex={-1}>
              <path
                d={toSvgPath(feature.geometry, project)}
                fill={fill}
                className={`stroke-paper transition-opacity [stroke-dasharray:7_4] [stroke-width:2.5] hover:opacity-75 ${isFaded ? 'opacity-40' : ''}`}
              />
            </Link>
          );
        })}
        {labels.map(({ id, text, href, x, y }) => (
          <Link key={id} href={href} aria-current={id === currentId ? 'page' : undefined}>
            <text
              x={x}
              y={y}
              fontSize={FONT_SIZE}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-ink stroke-paper font-semibold [paint-order:stroke] [stroke-linejoin:round] [stroke-width:4]"
            >
              {text}
            </text>
          </Link>
        ))}
      </svg>
    </nav>
  );
}

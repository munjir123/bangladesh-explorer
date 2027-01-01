import type { Locale } from '@/i18n/routing';
import { getBoundaries } from '@/lib/data';
import { divisionColor } from '@/lib/division-colors';
import { localName } from '@/lib/format';
import { SvgMap } from './SvgMap';

/** The country and its divisions, drawn from the same open data as the interactive map. */
export async function HeroMap({ locale, label }: { locale: Locale; label: string }) {
  const { features } = await getBoundaries('divisions.geojson');
  return (
    <SvgMap
      label={label}
      height={840}
      areas={features.map((feature) => ({
        feature,
        name: localName(feature.properties, locale),
        href: { pathname: '/map', query: { division: feature.properties.id } },
        fill: divisionColor(feature.properties.id),
      }))}
    />
  );
}

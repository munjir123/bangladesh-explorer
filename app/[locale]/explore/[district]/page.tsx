import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SvgMap } from '@/components/map/SvgMap';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getBoundaries, getDistrictPages } from '@/lib/data';
import { divisionColor } from '@/lib/division-colors';
import { formatNumber, localName } from '@/lib/format';
import { neighbourIds } from '@/lib/geo';
import { correctionUrl, pageMetadata } from '@/lib/site';
import { CHEAT_SHEETS } from '@/lib/travel';

type Props = { params: Promise<{ locale: Locale; district: string }> };

export function generateStaticParams() {
  return getDistrictPages().map(({ district }) => ({ district: district.slug }));
}

const findPage = (slug: string) =>
  getDistrictPages().find(({ district }) => district.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, district: slug } = await params;
  const page = findPage(slug);
  if (!page) return {};
  const t = await getTranslations({ locale, namespace: 'District' });
  const name = localName(page.district, locale);
  return pageMetadata(locale, `/explore/${slug}`, {
    title: t('title', { name }),
    description: t('description', {
      name,
      division: localName(page.division, locale),
      count: formatNumber(page.district.upazilas.length, locale),
    }),
  });
}

// TODO(roadmap): 3D terrain, rivers, famous food and the printable worksheet for a district
// belong on this page.
export default async function DistrictPage({ params }: Props) {
  const { locale, district: slug } = await params;
  setRequestLocale(locale);
  const page = findPage(slug);
  if (!page) notFound();

  const { district, division } = page;
  const t = await getTranslations('District');
  const tMap = await getTranslations('Map');
  const tTravel = await getTranslations('Travel');
  const cheatSheets = CHEAT_SHEETS.filter((sheet) => sheet.district_id === district.id);
  const boundaries = await getBoundaries('districts.geojson');
  const allDistricts = new Map(
    getDistrictPages().map((entry) => [entry.district.id, entry.district]),
  );
  const neighbours = neighbourIds(boundaries, district.id).flatMap(
    (id) => allDistricts.get(id) ?? [],
  );

  const name = localName(district, locale);
  const divisionName = localName(division, locale);
  const otherLocale = locale === 'bn' ? 'en' : 'bn';
  const count = (value: number) => formatNumber(value, locale);

  const areas = boundaries.features.flatMap((feature) => {
    const place = division.districts.find(({ id }) => id === feature.properties.id);
    if (!place) return [];
    return {
      feature,
      name: localName(place, locale),
      href: `/explore/${place.slug}`,
      fill: divisionColor(division.id),
    };
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link href="/explore" className="inline-flex min-h-11 items-center font-semibold text-leaf">
        <span aria-hidden>←&nbsp;</span>
        {t('back')}
      </Link>
      <div className="mt-2 grid gap-10 lg:grid-cols-2">
        <div>
          <h1 className="font-display text-4xl leading-snug sm:text-5xl sm:leading-snug">
            {t('title', { name })}
          </h1>
          <p lang={otherLocale} className="text-lg text-muted">
            {localName(district, otherLocale)}
          </p>
          <p className="mt-4 text-lg">
            {t('intro', { division: divisionName, count: count(division.districts.length) })}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={{ pathname: '/map', query: { district: district.id } }}
              className="btn-primary"
            >
              {t('openMap')}
            </Link>
            {cheatSheets.map((sheet) => (
              <Link key={sheet.slug} href={`/travel/${sheet.slug}`} className="btn-quiet">
                {tTravel('districtLink', { name: sheet.name[locale] })}
              </Link>
            ))}
          </div>

          <h2 className="stitch mt-8 border-t-2 pt-6 font-display text-2xl">
            {t('upazilas', { count: count(district.upazilas.length) })}
          </h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 sm:grid-cols-3">
            {district.upazilas.map((upazila) => (
              <li key={upazila.id}>{localName(upazila, locale)}</li>
            ))}
          </ul>

          <h2 className="stitch mt-8 border-t-2 pt-6 font-display text-2xl">{t('neighbours')}</h2>
          <ul className="mt-2 flex flex-wrap gap-x-6">
            {neighbours.map((neighbour) => (
              <li key={neighbour.id}>
                <Link
                  href={`/explore/${neighbour.slug}`}
                  className="inline-flex min-h-11 items-center font-semibold text-leaf underline underline-offset-4"
                >
                  {localName(neighbour, locale)}
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted">{t('boundaryNote')}</p>
          <a
            href={correctionUrl(district.name_en)}
            className="mt-4 inline-flex min-h-11 items-center text-muted underline underline-offset-4"
          >
            {tMap('correction')}
          </a>
        </div>
        <div className="order-first lg:order-none">
          <SvgMap
            areas={areas}
            height={700}
            currentId={district.id}
            label={t('mapLabel', { division: divisionName, name })}
          />
        </div>
      </div>
    </div>
  );
}

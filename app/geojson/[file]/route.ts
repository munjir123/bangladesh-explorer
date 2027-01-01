import { GEOJSON_FILES, readGeojson } from '@/lib/data';

/**
 * Publishes the open data in /data/geojson at /geojson/<file>, for our own map and for
 * anyone who wants to reuse it. Rendered once at build time.
 * TODO(roadmap: public API): add /api/v1/{divisions,districts,...} next to this.
 */
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return GEOJSON_FILES.map((file) => ({ file }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file: requested } = await params;
  const file = GEOJSON_FILES.find((name) => name === requested);
  if (!file) return new Response('Not found', { status: 404 });
  return new Response(await readGeojson(file), {
    headers: {
      'Content-Type': 'application/geo+json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

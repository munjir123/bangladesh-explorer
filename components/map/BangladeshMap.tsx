'use client';

import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GeoJSON, MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import { divisionColor } from '@/lib/division-colors';
import { localName } from '@/lib/format';
import { labelPoint } from '@/lib/geo';
import type { BoundaryCollection } from '@/lib/types';

const CENTER: L.LatLngTuple = [23.685, 90.3563];
const ZOOM = 7;

/**
 * Boundary layer, served from data/geojson/divisions.geojson.
 *
 * REPLACE / EXTEND: to show districts, upazilas or unions, add a GeoJSON file there and list
 * it in GEOJSON_FILES (lib/data.ts). Real boundary data for every level is available from:
 *   - Humanitarian Data Exchange: https://data.humdata.org/dataset/cod-ab-bgd (official, CC BY-IGO)
 *   - geoBoundaries: https://www.geoboundaries.org (open licences)
 *   - GADM: https://gadm.org (non-commercial; may not be redistributed in this repository)
 */
const BOUNDARIES_URL = '/geojson/divisions.geojson';

/**
 * Background map. OpenStreetMap's free tiles are fine for development and light traffic
 * (https://operations.osmfoundation.org/policies/tiles/).
 * REPLACE with a hosted provider (MapTiler, Stadia, Mapbox...) before a large launch.
 */
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_CREDIT =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

interface Props {
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/** Moves the view to the selected division, or back to the whole country. */
function ViewController({
  boundaries,
  selectedId,
}: {
  boundaries: BoundaryCollection;
  selectedId: string | null;
}) {
  const map = useMap();
  const isFirstView = useRef(true);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // "fly" methods, unlike setView/fitBounds, can be interrupted by the next selection.
    const options = { animate: !isFirstView.current && !reducedMotion, duration: 0.6 };
    isFirstView.current = false;

    const feature = boundaries.features.find(({ properties }) => properties.id === selectedId);
    if (feature) {
      map.flyToBounds(L.geoJSON(feature).getBounds(), { ...options, padding: [24, 24] });
    } else {
      // Zoom out further on small screens, where the default would crop the country.
      const fittingZoom = map.getBoundsZoom(L.geoJSON(boundaries).getBounds());
      map.flyTo(CENTER, Math.min(ZOOM, fittingZoom), options);
    }
  }, [map, boundaries, selectedId]);
  return null;
}

export default function BangladeshMap({ selectedId, onSelect }: Props) {
  const t = useTranslations('Map');
  const locale = useLocale();
  const [boundaries, setBoundaries] = useState<BoundaryCollection | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    fetch(BOUNDARIES_URL, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(setBoundaries)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [attempt]);

  const labels = useMemo(
    () =>
      boundaries?.features.map(({ properties, geometry }) => {
        const [lon, lat] = labelPoint(geometry);
        const text = document.createElement('span');
        text.textContent = localName(properties, locale);
        const icon = L.divIcon({ className: 'division-label', html: text, iconSize: [0, 0] });
        return { id: properties.id, position: [lat, lon] as L.LatLngTuple, icon };
      }),
    [boundaries, locale],
  );

  return (
    <div className="relative h-full">
      <MapContainer center={CENTER} zoom={ZOOM} minZoom={6} className="h-full w-full">
        <TileLayer url={TILE_URL} attribution={`${TILE_CREDIT} | ${t('boundaryCredit')}`} />
        {boundaries && (
          <>
            <GeoJSON
              data={boundaries}
              style={(feature) => {
                const isSelected = feature?.properties.id === selectedId;
                return {
                  color: isSelected ? '#b82a30' : '#ffffff',
                  weight: isSelected ? 3 : 1.5,
                  dashArray: isSelected ? undefined : '5 3',
                  fillColor: divisionColor(feature?.properties.id),
                  fillOpacity: isSelected ? 0.35 : 0.6,
                };
              }}
              eventHandlers={{
                click: ({ propagatedFrom }) => onSelect(propagatedFrom.feature.properties.id),
                mouseover: ({ propagatedFrom }) => propagatedFrom.setStyle({ fillOpacity: 0.8 }),
                mouseout: ({ target, propagatedFrom }) => target.resetStyle(propagatedFrom),
              }}
            />
            {labels?.map(({ id, position, icon }) => (
              <Marker
                key={id}
                position={position}
                icon={icon}
                interactive={false}
                keyboard={false}
              />
            ))}
            <ViewController boundaries={boundaries} selectedId={selectedId} />
          </>
        )}
        {/* TODO(roadmap: topic layers): rivers, climate, disasters, population density, railways
            and live weather/air quality are further <GeoJSON> or <TileLayer> children, toggled
            with react-leaflet's <LayersControl>.
            TODO(roadmap: satellite time-lapse): a NASA GIBS / Sentinel Hub <TileLayer> + slider. */}
      </MapContainer>
      {failed && (
        <div
          role="alert"
          className="absolute inset-x-4 top-4 z-[1000] mx-auto max-w-sm rounded-md bg-surface p-4 text-center shadow-lg"
        >
          <p>{t('error')}</p>
          <button
            type="button"
            className="btn-primary mt-3"
            onClick={() => setAttempt((count) => count + 1)}
          >
            {t('retry')}
          </button>
        </div>
      )}
    </div>
  );
}

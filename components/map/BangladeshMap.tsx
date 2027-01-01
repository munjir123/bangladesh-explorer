'use client';

import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GeoJSON, MapContainer, Marker, Pane, TileLayer, useMap } from 'react-leaflet';
import { divisionColor } from '@/lib/division-colors';
import { localName } from '@/lib/format';
import { labelPoint } from '@/lib/geo';
import { BASE_PATH } from '@/lib/site';
import type { BoundaryCollection } from '@/lib/types';
import { useBoundaries } from './use-boundaries';

const CENTER: L.LatLngTuple = [23.685, 90.3563];
const ZOOM = 7;

/**
 * Boundary layers, served from data/geojson.
 *
 * REPLACE / EXTEND: to show upazilas or unions, add a GeoJSON file there and list it in
 * GEOJSON_FILES (lib/data.ts). Real boundary data for every level is available from:
 *   - Humanitarian Data Exchange: https://data.humdata.org/dataset/cod-ab-bgd (official, CC BY-IGO)
 *   - geoBoundaries: https://www.geoboundaries.org (open licences)
 *   - GADM: https://gadm.org (non-commercial; may not be redistributed in this repository)
 */
const DIVISIONS_URL = `${BASE_PATH}/geojson/divisions.geojson`;
const DISTRICTS_URL = `${BASE_PATH}/geojson/districts.geojson`;

/**
 * Background map. OpenStreetMap's free tiles are fine for development and light traffic
 * (https://operations.osmfoundation.org/policies/tiles/).
 * REPLACE with a hosted provider (MapTiler, Stadia, Mapbox...) before a large launch.
 */
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_CREDIT =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const OUTLINE: L.PathOptions = { color: '#ffffff', weight: 1.5, dashArray: '5 3' };
const HIGHLIGHT: L.PathOptions = { color: '#b82a30', weight: 3, fill: false };

type Feature = BoundaryCollection['features'][number];

/** Flies to a feature, or back to the whole country when there is none. */
function ViewController({ country, target }: { country: BoundaryCollection; target?: Feature }) {
  const map = useMap();
  const isFirstView = useRef(true);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // "fly" methods, unlike setView/fitBounds, can be interrupted by the next selection.
    const options = { animate: !isFirstView.current && !reducedMotion, duration: 0.6 };
    isFirstView.current = false;

    if (target) {
      map.flyToBounds(L.geoJSON(target).getBounds(), { ...options, padding: [24, 24] });
    } else {
      // Zoom out further on small screens, where the default would crop the country.
      const fittingZoom = map.getBoundsZoom(L.geoJSON(country).getBounds());
      map.flyTo(CENTER, Math.min(ZOOM, fittingZoom), options);
    }
  }, [map, country, target]);
  return null;
}

function AreaLabels({ features }: { features: Feature[] }) {
  const locale = useLocale();
  const labels = useMemo(
    () =>
      features.map(({ properties, geometry }) => {
        const [lon, lat] = labelPoint(geometry);
        const text = document.createElement('span');
        text.textContent = localName(properties, locale);
        const icon = L.divIcon({ className: 'area-label', html: text, iconSize: [0, 0] });
        return { id: properties.id, position: [lat, lon] as L.LatLngTuple, icon };
      }),
    [features, locale],
  );
  return labels.map(({ id, position, icon }) => (
    <Marker key={id} position={position} icon={icon} interactive={false} keyboard={false} />
  ));
}

interface Props {
  divisionId: string | null;
  districtId: string | null;
  /** Called with the id of the division or district that was clicked. */
  onSelect: (id: string) => void;
}

export default function BangladeshMap({ divisionId, districtId, onSelect }: Props) {
  const t = useTranslations('Map');
  const divisions = useBoundaries(DIVISIONS_URL);

  // Districts are a larger file, so they are only fetched once a division is opened.
  const [needsDistricts, setNeedsDistricts] = useState(false);
  if (divisionId && !needsDistricts) setNeedsDistricts(true);
  const districts = useBoundaries(needsDistricts ? DISTRICTS_URL : null);

  const openDistricts = useMemo(
    () =>
      districts.data?.features.filter(({ properties }) => properties.parent_id === divisionId) ??
      [],
    [districts.data, divisionId],
  );
  const isDivisionOpen = openDistricts.length > 0;
  const labelled = useMemo(
    () => [
      ...(divisions.data?.features ?? []).filter(
        ({ properties }) => !isDivisionOpen || properties.id !== divisionId,
      ),
      ...openDistricts,
    ],
    [divisions.data, openDistricts, isDivisionOpen, divisionId],
  );
  const target =
    openDistricts.find(({ properties }) => properties.id === districtId) ??
    divisions.data?.features.find(({ properties }) => properties.id === divisionId);

  const divisionStyle = (id: string): L.PathOptions => {
    const style = { ...OUTLINE, fillColor: divisionColor(id), fillOpacity: 0.6 };
    if (!divisionId) return style;
    if (id !== divisionId) return { ...style, fillOpacity: 0.3 };
    // Once its districts are drawn on top, the division itself is left clear.
    return { ...style, fillOpacity: isDivisionOpen ? 0 : 0.35 };
  };
  const districtStyle = (id: string): L.PathOptions => ({
    ...OUTLINE,
    fillColor: divisionColor(divisionId ?? ''),
    fillOpacity: id === districtId ? 0.2 : 0.55,
  });
  const handlersFor = (styleOf: (id: string) => L.PathOptions): L.LeafletEventHandlerFnMap => ({
    click: ({ propagatedFrom }) => onSelect(propagatedFrom.feature.properties.id),
    mouseover: ({ propagatedFrom }) => propagatedFrom.setStyle({ fillOpacity: 0.8 }),
    // Not resetStyle(): that restores the style from when the layer was first created.
    mouseout: ({ propagatedFrom }) =>
      propagatedFrom.setStyle(styleOf(propagatedFrom.feature.properties.id)),
  });

  return (
    <div className="relative h-full">
      <MapContainer
        center={CENTER}
        zoom={ZOOM}
        minZoom={6}
        // Quarter steps let a selected area fill the view instead of rounding down a full level.
        zoomSnap={0.25}
        className="h-full w-full"
      >
        <TileLayer url={TILE_URL} attribution={`${TILE_CREDIT} | ${t('boundaryCredit')}`} />
        {divisions.data && (
          <>
            <GeoJSON
              data={divisions.data}
              eventHandlers={handlersFor(divisionStyle)}
              style={(feature) => divisionStyle(feature?.properties.id)}
            />
            {isDivisionOpen && divisionId && (
              <GeoJSON
                // react-leaflet reads `data` only once, so each division needs its own layer.
                key={divisionId}
                data={{ type: 'FeatureCollection', features: openDistricts } as BoundaryCollection}
                eventHandlers={handlersFor(districtStyle)}
                style={(feature) => districtStyle(feature?.properties.id)}
              />
            )}
            {/* In its own pane, so that neighbouring borders are never drawn over it. */}
            <Pane name="highlight" style={{ zIndex: 450 }}>
              {target && (
                <GeoJSON
                  key={target.properties.id}
                  data={target}
                  style={HIGHLIGHT}
                  interactive={false}
                />
              )}
            </Pane>
            <AreaLabels features={labelled} />
            <ViewController country={divisions.data} target={target} />
          </>
        )}
        {/* TODO(roadmap: topic layers): rivers, climate, disasters, population density, railways
            and live weather/air quality are further <GeoJSON> or <TileLayer> children, toggled
            with react-leaflet's <LayersControl>.
            TODO(roadmap: satellite time-lapse): a NASA GIBS / Sentinel Hub <TileLayer> + slider. */}
      </MapContainer>
      {(divisions.failed || districts.failed) && (
        <div
          role="alert"
          className="absolute inset-x-4 top-4 z-[1000] mx-auto max-w-sm rounded-md bg-surface p-4 text-center shadow-lg"
        >
          <p>{t('error')}</p>
          <button
            type="button"
            className="btn-primary mt-3"
            onClick={divisions.failed ? divisions.retry : districts.retry}
          >
            {t('retry')}
          </button>
        </div>
      )}
    </div>
  );
}

'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import type { OriginTerroir } from '@/types/database';

interface OriginsMapClientProps {
  origins: OriginTerroir[];
  selectedOriginId: string | null;
  onSelectOrigin: (origin: OriginTerroir) => void;
}

function createPinIcon(isTea: boolean, isSelected: boolean): L.DivIcon {
  const fill = isTea ? '#3B6E52' : '#C86D3B';
  const ring = isSelected ? '#221A16' : '#FAF7F2';
  const size = isSelected ? 22 : 16;

  return L.divIcon({
    className: 'apothecary-marker',
    html: `<div style="
      width:${size}px;
      height:${size}px;
      border-radius:9999px;
      background:${fill};
      border:3px solid ${ring};
      box-shadow:0 3px 10px rgba(0,0,0,0.35);
      transition:transform 0.15s ease;
    "></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

export default function OriginsMapClient({
  origins,
  selectedOriginId,
  onSelectOrigin,
}: OriginsMapClientProps) {
  return (
    <MapContainer
      center={[12, 20]}
      zoom={2}
      minZoom={2}
      maxZoom={10}
      scrollWheelZoom={true}
      className="h-[420px] w-full rounded-2xl sm:h-[490px]"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {origins.map((origin) => {
        const hasTea = origin.dominant_species.some((s) =>
          s.toLowerCase().includes('camellia'),
        );
        const isSelected = origin.id === selectedOriginId;
        return (
          <Marker
            key={origin.id}
            position={[origin.latitude, origin.longitude]}
            icon={createPinIcon(hasTea, isSelected)}
            eventHandlers={{
              click: () => onSelectOrigin(origin),
            }}
          >
            <Popup>
              <div className="min-w-[180px] space-y-1 p-0.5 text-[#221A16]">
                <p className="text-[11px] font-semibold tracking-wider text-[#C86D3B] uppercase">
                  {origin.country}
                </p>
                <p className="font-serif text-sm font-bold">{origin.region}</p>
                <p className="text-xs text-[#5E5049]">
                  {origin.altitude_min_m}–{origin.altitude_max_m} m · {origin.avg_temp_c}°C
                </p>
                <button
                  type="button"
                  onClick={() => onSelectOrigin(origin)}
                  className="mt-1 w-full rounded-md bg-[#C86D3B] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#A65529]"
                >
                  Open Terroir Drawer
                </button>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

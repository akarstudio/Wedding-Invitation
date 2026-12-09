import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Crosshair, MapPin, AlertCircle, CheckCircle2, Trash2 } from 'lucide-react';
import {
  extractCoordsFromMapsUrl,
  isValidLatitude,
  isValidLongitude,
} from '../../utils/validation';

interface AdminLocationPickerProps {
  mapsShareUrl: string;
  mapsDirectionsUrl: string;
  latitude: number | null;
  longitude: number | null;
  onChange: (updates: {
    mapsShareUrl?: string;
    mapsDirectionsUrl?: string;
    latitude?: number | null;
    longitude?: number | null;
  }) => void;
}

const DEFAULT_CENTER: [number, number] = [23.8103, 90.4125];

export const AdminLocationPicker: React.FC<AdminLocationPickerProps> = ({
  mapsShareUrl,
  mapsDirectionsUrl,
  latitude,
  longitude,
  onChange,
}) => {
  const [extractMessage, setExtractMessage] = useState<{
    type: 'success' | 'warning';
    text: string;
  } | null>(null);

  const [latInput, setLatInput] = useState<string>(latitude !== null ? String(latitude) : '');
  const [lngInput, setLngInput] = useState<string>(longitude !== null ? String(longitude) : '');

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    setLatInput(latitude !== null ? String(latitude) : '');
    setLngInput(longitude !== null ? String(longitude) : '');
  }, [latitude, longitude]);

  const pinIcon = L.divIcon({
    className: 'wedding-way-map-pin',
    iconSize: [34, 42],
    iconAnchor: [17, 40],
    html: `
      <svg width="34" height="42" viewBox="0 0 36 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M18 2C9.71573 2 3 8.71573 3 17C3 27.5 18 42 18 42C18 42 33 27.5 33 17C33 8.71573 26.2843 2 18 2Z" fill="#1B4332" stroke="#C5A869" stroke-width="2.5"/>
        <circle cx="18" cy="17" r="5.5" fill="#FBF9F4"/>
      </svg>
    `,
  });

  useEffect(() => {
    if (!mapContainerRef.current) return;
    const container = mapContainerRef.current;

    if ((container as unknown as { _leaflet_id?: number })._leaflet_id) {
      (container as unknown as { _leaflet_id?: number })._leaflet_id = undefined;
    }

    const initialCenter: [number, number] =
      latitude !== null && longitude !== null ? [latitude, longitude] : DEFAULT_CENTER;

    const map = L.map(container, {
      center: initialCenter,
      zoom: latitude !== null && longitude !== null ? 16 : 6,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      const lat = Number(e.latlng.lat.toFixed(6));
      const lng = Number(e.latlng.lng.toFixed(6));
      onChange({ latitude: lat, longitude: lng });
      setExtractMessage({
        type: 'success',
        text: `Pinned venue at ${lat}, ${lng}. Drag the marker to fine-tune.`,
      });
    });

    mapRef.current = map;

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // Initialize map once on mount; marker/view sync happens in the next effect
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const hasValid =
      latitude !== null &&
      longitude !== null &&
      isValidLatitude(latitude) &&
      isValidLongitude(longitude);

    if (!hasValid) {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      return;
    }

    if (markerRef.current) {
      markerRef.current.setLatLng([latitude, longitude]);
    } else {
      const marker = L.marker([latitude, longitude], {
        icon: pinIcon,
        draggable: true,
      }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        const nextLat = Number(pos.lat.toFixed(6));
        const nextLng = Number(pos.lng.toFixed(6));
        onChange({ latitude: nextLat, longitude: nextLng });
      });

      markerRef.current = marker;
    }

    map.setView([latitude, longitude], Math.max(map.getZoom(), 15), { animate: true });
  }, [latitude, longitude, onChange, pinIcon]);

  const handleExtractFromShareLink = () => {
    const sourceUrl = mapsShareUrl.trim() || mapsDirectionsUrl.trim();
    if (!sourceUrl) {
      setExtractMessage({
        type: 'warning',
        text: 'Paste a Google Maps Share or Directions URL first, or click directly on the map below.',
      });
      return;
    }

    const extracted = extractCoordsFromMapsUrl(sourceUrl);
    if (extracted) {
      onChange({ latitude: extracted.lat, longitude: extracted.lng });
      setExtractMessage({
        type: 'success',
        text: `Extracted coordinates (${extracted.lat}, ${extracted.lng}). Drag the pin if needed.`,
      });
    } else {
      setExtractMessage({
        type: 'warning',
        text: 'Shortened or place-only Google Maps links do not embed coordinates directly. Please click on the map below or enter Latitude & Longitude manually.',
      });
    }
  };

  const handleManualCoordBlur = () => {
    const trimmedLat = latInput.trim();
    const trimmedLng = lngInput.trim();

    if (!trimmedLat && !trimmedLng) {
      onChange({ latitude: null, longitude: null });
      return;
    }

    const parsedLat = Number(trimmedLat);
    const parsedLng = Number(trimmedLng);

    if (
      trimmedLat &&
      trimmedLng &&
      Number.isFinite(parsedLat) &&
      Number.isFinite(parsedLng) &&
      isValidLatitude(parsedLat) &&
      isValidLongitude(parsedLng)
    ) {
      onChange({
        latitude: Number(parsedLat.toFixed(6)),
        longitude: Number(parsedLng.toFixed(6)),
      });
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
            Google Maps Share URL
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              value={mapsShareUrl}
              onChange={(e) => onChange({ mapsShareUrl: e.target.value })}
              placeholder="https://maps.google.com/?q=..."
              className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-[#D8CDB8] bg-white text-sm text-[#1F2933]"
            />
            <button
              type="button"
              onClick={handleExtractFromShareLink}
              className="px-3 py-2 rounded-lg border border-[#C5A869] bg-[#FAF6EC] text-xs font-medium text-[#1B4332] hover:bg-[#F2EAD8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Extract Pins
            </button>
          </div>
          <p className="text-[11px] text-[#73695C] mt-1">
            Full Google Maps URLs containing @lat,lng can auto-populate coordinates.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
            Google Maps Directions URL (Encoded in QR Code)
          </label>
          <input
            type="url"
            value={mapsDirectionsUrl}
            onChange={(e) => onChange({ mapsDirectionsUrl: e.target.value })}
            placeholder="https://www.google.com/maps/dir/?api=1&destination=..."
            className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] bg-white text-sm text-[#1F2933]"
          />
          <p className="text-[11px] text-[#73695C] mt-1">
            Guests scan the dynamic QR code or tap Get Directions to open this link.
          </p>
        </div>
      </div>

      {extractMessage && (
        <div
          className={`flex items-start gap-2.5 p-3 rounded-lg border text-xs ${
            extractMessage.type === 'success'
              ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
              : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
          }`}
        >
          {extractMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{extractMessage.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
            Latitude (-90 to 90)
          </label>
          <input
            type="number"
            step="any"
            min={-90}
            max={90}
            value={latInput}
            onChange={(e) => setLatInput(e.target.value)}
            onBlur={handleManualCoordBlur}
            placeholder="e.g. 23.7937"
            className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] bg-white text-sm font-mono tabular-nums text-[#1F2933]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3B3935] mb-1.5">
            Longitude (-180 to 180)
          </label>
          <input
            type="number"
            step="any"
            min={-180}
            max={180}
            value={lngInput}
            onChange={(e) => setLngInput(e.target.value)}
            onBlur={handleManualCoordBlur}
            placeholder="e.g. 90.4066"
            className="w-full px-3 py-2 rounded-lg border border-[#D8CDB8] bg-white text-sm font-mono tabular-nums text-[#1F2933]"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleManualCoordBlur}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#1B4332] text-[#FBF9F4] text-xs font-medium hover:bg-[#143326] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Crosshair className="w-3.5 h-3.5" />
            Apply Coordinates
          </button>
          {(latitude !== null || longitude !== null) && (
            <button
              type="button"
              onClick={() => {
                onChange({ latitude: null, longitude: null });
                setExtractMessage(null);
              }}
              className="p-2 rounded-lg border border-[#D8CDB8] text-[#6B7280] hover:text-[#991B1B] hover:border-[#FCA5A5] cursor-pointer"
              title="Clear coordinates"
              aria-label="Clear coordinates"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-[#D8CDB8] overflow-hidden bg-white">
        <div className="px-4 py-2.5 bg-[#FAF8F4] border-b border-[#E5DFD2] flex items-center justify-between text-xs text-[#5C544B]">
          <span className="flex items-center gap-1.5 font-medium text-[#1B4332]">
            <MapPin className="w-3.5 h-3.5" />
            Interactive Location Picker — Click anywhere on the map or drag the pin
          </span>
          {latitude !== null && longitude !== null && (
            <span className="font-mono tabular-nums text-[#1F2933]">
              {latitude.toFixed(5)}, {longitude.toFixed(5)}
            </span>
          )}
        </div>
        <div ref={mapContainerRef} className="w-full h-[300px] z-0" />
      </div>
    </div>
  );
};

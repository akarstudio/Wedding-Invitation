import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { ChevronDown, ChevronUp, ExternalLink, MapPin, AlertCircle } from 'lucide-react';
import { isSafeHttpUrl, isValidLatitude, isValidLongitude } from '../../utils/validation';

interface ExpandableVenueMapProps {
  venueName: string;
  venueAddress: string;
  latitude: number | null;
  longitude: number | null;
  mapsDirectionsUrl: string;
  mapsShareUrl: string;
  accentColor?: string;
  buttonBg?: string;
  buttonText?: string;
  borderColor?: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const ExpandableVenueMap: React.FC<ExpandableVenueMapProps> = ({
  venueName,
  venueAddress,
  latitude,
  longitude,
  mapsDirectionsUrl,
  mapsShareUrl,
  accentColor = '#1B4332',
  buttonBg = '#1B4332',
  buttonText = '#FBF9F4',
  borderColor = '#C5A869',
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [mapLoading, setMapLoading] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const hasValidCoords =
    latitude !== null &&
    longitude !== null &&
    isValidLatitude(latitude) &&
    isValidLongitude(longitude);

  const externalDirectionsUrl =
    (mapsDirectionsUrl && isSafeHttpUrl(mapsDirectionsUrl) ? mapsDirectionsUrl : '') ||
    (mapsShareUrl && isSafeHttpUrl(mapsShareUrl) ? mapsShareUrl : '');

  // Clean up map instance on unmount or collapse
  useEffect(() => {
    if (!isExpanded || !hasValidCoords || !mapContainerRef.current) {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      return;
    }

    setMapError(null);
    setMapLoading(true);

    let isMounted = true;
    const container = mapContainerRef.current;

    try {
      // Clear any stale Leaflet container flag
      if ((container as unknown as { _leaflet_id?: number })._leaflet_id) {
        (container as unknown as { _leaflet_id?: number })._leaflet_id = undefined;
      }

      const map = L.map(container, {
        center: [latitude, longitude],
        zoom: 16,
        scrollWheelZoom: false,
      });

      const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      });

      tileLayer.on('load', () => {
        if (isMounted) setMapLoading(false);
      });

      tileLayer.on('tileerror', () => {
        if (isMounted) setMapLoading(false);
      });

      tileLayer.addTo(map);

      const pinIcon = L.divIcon({
        className: 'wedding-way-map-pin',
        iconSize: [36, 44],
        iconAnchor: [18, 42],
        popupAnchor: [0, -38],
        html: `
          <svg width="36" height="44" viewBox="0 0 36 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 2C9.71573 2 3 8.71573 3 17C3 27.5 18 42 18 42C18 42 33 27.5 33 17C33 8.71573 26.2843 2 18 2Z" fill="#1B4332" stroke="#C5A869" stroke-width="2.5"/>
            <circle cx="18" cy="17" r="5.5" fill="#FBF9F4"/>
          </svg>
        `,
      });

      const marker = L.marker([latitude, longitude], { icon: pinIcon }).addTo(map);
      const safeName = escapeHtml(venueName || 'Wedding Venue');
      const safeAddress = escapeHtml(venueAddress || '');
      marker
        .bindPopup(
          `<div style="min-width:170px;padding:2px 0;">
            <div style="font-weight:700;font-size:13px;color:#1B4332;margin-bottom:4px;">${safeName}</div>
            <div style="font-size:12px;color:#475569;line-height:1.45;">${safeAddress}</div>
          </div>`
        )
        .openPopup();

      mapInstanceRef.current = map;

      // Ensure map resizes properly after expand animation/layout
      const timer1 = window.setTimeout(() => {
        if (isMounted && mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
          setMapLoading(false);
        }
      }, 220);

      const handleResize = () => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      };
      window.addEventListener('resize', handleResize);

      return () => {
        isMounted = false;
        window.clearTimeout(timer1);
        window.removeEventListener('resize', handleResize);
        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        }
      };
    } catch {
      setMapLoading(false);
      setMapError('Unable to initialize the interactive map right now. Please use Google Maps directions.');
    }
  }, [isExpanded, hasValidCoords, latitude, longitude, venueName, venueAddress]);

  return (
    <div className="w-full max-w-[540px] mx-auto mt-6">
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border text-sm font-medium transition-colors cursor-pointer bg-white/90 hover:bg-white shadow-xs whitespace-nowrap"
          style={{
            borderColor,
            color: accentColor,
          }}
        >
          <MapPin className="w-4 h-4 shrink-0" />
          <span>View Wedding Location</span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 shrink-0" />
          )}
        </button>

        {externalDirectionsUrl && (
          <a
            href={externalDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-medium transition-opacity hover:opacity-90 shadow-xs whitespace-nowrap"
            style={{
              backgroundColor: buttonBg,
              color: buttonText,
            }}
          >
            <span>Get Directions on Google Maps</span>
            <ExternalLink className="w-4 h-4 shrink-0" />
          </a>
        )}
      </div>

      {isExpanded && (
        <div
          className="mt-4 rounded-xl border bg-white overflow-hidden shadow-sm transition-all"
          style={{ borderColor }}
        >
          {!hasValidCoords ? (
            <div className="p-6 text-center">
              <AlertCircle className="w-6 h-6 mx-auto mb-2 text-[#9A7B3E]" />
              <p className="text-sm font-medium text-[#1F2933] mb-1">
                Interactive map coordinates are unavailable
              </p>
              <p className="text-xs text-[#5C544B] leading-relaxed mb-4">
                Exact latitude and longitude have not been set for this venue yet. Please use the Google Maps directions link for navigation.
              </p>
              {externalDirectionsUrl && (
                <a
                  href={externalDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium"
                  style={{ backgroundColor: buttonBg, color: buttonText }}
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ) : mapError ? (
            <div className="p-6 text-center">
              <AlertCircle className="w-6 h-6 mx-auto mb-2 text-[#991B1B]" />
              <p className="text-sm text-[#1F2933] mb-3">{mapError}</p>
              {externalDirectionsUrl && (
                <a
                  href={externalDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium"
                  style={{ backgroundColor: buttonBg, color: buttonText }}
                >
                  <span>Get Directions on Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ) : (
            <div className="relative">
              {mapLoading && (
                <div className="absolute inset-0 z-10 bg-white/80 flex items-center justify-center text-xs text-[#5C544B]">
                  Loading venue map...
                </div>
              )}
              <div
                ref={mapContainerRef}
                className="w-full h-[300px] sm:h-[340px] z-0"
                aria-label={`Map showing ${venueName}`}
              />
              <div className="px-4 py-3 bg-[#FAF8F4] border-t border-[#E5DFD2] flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C544B]">
                <span className="truncate font-medium text-[#1F2933]">{venueName}</span>
                <span className="tabular-nums font-mono">
                  {latitude?.toFixed(5)}, {longitude?.toFixed(5)}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

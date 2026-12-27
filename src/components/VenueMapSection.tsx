import { useState } from 'react';
import {
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
} from '@vis.gl/react-google-maps';
import { Copy, Check, ExternalLink, MapPin } from 'lucide-react';
import { WEDDING_META } from '@/src/data/weddingData';

export interface ResolvedVenue {
  displayName: string;
  formattedAddress: string;
  lat: number;
  lng: number;
  googleMapsURI: string;
}

interface VenueMapSectionProps {
  apiKeyPresent: boolean;
  quotaExceeded: boolean;
  onVenueResolved?: (venue: ResolvedVenue) => void;
}

export function VenueMapSection({
  apiKeyPresent,
  quotaExceeded,
}: VenueMapSectionProps) {
  const [infoOpen, setInfoOpen] = useState(true);
  const [copied, setCopied] = useState(false);

  const coords = WEDDING_META.venueCoordinates;
  const coordsLabel = `${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`;
  const mapsDirectionUrl = WEDDING_META.venueMapsUrl;

  const handleCopyLocation = async () => {
    try {
      await navigator.clipboard.writeText(mapsDirectionUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const canRenderInteractiveMap = apiKeyPresent && !quotaExceeded;

  return (
    <section
      id="lokasi"
      className="bg-[#ECEEE7] py-20 md:py-28 px-6 md:px-10 hairline-t hairline-b"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left column: Venue details */}
          <div className="lg:col-span-4 flex flex-col justify-between">
            <div>
              <p className="font-mono text-xs text-[#2342C9]">04 / LOKASI</p>
              <h2 className="mt-2 font-display text-4xl md:text-5xl font-semibold tracking-[-0.03em] text-[#141614]">
                Ketemu Di Sini
              </h2>
              <p className="mt-5 font-display text-2xl font-medium text-[#141614]">
                {WEDDING_META.city}
              </p>
              <p className="mt-2 font-mono text-xs text-[#565A52] tabular-nums">
                {coordsLabel}
              </p>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row lg:flex-col gap-3">
              <a
                href={mapsDirectionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#2342C9] px-6 py-3.5 text-sm font-semibold text-[#F7F7F4] transition-colors hover:bg-[#19319E] whitespace-nowrap min-h-[44px]"
              >
                <ExternalLink className="h-4 w-4" strokeWidth={1.7} />
                <span>Buka Google Maps</span>
              </a>
              <button
                type="button"
                onClick={handleCopyLocation}
                className="inline-flex items-center justify-center gap-2 border border-[#141614]/20 bg-[#F7F7F4] px-6 py-3.5 text-sm font-semibold text-[#141614] transition-colors hover:border-[#2342C9] hover:text-[#2342C9] cursor-pointer whitespace-nowrap min-h-[44px]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#2342C9]" strokeWidth={2} />
                    <span>Link Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" strokeWidth={1.7} />
                    <span>Salin Link Lokasi</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right column: Live Interactive Google Map pinned to exact user coordinates */}
          <div className="lg:col-span-8">
            <div className="relative h-[400px] md:h-[460px] w-full overflow-hidden border border-[#D6D8CE] bg-[#DFE2DA]">
              {canRenderInteractiveMap ? (
                <GoogleMap
                  defaultCenter={coords}
                  defaultZoom={16}
                  mapId="DEMO_MAP_ID"
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  gestureHandling="cooperative"
                  disableDefaultUI={false}
                  streetViewControl={false}
                  mapTypeControl={false}
                  className="h-full w-full"
                >
                  <AdvancedMarker
                    position={coords}
                    title={`Pernikahan ${WEDDING_META.coupleTitle}`}
                    onClick={() => setInfoOpen((prev) => !prev)}
                  >
                    <Pin
                      background="#2342C9"
                      borderColor="#141614"
                      glyphColor="#F7F7F4"
                    />
                  </AdvancedMarker>
                  {infoOpen && (
                    <InfoWindow
                      position={coords}
                      onCloseClick={() => setInfoOpen(false)}
                      pixelOffset={[0, -38]}
                    >
                      <div className="max-w-[220px] p-1 font-sans text-[#141614]">
                        <p className="font-display text-base font-semibold leading-snug">
                          Pernikahan {WEDDING_META.coupleTitle}
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-[#565A52]">
                          {coordsLabel}
                        </p>
                      </div>
                    </InfoWindow>
                  )}
                </GoogleMap>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center px-8 text-center">
                  <MapPin className="h-8 w-8 text-[#2342C9] mb-4" strokeWidth={1.5} />
                  <h3 className="font-display text-2xl font-semibold text-[#141614]">
                    {WEDDING_META.city}
                  </h3>
                  <p className="mt-2 font-mono text-xs text-[#565A52]">
                    {coordsLabel}
                  </p>
                  <a
                    href={mapsDirectionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-2 bg-[#2342C9] px-6 py-3 text-sm font-semibold text-[#F7F7F4] transition-colors hover:bg-[#19319E]"
                  >
                    <ExternalLink className="h-4 w-4" strokeWidth={1.7} />
                    <span>Lihat di Google Maps</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

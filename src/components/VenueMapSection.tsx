import { useState } from 'react';
import {
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
} from '@vis.gl/react-google-maps';
import { Check, Copy, ExternalLink, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { WEDDING_META } from '@/src/data/weddingData';
import { BotanicalDivider } from './WeddingOrnament';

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
  const mapsEmbedUrl = `https://maps.google.com/maps?q=${coords.lat},${coords.lng}&z=16&output=embed&hl=id`;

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
      className="bg-[#F2ECE2] paper-grain py-20 md:py-28 px-6 md:px-10 hairline-t hairline-b"
    >
      <div className="mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="text-center mb-10"
        >
          <p className="text-[11px] uppercase tracking-[0.34em] text-[#A9814C] font-medium">
            Petunjuk Arah
          </p>
          <h2 className="mt-2 font-display text-4xl md:text-6xl font-medium text-[#1E3A56]">
            Lokasi Acara
          </h2>
          <p className="mt-3 inline-flex items-center gap-1.5 font-display italic text-lg md:text-xl text-[#5C6268]">
            <MapPin className="h-4 w-4 text-[#A9814C]" strokeWidth={1.8} />
            <span>{WEDDING_META.city}</span>
          </p>
          <BotanicalDivider className="mt-5" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="rounded-3xl border border-[#DFD6C7] bg-[#FFFDF9] p-3 sm:p-4 shadow-[0_16px_45px_rgba(30,58,86,0.08)]"
        >
          <div className="relative h-[360px] md:h-[420px] w-full overflow-hidden rounded-2xl border border-[#DFD6C7] bg-[#EAE2D5]">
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
                    background="#1E3A56"
                    borderColor="#E8D5B5"
                    glyphColor="#FAF7F2"
                  />
                </AdvancedMarker>
                {infoOpen && (
                  <InfoWindow
                    position={coords}
                    onCloseClick={() => setInfoOpen(false)}
                    pixelOffset={[0, -38]}
                  >
                    <div className="max-w-[220px] p-1 font-sans text-[#1E242B]">
                      <p className="font-display text-lg font-semibold leading-snug text-[#1E3A56]">
                        Pernikahan {WEDDING_META.coupleTitle}
                      </p>
                      <p className="mt-1 text-[11px] text-[#5C6268]">
                        {WEDDING_META.city}
                      </p>
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            ) : (
              <iframe
                title={`Peta Lokasi Pernikahan ${WEDDING_META.coupleTitle}`}
                src={mapsEmbedUrl}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
              />
            )}
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 px-2 pb-2">
            <a
              href={mapsDirectionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#1E3A56] px-7 py-3 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#152A40] whitespace-nowrap min-h-[46px]"
            >
              <ExternalLink className="h-4 w-4" strokeWidth={1.7} />
              <span>Buka Google Maps</span>
            </a>
            <button
              type="button"
              onClick={handleCopyLocation}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#CBB084] bg-[#FAF7F2] px-7 py-3 text-sm font-medium text-[#1E3A56] transition-colors hover:bg-[#F2ECE2] cursor-pointer whitespace-nowrap min-h-[46px]"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#A9814C]" strokeWidth={2} />
                  <span>Link Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[#A9814C]" strokeWidth={1.7} />
                  <span>Salin Link Lokasi</span>
                </>
              )}
            </button>
          </div>

          <p className="mt-2 pb-1 text-center text-[11px] text-[#5C6268]/75 tabular-nums">
            {coordsLabel}
          </p>
        </motion.div>
      </div>
    </section>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { motion } from 'framer-motion';
import { Play, Volume2, VolumeX } from 'lucide-react';
import { WEDDING_META } from '@/src/data/weddingData';
import { getGuestFromLocation } from '@/src/lib/guestName';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OpeningCover } from './components/OpeningCover';
import { CoupleAndStory } from './components/CoupleAndStory';
import { EventsAndCountdown } from './components/EventsAndCountdown';
import { PhotoGallery } from './components/PhotoGallery';
import { ResolvedVenue, VenueMapSection } from './components/VenueMapSection';
import { RsvpSection } from './components/RsvpSection';
import { GiftAndInviteFooter } from './components/GiftAndInviteFooter';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

function InvitationContent() {
  const guest = useMemo(() => getGuestFromLocation(), []);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isPaused, setIsPaused] = useState(true);
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [resolvedVenue, setResolvedVenue] = useState<ResolvedVenue | null>(null);

  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuota);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? '' : 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleOpenInvitation = async () => {
    setIsOpen(true);
    const el = videoRef.current;
    if (!el) return;
    try {
      el.currentTime = 0;
      el.muted = false;
      setIsMuted(false);
      await el.play();
      setIsPaused(false);
    } catch {
      try {
        el.muted = true;
        setIsMuted(true);
        await el.play();
        setIsPaused(false);
      } catch {
        setIsPaused(true);
      }
    }
  };

  const handleToggleMute = async () => {
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !isMuted;
    el.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && el.paused) {
      try {
        await el.play();
        setIsPaused(false);
      } catch {
        setIsPaused(true);
      }
    }
  };

  const handleToggleVideoPlay = async () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      try {
        await el.play();
        setIsPaused(false);
      } catch {
        setIsPaused(true);
      }
    } else {
      el.pause();
      setIsPaused(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#141614]">
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <OpeningCover
        isOpen={isOpen}
        guestName={guest.displayName}
        isPersonalized={guest.isPersonalized}
        onOpen={() => {
          void handleOpenInvitation();
        }}
      />

      <main id="beranda">
        <section className="w-full bg-[#141614] text-[#F7F7F4]">
          {/* Unobstructed 16:9 hero film frame so lyrics and beach scenery stay fully visible */}
          <div className="mx-auto max-w-6xl">
            <div className="relative aspect-video w-full overflow-hidden bg-[#0D0F0D]">
              <video
                ref={videoRef}
                src={WEDDING_META.heroVideo}
                poster={WEDDING_META.heroImage}
                loop
                playsInline
                muted={isMuted}
                preload="auto"
                onClick={() => {
                  void handleToggleVideoPlay();
                }}
                onPlay={() => setIsPaused(false)}
                onPause={() => setIsPaused(true)}
                className="h-full w-full object-cover cursor-pointer"
                aria-label="Video prewedding Rahman & Tiara"
              />

              {isOpen && isPaused && (
                <button
                  type="button"
                  onClick={() => {
                    void handleToggleVideoPlay();
                  }}
                  aria-label="Putar video"
                  className="absolute inset-0 flex items-center justify-center bg-[#141614]/35 transition-colors hover:bg-[#141614]/25 cursor-pointer"
                >
                  <span className="flex h-16 w-16 items-center justify-center bg-[#F7F7F4]/95 text-[#141614]">
                    <Play className="h-6 w-6 translate-x-0.5" fill="currentColor" strokeWidth={1.5} />
                  </span>
                </button>
              )}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={isOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mx-auto max-w-6xl px-6 md:px-10 py-10 md:py-12 flex flex-col md:flex-row md:items-end justify-between gap-4 border-t border-[#F7F7F4]/12"
          >
            <div>
              <p className="font-mono text-xs text-[#F4E9BE]">
                {WEDDING_META.dateDisplay} · {WEDDING_META.city}
              </p>
              <h1 className="mt-2 font-display font-semibold tracking-[-0.035em] text-[clamp(2.75rem,6.5vw,5rem)] leading-[0.95]">
                {WEDDING_META.coupleTitle}
              </h1>
            </div>
            {guest.isPersonalized && (
              <p className="text-sm md:text-base text-[#F7F7F4]/80 font-medium md:text-right">
                {guest.displayName}
              </p>
            )}
          </motion.div>
        </section>

        <CoupleAndStory />
        <EventsAndCountdown resolvedAddress={resolvedVenue?.formattedAddress} />
        <PhotoGallery />
        <VenueMapSection
          apiKeyPresent={Boolean(GOOGLE_MAPS_API_KEY)}
          quotaExceeded={quotaExceeded}
          onVenueResolved={setResolvedVenue}
        />
        <RsvpSection
          initialGuestName={guest.displayName}
          initialGuestSlug={guest.slug}
          isPersonalized={guest.isPersonalized}
        />
      </main>

      <GiftAndInviteFooter />

      {/* Minimal floating audio toggle controlling the hero video's soundtrack */}
      {isOpen && (
        <button
          type="button"
          onClick={() => {
            void handleToggleMute();
          }}
          aria-label={isMuted ? 'Nyalakan suara video' : 'Bisukan suara video'}
          className="fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center border border-[#D6D8CE] bg-[#141614] text-[#F7F7F4] shadow-md transition-colors hover:bg-[#2342C9] cursor-pointer"
        >
          {isMuted ? (
            <VolumeX className="h-4 w-4" strokeWidth={1.8} />
          ) : (
            <Volume2 className="h-4 w-4 text-[#F4E9BE]" strokeWidth={1.8} />
          )}
        </button>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      {GOOGLE_MAPS_API_KEY ? (
        <APIProvider apiKey={GOOGLE_MAPS_API_KEY} language="id" region="ID">
          <InvitationContent />
        </APIProvider>
      ) : (
        <InvitationContent />
      )}
    </ErrorBoundary>
  );
}

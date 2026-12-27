import { useEffect, useMemo, useRef, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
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
const BACKSOUND_PATH = '/audio/backsound.mp3';

function InvitationContent() {
  const guest = useMemo(() => getGuestFromLocation(), []);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasAudioFile, setHasAudioFile] = useState(true);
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
    const el = audioRef.current;
    if (!el || !hasAudioFile) return;
    try {
      await el.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const handleToggleAudio = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#141614]">
      {/* Pure local backsound audio (place your personal MP3 at public/audio/backsound.mp3) */}
      <audio
        ref={audioRef}
        src={BACKSOUND_PATH}
        loop
        preload="auto"
        onError={() => {
          setHasAudioFile(false);
          setIsPlaying(false);
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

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
        <section className="relative h-[78vh] min-h-[540px] max-h-[820px] w-full overflow-hidden bg-[#141614]">
          <img
            src={WEDDING_META.heroImage}
            alt={WEDDING_META.heroImageAlt}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#141614]/88 via-[#141614]/35 to-transparent"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.75, delay: 0.15 }}
            className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-6 md:px-10 pb-12 md:pb-16 text-[#F7F7F4]"
          >
            <p className="font-mono text-xs text-[#F4E9BE]">
              {WEDDING_META.dateDisplay} · {WEDDING_META.city}
            </p>
            <h1 className="mt-2 font-display font-semibold tracking-[-0.035em] text-[clamp(3rem,7vw,5.75rem)] leading-[0.95]">
              {WEDDING_META.coupleTitle}
            </h1>
            {guest.isPersonalized && (
              <p className="mt-3 text-base md:text-lg text-[#F7F7F4]/90">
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

      {/* Minimal floating audio toggle shown only when local backsound exists */}
      {isOpen && hasAudioFile && (
        <button
          type="button"
          onClick={() => {
            void handleToggleAudio();
          }}
          aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
          className="fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center border border-[#D6D8CE] bg-[#141614] text-[#F7F7F4] shadow-md transition-colors hover:bg-[#2342C9] cursor-pointer"
        >
          {isPlaying ? (
            <Volume2 className="h-4 w-4 text-[#F4E9BE]" strokeWidth={1.8} />
          ) : (
            <VolumeX className="h-4 w-4" strokeWidth={1.8} />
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

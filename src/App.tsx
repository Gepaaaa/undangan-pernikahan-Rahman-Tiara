import { useEffect, useRef, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { APIProvider } from '@vis.gl/react-google-maps';
import { motion } from 'framer-motion';
import { Play, Volume2, VolumeX } from 'lucide-react';
import { WEDDING_META } from '@/src/data/weddingData';
import { db } from '@/src/lib/firebase';
import { getInviteCodeFromLocation, ParsedGuest } from '@/src/lib/guestName';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OpeningCover } from './components/OpeningCover';
import { CoupleAndStory } from './components/CoupleAndStory';
import { EventsAndCountdown } from './components/EventsAndCountdown';
import { PhotoGallery } from './components/PhotoGallery';
import { VenueMapSection } from './components/VenueMapSection';
import { RsvpSection } from './components/RsvpSection';
import { GiftAndInviteFooter } from './components/GiftAndInviteFooter';
import { HiddenAdminPanel } from './components/HiddenAdminPanel';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
const DEFAULT_GUEST: ParsedGuest = {
  displayName: '',
  slug: '',
  isPersonalized: false,
};

const INVITE_CACHE_PREFIX = 'rt_invite_';

function readCachedGuest(code: string | null): ParsedGuest {
  if (!code || typeof window === 'undefined') return DEFAULT_GUEST;
  try {
    const cached = window.localStorage.getItem(`${INVITE_CACHE_PREFIX}${code}`);
    if (cached && cached.trim()) {
      return { displayName: cached.trim(), slug: code, isPersonalized: true };
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_GUEST;
}

function InvitationContent() {
  const initialCodeRef = useRef<string | null>(getInviteCodeFromLocation());
  const [guest, setGuest] = useState<ParsedGuest>(() =>
    readCachedGuest(initialCodeRef.current)
  );
  const [isResolvingGuest, setIsResolvingGuest] = useState<boolean>(() => {
    const code = initialCodeRef.current;
    if (!code) return false;
    return !readCachedGuest(code).isPersonalized;
  });
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef(false);
  const tapTimestampsRef = useRef<number[]>([]);

  const [isOpen, setIsOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isPaused, setIsPaused] = useState(true);
  const [adminOpen, setAdminOpen] = useState(false);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  // Resolve guest name strictly via random invite code stored in Firestore
  useEffect(() => {
    const code = initialCodeRef.current;
    if (!code) {
      setIsResolvingGuest(false);
      return;
    }

    let cancelled = false;
    void getDoc(doc(db, 'invites', code))
      .then((snap) => {
        if (cancelled) return;
        if (!snap.exists()) {
          setGuest(DEFAULT_GUEST);
          try {
            window.localStorage.removeItem(`${INVITE_CACHE_PREFIX}${code}`);
          } catch {
            // Ignore storage errors
          }
          return;
        }
        const data = snap.data();
        if (typeof data.guestName === 'string' && data.guestName.trim()) {
          const cleanName = data.guestName.trim();
          setGuest({
            displayName: cleanName,
            slug: code,
            isPersonalized: true,
          });
          try {
            window.localStorage.setItem(`${INVITE_CACHE_PREFIX}${code}`, cleanName);
          } catch {
            // Ignore storage errors
          }
        }
      })
      .catch(() => {
        // Silently keep cached or universal state on lookup failure
      })
      .finally(() => {
        if (!cancelled) setIsResolvingGuest(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuota);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen && !adminOpen ? '' : 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, adminOpen]);

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current !== null) {
        window.clearTimeout(longPressTimerRef.current);
      }
    };
  }, []);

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

  // Hidden owner trigger on the mute button: long-press 8s OR 12 quick taps
  const clearLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleMutePointerDown = () => {
    longPressTriggeredRef.current = false;
    clearLongPress();
    longPressTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      setAdminOpen(true);
    }, 8000);
  };

  const handleMuteClick = () => {
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false;
      return;
    }
    const now = Date.now();
    const recent = tapTimestampsRef.current.filter((t) => now - t < 4500);
    recent.push(now);
    tapTimestampsRef.current = recent;
    if (recent.length >= 12) {
      tapTimestampsRef.current = [];
      setAdminOpen(true);
      return;
    }
    void handleToggleMute();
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
        isResolving={isResolvingGuest}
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
        <EventsAndCountdown />
        <PhotoGallery />
        <VenueMapSection
          apiKeyPresent={Boolean(GOOGLE_MAPS_API_KEY)}
          quotaExceeded={quotaExceeded}
        />
        <RsvpSection
          initialGuestName={guest.displayName}
          initialGuestSlug={guest.slug}
          isPersonalized={guest.isPersonalized}
        />
      </main>

      <GiftAndInviteFooter />

      {/* Minimal floating audio toggle (also hidden trigger: hold 8s or tap 12x) */}
      <button
        type="button"
        onPointerDown={handleMutePointerDown}
        onPointerUp={clearLongPress}
        onPointerLeave={clearLongPress}
        onPointerCancel={clearLongPress}
        onContextMenu={(e) => {
          if (isOpen) e.preventDefault();
        }}
        onClick={handleMuteClick}
        aria-label={isMuted ? 'Nyalakan suara video' : 'Bisukan suara video'}
        className={`fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center border border-[#D6D8CE] bg-[#141614] text-[#F7F7F4] shadow-md transition-colors hover:bg-[#2342C9] cursor-pointer select-none ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {isMuted ? (
          <VolumeX className="h-4 w-4" strokeWidth={1.8} />
        ) : (
          <Volume2 className="h-4 w-4 text-[#F4E9BE]" strokeWidth={1.8} />
        )}
      </button>

      <HiddenAdminPanel isOpen={adminOpen} onClose={() => setAdminOpen(false)} />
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

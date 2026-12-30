import { useEffect, useRef, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { APIProvider } from '@vis.gl/react-google-maps';
import { motion } from 'framer-motion';
import {
  CalendarHeart,
  Disc3,
  Heart,
  Images,
  MailCheck,
  MapPin,
  Play,
  VolumeX,
} from 'lucide-react';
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
import { BotanicalDivider } from './components/WeddingOrnament';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
const DEFAULT_GUEST: ParsedGuest = {
  displayName: '',
  slug: '',
  isPersonalized: false,
};

const INVITE_CACHE_PREFIX = 'rt_invite_';

const NAV_ITEMS = [
  { href: '#mempelai', label: 'Mempelai', Icon: Heart },
  { href: '#acara', label: 'Acara', Icon: CalendarHeart },
  { href: '#galeri', label: 'Galeri', Icon: Images },
  { href: '#lokasi', label: 'Lokasi', Icon: MapPin },
  { href: '#rsvp', label: 'RSVP', Icon: MailCheck },
];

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
  const [activeSection, setActiveSection] = useState<string>('');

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

  useEffect(() => {
    if (!isOpen || typeof IntersectionObserver === 'undefined') return;
    const sectionIds = ['mempelai', 'acara', 'galeri', 'lokasi', 'rsvp'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: [0.1, 0.35, 0.6] }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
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
    <div className="min-h-screen bg-[#FAF7F2] text-[#1E242B]">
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
        {/* Soft ivory stationery hero framing the unobstructed 16:9 prewedding film */}
        <section className="relative w-full bg-[#F2ECE2] paper-grain pt-10 pb-14 md:pt-14 md:pb-20 px-4 sm:px-6 md:px-10 hairline-b">
          <div className="mx-auto max-w-5xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={isOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="mb-6 md:mb-8"
            >
              <p className="text-[11px] uppercase tracking-[0.34em] text-[#A9814C] font-medium">
                The Wedding of
              </p>
              <h1 className="mt-2 font-display font-medium tracking-[0.02em] text-[#1E3A56] text-[clamp(2.5rem,7vw,4.5rem)] leading-[1.05]">
                <span>{WEDDING_META.groomShort}</span>
                <span className="font-script text-[0.95em] text-[#A9814C] mx-3 md:mx-4">
                  &amp;
                </span>
                <span>{WEDDING_META.brideShort}</span>
              </h1>
              <p className="mt-2.5 font-display italic text-base md:text-lg text-[#5C6268]">
                {WEDDING_META.dateDisplay} · {WEDDING_META.city}
              </p>
            </motion.div>

            {/* Parchment-matted unobstructed 16:9 hero film frame so lyrics and beach scenery stay fully visible */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={isOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.75, delay: 0.2 }}
              className="mx-auto rounded-[1.5rem] border border-[#D9C4A0] bg-[#FFFDF9] p-2.5 sm:p-3.5 shadow-[0_18px_50px_rgba(30,58,86,0.1)]"
            >
              <div className="relative aspect-video w-full overflow-hidden rounded-[1rem] bg-[#152A40]">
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
                    className="absolute inset-0 flex items-center justify-center bg-[#152A40]/30 transition-colors hover:bg-[#152A40]/20 cursor-pointer"
                  >
                    <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#E8D5B5]/80 bg-[#FAF7F2]/95 text-[#1E3A56] shadow-lg transition-transform hover:scale-105">
                      <Play
                        className="h-6 w-6 translate-x-0.5"
                        fill="currentColor"
                        strokeWidth={1.5}
                      />
                    </span>
                  </button>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={isOpen ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="mt-7 flex flex-col items-center gap-3"
            >
              <BotanicalDivider />
              {guest.isPersonalized && (
                <p className="text-sm text-[#5C6268]">
                  Merupakan suatu kehormatan bagi kami atas kehadiran{' '}
                  <span className="font-display text-lg font-semibold text-[#1E3A56]">
                    {guest.displayName}
                  </span>
                </p>
              )}
            </motion.div>
          </div>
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

      {/* Floating bottom wedding navigation pill */}
      <nav
        aria-label="Navigasi undangan"
        className={`fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-full border border-[#D9C4A0]/80 bg-[#FFFDF9]/92 px-2 py-1.5 shadow-[0_10px_30px_rgba(30,58,86,0.14)] backdrop-blur-md transition-all duration-500 ${
          isOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <ul className="flex items-center gap-0.5 sm:gap-1">
          {NAV_ITEMS.map(({ href, label, Icon }) => {
            const isActive = activeSection === href;
            return (
              <li key={href}>
                <a
                  href={href}
                  aria-label={label}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => setActiveSection(href)}
                  className={`flex flex-col sm:flex-row items-center gap-0.5 sm:gap-1.5 rounded-full px-3 sm:px-3.5 py-1.5 transition-colors ${
                    isActive
                      ? 'bg-[#F2ECE2] text-[#1E3A56]'
                      : 'text-[#5C6268] hover:bg-[#F2ECE2]/70 hover:text-[#1E3A56]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={isActive ? 2 : 1.6} />
                  <span className="text-[10px] sm:text-xs font-medium leading-none">
                    {label}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Elegant circular vinyl audio toggle (preserves hidden admin trigger: hold 8s or tap 12x) */}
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
        className={`fixed bottom-20 right-4 sm:bottom-5 sm:right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#D9C4A0] bg-[#1E3A56] text-[#FAF7F2] shadow-[0_8px_24px_rgba(30,58,86,0.28)] transition-all hover:bg-[#152A40] cursor-pointer select-none ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {isMuted ? (
          <VolumeX className="h-4 w-4 text-[#E8D5B5]/80" strokeWidth={1.8} />
        ) : (
          <Disc3
            className={`h-5 w-5 text-[#E8D5B5] ${isPaused ? '' : 'spin-slow'}`}
            strokeWidth={1.7}
          />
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

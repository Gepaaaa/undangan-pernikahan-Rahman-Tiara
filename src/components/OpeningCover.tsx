import { motion, AnimatePresence } from 'framer-motion';
import { MailOpen } from 'lucide-react';
import { WEDDING_META } from '@/src/data/weddingData';
import { BotanicalDivider, CornerAccent, MonogramSeal } from './WeddingOrnament';

interface OpeningCoverProps {
  isOpen: boolean;
  guestName: string;
  isPersonalized: boolean;
  isResolving?: boolean;
  onOpen: () => void;
}

const EASE_SOFT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function OpeningCover({
  isOpen,
  guestName,
  isPersonalized,
  isResolving = false,
  onOpen,
}: OpeningCoverProps) {
  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="opening-cover"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            y: -40,
            transition: { duration: 0.75, ease: EASE_SOFT },
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#152A40] text-[#FAF7F2]"
          aria-label="Undangan Pernikahan Rahman & Tiara"
        >
          {/* Full-bleed beach hero photograph with dreamy coastal navy veil */}
          <motion.img
            src={WEDDING_META.heroImage}
            alt={WEDDING_META.heroImageAlt}
            referrerPolicy="no-referrer"
            initial={{ scale: 1.1, opacity: 0.85 }}
            animate={{ scale: 1.04, opacity: 0.96 }}
            transition={{ duration: 2.2, ease: EASE_SOFT }}
            className="absolute inset-0 h-full w-full object-cover object-[50%_38%]"
          />

          <div
            className="absolute inset-0 bg-gradient-to-b from-[#152A40]/75 via-[#152A40]/45 to-[#152A40]/92"
            aria-hidden="true"
          />

          {/* Subtle printed invitation inner border (symmetrical corners) */}
          <div
            className="pointer-events-none absolute inset-3 sm:inset-5 md:inset-6 border border-[#E8D5B5]/35 rounded-xl"
            aria-hidden="true"
          >
            <CornerAccent position="tl" tone="dark" variant="frame" />
            <CornerAccent position="tr" tone="dark" variant="frame" />
            <CornerAccent position="bl" tone="dark" variant="frame" />
            <CornerAccent position="br" tone="dark" variant="frame" />
          </div>

          {/* Centered stationery content */}
          <div className="relative z-10 flex h-full w-full max-w-2xl flex-col items-center justify-between px-8 py-10 sm:py-12 md:py-14 text-center">
            {/* Top label */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.15, ease: EASE_SOFT }}
              className="flex flex-col items-center gap-3"
            >
              <p className="text-[11px] sm:text-xs uppercase tracking-[0.34em] text-[#E8D5B5] font-medium">
                Undangan Pernikahan
              </p>
              <MonogramSeal tone="dark" size="sm" />
            </motion.div>

            {/* Center couple name */}
            <div className="my-auto flex flex-col items-center py-4">
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.25, ease: EASE_SOFT }}
                className="font-script text-2xl sm:text-3xl text-[#E8D5B5] mb-1"
              >
                The Wedding of
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.35, ease: EASE_SOFT }}
                className="font-display font-medium tracking-[0.02em] leading-[1.0] text-[#FAF7F2] text-[clamp(3rem,10vw,5.75rem)] drop-shadow-[0_4px_24px_rgba(21,42,64,0.5)]"
              >
                <span className="block">{WEDDING_META.groomShort}</span>
                <span className="block font-script text-[0.7em] text-[#E8D5B5] my-0.5 leading-[0.82]">
                  &amp;
                </span>
                <span className="block">{WEDDING_META.brideShort}</span>
              </motion.h1>

              <motion.div
                initial={{ opacity: 0, scaleX: 0.6 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 0.8, delay: 0.55, ease: EASE_SOFT }}
                className="mt-4"
              >
                <BotanicalDivider tone="dark" />
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.68, ease: EASE_SOFT }}
                className="mt-3 font-display italic text-lg sm:text-xl tracking-[0.04em] text-[#FAF7F2]"
              >
                {WEDDING_META.dateDisplay}
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.76, ease: EASE_SOFT }}
                className="mt-1 text-xs uppercase tracking-[0.26em] text-[#E8D5B5] drop-shadow-[0_1px_6px_rgba(21,42,64,0.75)]"
              >
                {WEDDING_META.city}
              </motion.p>
            </div>

            {/* Bottom guest plate & open invitation button */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.88, ease: EASE_SOFT }}
              className="flex w-full max-w-sm flex-col items-center gap-3.5"
            >
              {isPersonalized ? (
                <div className="w-full rounded-2xl border border-[#E8D5B5]/35 bg-[#152A40]/60 px-6 py-3.5 backdrop-blur-md">
                  <p className="text-[11px] tracking-[0.18em] uppercase text-[#E8D5B5]">
                    Kepada Yth. Bapak/Ibu/Saudara/i
                  </p>
                  <p
                    className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#FAF7F2] leading-snug break-words"
                    data-testid="invited-guest-name"
                  >
                    {guestName}
                  </p>
                </div>
              ) : isResolving ? (
                <div className="min-h-[72px]" aria-hidden="true" />
              ) : (
                <p className="text-xs tracking-[0.2em] uppercase text-[#FAF7F2]/90 drop-shadow-[0_1px_6px_rgba(21,42,64,0.75)]">
                  Kepada Yth. Bapak/Ibu/Saudara/i
                </p>
              )}

              <button
                type="button"
                onClick={onOpen}
                className="group inline-flex items-center justify-center gap-2.5 rounded-full border border-[#E8D5B5]/70 bg-[#FAF7F2] px-8 py-3 text-sm font-semibold tracking-[0.06em] text-[#1E3A56] shadow-[0_10px_30px_rgba(0,0,0,0.28)] transition-all duration-300 hover:bg-[#E8D5B5] hover:text-[#152A40] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8D5B5] cursor-pointer whitespace-nowrap min-h-[46px]"
              >
                <MailOpen
                  className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5"
                  strokeWidth={1.8}
                />
                <span>Buka Undangan</span>
              </button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

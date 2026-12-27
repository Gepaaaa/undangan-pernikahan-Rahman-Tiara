import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { WEDDING_META } from '@/src/data/weddingData';

interface OpeningCoverProps {
  isOpen: boolean;
  guestName: string;
  isPersonalized: boolean;
  isResolving?: boolean;
  onOpen: () => void;
}

const EASE_SNAP: [number, number, number, number] = [0.16, 1, 0.3, 1];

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
            y: -32,
            transition: { duration: 0.65, ease: EASE_SNAP },
          }}
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#141614] text-[#F7F7F4]"
          aria-label="Undangan Pernikahan Rahman & Tiara"
        >
          <motion.img
            src={WEDDING_META.heroImage}
            alt={WEDDING_META.heroImageAlt}
            referrerPolicy="no-referrer"
            initial={{ scale: 1.12, opacity: 0.85 }}
            animate={{ scale: 1.07, opacity: 0.94 }}
            transition={{ duration: 1.8, ease: EASE_SNAP }}
            className="absolute inset-0 h-full w-full object-cover object-[50%_40%]"
          />

          <div
            className="absolute inset-0 bg-gradient-to-b from-[#141614]/80 via-[#141614]/40 to-[#141614]/92"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: EASE_SNAP }}
            className="relative z-10 flex items-center justify-between px-6 md:px-10 pt-7 md:pt-9 font-mono text-xs text-[#F7F7F4]/85"
          >
            <span>{WEDDING_META.dateShort}</span>
            <span>{WEDDING_META.city}</span>
          </motion.div>

          <div className="relative z-10 mx-auto w-full max-w-5xl px-6 md:px-10">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25, ease: EASE_SNAP }}
              className="mb-4 inline-flex items-center gap-3 font-mono text-xs md:text-sm uppercase tracking-[0.26em] text-[#F4E9BE]"
            >
              <span className="h-px w-8 bg-[#F4E9BE]/70" aria-hidden="true" />
              <span>Wedding Invitation</span>
            </motion.p>

            <h1 className="font-display font-semibold tracking-[-0.035em] leading-[0.9] text-[#F7F7F4] text-[clamp(3.75rem,12vw,8.5rem)]">
              <motion.span
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.35, ease: EASE_SNAP }}
                className="block"
              >
                {WEDDING_META.groomShort}
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.5, ease: EASE_SNAP }}
                className="block"
              >
                <span className="text-[#2342C9] bg-[#F7F7F4] px-3 mr-3 md:mr-5 inline-block leading-[0.95] font-medium">
                  &amp;
                </span>
                {WEDDING_META.brideShort}
              </motion.span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.72, ease: EASE_SNAP }}
              className="mt-6 text-sm text-[#F7F7F4]/85"
            >
              {WEDDING_META.dateDisplay}
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.88, ease: EASE_SNAP }}
            className="relative z-10 w-full px-6 md:px-10 pb-8 md:pb-12"
          >
            <div
              className={`mx-auto flex max-w-5xl flex-col sm:flex-row sm:items-end gap-6 border-t border-[#F7F7F4]/25 pt-6 ${
                isPersonalized || isResolving ? 'justify-between' : 'sm:justify-end'
              }`}
            >
              {isPersonalized ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: EASE_SNAP }}
                >
                  <p className="font-mono text-xs text-[#F7F7F4]/70">
                    Kepada
                  </p>
                  <p
                    className="mt-1 font-display text-3xl md:text-4xl font-medium tracking-[-0.02em] text-[#F7F7F4] break-words"
                    data-testid="invited-guest-name"
                  >
                    {guestName}
                  </p>
                </motion.div>
              ) : isResolving ? (
                <div className="min-h-[58px]" aria-hidden="true" />
              ) : null}

              <button
                type="button"
                onClick={onOpen}
                className="inline-flex items-center justify-center gap-2 bg-[#2342C9] px-7 py-4 text-sm font-semibold text-[#F7F7F4] transition-colors hover:bg-[#19319E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4E9BE] cursor-pointer whitespace-nowrap min-h-[48px] shrink-0"
              >
                <span>Buka Undangan</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

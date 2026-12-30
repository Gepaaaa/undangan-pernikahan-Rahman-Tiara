import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { WEDDING_META } from '@/src/data/weddingData';
import { BotanicalDivider, CornerAccent } from './WeddingOrnament';

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function calculateCountdown(targetIso: string): CountdownParts {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isPast: false };
}

export function EventsAndCountdown() {
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    calculateCountdown(WEDDING_META.isoStartDate)
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(calculateCountdown(WEDDING_META.isoStartDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const units = [
    { label: 'Hari', value: String(countdown.days).padStart(2, '0') },
    { label: 'Jam', value: String(countdown.hours).padStart(2, '0') },
    { label: 'Menit', value: String(countdown.minutes).padStart(2, '0') },
    { label: 'Detik', value: String(countdown.seconds).padStart(2, '0') },
  ];

  return (
    <section
      id="acara"
      className="relative bg-[#1E3A56] text-[#FAF7F2] py-20 md:py-28 px-6 md:px-10 overflow-hidden"
    >
      {/* Subtle decorative radial glow matching coastal twilight */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(232,213,181,0.12),transparent_60%)]"
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7 }}
        className="relative mx-auto max-w-4xl rounded-[2rem] border border-[#E8D5B5]/35 bg-[#152A40]/40 px-6 py-12 sm:px-12 sm:py-16 text-center backdrop-blur-[2px]"
      >
        <CornerAccent position="tl" tone="dark" variant="lg" />
        <CornerAccent position="tr" tone="dark" variant="lg" />
        <CornerAccent position="bl" tone="dark" variant="lg" />
        <CornerAccent position="br" tone="dark" variant="lg" />

        <p className="text-[11px] uppercase tracking-[0.34em] text-[#E8D5B5] font-medium">
          Menuju Hari Bahagia
        </p>
        <h2 className="mt-3 font-display text-4xl sm:text-5xl md:text-6xl font-medium text-[#FAF7F2]">
          {WEDDING_META.dateDisplay}
        </h2>
        <p className="mt-2 font-display italic text-lg text-[#E8D5B5]/90">
          {WEDDING_META.city}
        </p>

        <BotanicalDivider tone="dark" className="my-8" />

        <div className="mx-auto grid max-w-xl grid-cols-4 gap-3 sm:gap-5">
          {units.map((unit) => (
            <div
              key={unit.label}
              className="rounded-2xl border border-[#E8D5B5]/30 bg-[#FAF7F2]/[0.06] py-4 sm:py-5 px-2"
            >
              <p className="font-display text-3xl sm:text-5xl font-medium text-[#E8D5B5] tabular-nums leading-none">
                {unit.value}
              </p>
              <p className="mt-2 text-[10px] sm:text-xs uppercase tracking-[0.18em] text-[#FAF7F2]/70">
                {unit.label}
              </p>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

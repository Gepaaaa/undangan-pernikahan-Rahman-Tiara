import { useEffect, useState } from 'react';
import { WEDDING_META } from '@/src/data/weddingData';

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
    <section id="acara" className="bg-[#141614] text-[#F7F7F4] py-20 md:py-28 px-6 md:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <div className="max-w-lg">
            <p className="font-mono text-xs text-[#F4E9BE]">02 / SAVE THE DATE</p>
            <h2 className="mt-2 font-display text-4xl md:text-6xl font-semibold tracking-[-0.03em] text-[#F7F7F4]">
              {WEDDING_META.dateDisplay}
            </h2>
          </div>

          <div className="grid grid-cols-4 gap-5 md:gap-8">
            {units.map((unit) => (
              <div key={unit.label} className="text-left md:text-right">
                <p className="font-mono text-4xl md:text-5xl font-medium text-[#F4E9BE] tabular-nums leading-none">
                  {unit.value}
                </p>
                <p className="mt-2 font-mono text-xs text-[#F7F7F4]/60">
                  {unit.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

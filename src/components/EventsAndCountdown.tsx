import { useEffect, useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { motion } from 'framer-motion';
import { EVENT_SCHEDULE, WEDDING_META } from '@/src/data/weddingData';
import { downloadWeddingCalendarInvite } from '@/src/lib/calendar';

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

interface EventsAndCountdownProps {
  resolvedAddress?: string;
}

export function EventsAndCountdown({ resolvedAddress }: EventsAndCountdownProps) {
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    calculateCountdown(WEDDING_META.isoStartDate)
  );
  const [savedCalendar, setSavedCalendar] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(calculateCountdown(WEDDING_META.isoStartDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleSaveCalendar = () => {
    downloadWeddingCalendarInvite(resolvedAddress);
    setSavedCalendar(true);
    window.setTimeout(() => setSavedCalendar(false), 3000);
  };

  const units = [
    { label: 'Hari', value: String(countdown.days).padStart(2, '0') },
    { label: 'Jam', value: String(countdown.hours).padStart(2, '0') },
    { label: 'Menit', value: String(countdown.minutes).padStart(2, '0') },
    { label: 'Detik', value: String(countdown.seconds).padStart(2, '0') },
  ];

  return (
    <section id="acara" className="bg-[#141614] text-[#F7F7F4] py-20 md:py-28 px-6 md:px-10">
      <div className="mx-auto max-w-6xl">
        {/* Heading + Live Countdown */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 pb-14 border-b border-[#F7F7F4]/15">
          <div className="max-w-lg">
            <p className="font-mono text-xs text-[#F4E9BE]">02 / JADWAL</p>
            <h2 className="mt-2 font-display text-4xl md:text-6xl font-semibold tracking-[-0.03em] text-[#F7F7F4]">
              Save the Date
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

        {/* Event Schedule Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#F7F7F4]/15 pt-12">
          {EVENT_SCHEDULE.map((evt, index) => (
            <motion.div
              key={evt.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className={`py-8 md:py-4 ${index === 0 ? 'md:pr-12' : 'md:pl-12'}`}
            >
              <p className="font-mono text-xs text-[#F4E9BE]">
                {evt.index} · {evt.dayDate}
              </p>
              <h3 className="mt-2 font-display text-3xl md:text-4xl font-semibold tracking-[-0.025em] text-[#F7F7F4]">
                {evt.title}
              </h3>

              <dl className="mt-6 space-y-2 text-sm">
                <div className="flex items-center gap-4">
                  <dt className="w-14 shrink-0 font-mono text-xs text-[#F7F7F4]/55">
                    Jam
                  </dt>
                  <dd className="font-mono font-medium text-[#F7F7F4] tabular-nums">
                    {evt.timeRange}
                  </dd>
                </div>
              </dl>
            </motion.div>
          ))}
        </div>

        {/* Save to Calendar Action */}
        <div className="mt-14 pt-8 border-t border-[#F7F7F4]/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-sm text-[#F7F7F4]/70">
            Dress code: Netral, putih gading, denim, atau earth tone.
          </p>
          <button
            type="button"
            onClick={handleSaveCalendar}
            className="inline-flex items-center gap-2.5 bg-[#2342C9] px-6 py-3.5 text-sm font-semibold text-[#F7F7F4] transition-colors hover:bg-[#19319E] cursor-pointer whitespace-nowrap min-h-[44px]"
          >
            <CalendarPlus className="h-4 w-4" strokeWidth={1.7} />
            <span>{savedCalendar ? 'Tersimpan ke Kalender!' : 'Save ke Kalender (.ics)'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

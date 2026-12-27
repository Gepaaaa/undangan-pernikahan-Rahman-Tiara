import { motion } from 'framer-motion';
import { COUPLE_PROFILES, WEDDING_META } from '@/src/data/weddingData';
import { EditorialImage } from './EditorialImage';

const EASE_SNAP: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function CoupleAndStory() {
  return (
    <section id="mempelai" className="py-20 md:py-28 px-6 md:px-10">
      <div className="mx-auto max-w-6xl">
        {/* Opening quote */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: EASE_SNAP }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-16 md:pb-24 hairline-b items-end"
        >
          <div className="lg:col-span-3 font-mono text-xs text-[#2342C9]">
            <p>Assalamu’alaikum wr. wb.</p>
            <p className="mt-2 text-[#565A52]">{WEDDING_META.quoteSource}</p>
          </div>
          <div className="lg:col-span-9">
            <blockquote className="font-display text-2xl md:text-4xl font-medium leading-[1.28] tracking-[-0.02em] text-[#141614]">
              {WEDDING_META.quoteText}
            </blockquote>
          </div>
        </motion.div>

        {/* Section heading */}
        <div className="pt-16 md:pt-20 mb-14">
          <p className="font-mono text-xs text-[#2342C9]">01 / MEMPELAI</p>
          <h2 className="mt-2 font-display text-4xl md:text-6xl font-semibold tracking-[-0.03em] text-[#141614]">
            {WEDDING_META.groomShort} &amp; {WEDDING_META.brideShort}
          </h2>
        </div>

        {/* Bride & Groom Portraits */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14 items-stretch">
          {COUPLE_PROFILES.map((person, index) => (
            <motion.article
              key={person.shortName}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, delay: index * 0.1, ease: EASE_SNAP }}
              className="flex flex-col bg-[#ECEEE7] p-4 md:p-5"
            >
              <EditorialImage
                src={person.image}
                alt={person.imageAlt}
                className="aspect-[3/4] w-full"
              />
              <div className="pt-6 pb-2 px-1 flex flex-col flex-1">
                <span className="font-mono text-xs text-[#2342C9]">
                  {person.role}
                </span>
                <h3 className="mt-2 font-display text-3xl md:text-4xl font-semibold tracking-[-0.025em] text-[#141614]">
                  {person.fullName}
                </h3>
                <p className="mt-3 text-xs font-mono text-[#565A52]">
                  {person.childOrder}
                </p>
                <p className="mt-1 text-sm md:text-base font-medium text-[#141614]">
                  {person.parentsLine}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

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
        <div className="pt-16 md:pt-20 mb-12 md:mb-14">
          <p className="font-mono text-xs text-[#2342C9]">01 / MEMPELAI</p>
          <h2 className="mt-2 font-display text-4xl md:text-6xl font-semibold tracking-[-0.03em] text-[#141614]">
            {WEDDING_META.groomShort} &amp; {WEDDING_META.brideShort}
          </h2>
        </div>

        {/* Real couple photo paired with groom-first editorial profiles */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: EASE_SNAP }}
            className="lg:col-span-5 bg-[#ECEEE7] p-3.5 md:p-4"
          >
            <EditorialImage
              src={WEDDING_META.coupleFeatureImage}
              alt={WEDDING_META.coupleFeatureImageAlt}
              className="aspect-[3/4] w-full"
              imgClassName="object-top"
            />
          </motion.div>

          <div className="lg:col-span-7 flex flex-col divide-y divide-[#D6D8CE]">
            {COUPLE_PROFILES.map((person, index) => (
              <motion.article
                key={person.shortName}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: index * 0.1, ease: EASE_SNAP }}
                className={index === 0 ? 'pb-10 md:pb-12' : 'pt-10 md:pt-12'}
              >
                <span className="font-mono text-xs text-[#2342C9]">
                  {person.role}
                </span>
                <h3 className="mt-2 font-display text-3xl md:text-5xl font-semibold tracking-[-0.028em] text-[#141614] leading-[1.05]">
                  {person.fullName}
                </h3>
                <p className="mt-4 text-xs font-mono text-[#565A52]">
                  {person.childOrder}
                </p>
                <p className="mt-1 text-base md:text-lg font-medium text-[#141614]">
                  {person.parentsLine}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

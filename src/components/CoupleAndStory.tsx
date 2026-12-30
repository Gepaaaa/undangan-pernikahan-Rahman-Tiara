import { motion } from 'framer-motion';
import { COUPLE_PROFILES, WEDDING_META } from '@/src/data/weddingData';
import { EditorialImage } from './EditorialImage';
import { BotanicalDivider } from './WeddingOrnament';

const EASE_SOFT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function CoupleAndStory() {
  const [groom, bride] = COUPLE_PROFILES;

  return (
    <section
      id="mempelai"
      className="relative bg-[#FAF7F2] py-20 md:py-28 px-6 md:px-10"
    >
      <div className="mx-auto max-w-5xl">
        {/* Centered stationery opening quote */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: EASE_SOFT }}
          className="mx-auto max-w-2xl text-center pb-16 md:pb-20 hairline-b"
        >
          <p className="font-display italic text-xl md:text-2xl text-[#1E3A56]">
            Assalamu’alaikum Wr. Wb.
          </p>
          <blockquote className="mt-5 font-display italic text-2xl md:text-[2rem] font-normal leading-[1.45] text-[#1E242B]">
            {WEDDING_META.quoteText}
          </blockquote>
          <p className="mt-5 text-xs uppercase tracking-[0.28em] text-[#A9814C] font-medium">
            {WEDDING_META.quoteSource}
          </p>
        </motion.div>

        {/* Section heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: EASE_SOFT }}
          className="pt-16 md:pt-20 mb-14 text-center"
        >
          <p className="text-[11px] uppercase tracking-[0.34em] text-[#A9814C] font-medium">
            Pasangan Mempelai
          </p>
          <h2 className="mt-2 font-display text-4xl md:text-6xl font-medium tracking-[0.01em] text-[#1E3A56]">
            {WEDDING_META.groomShort}
            <span className="font-script text-[0.95em] text-[#A9814C] mx-3">
              &amp;
            </span>
            {WEDDING_META.brideShort}
          </h2>
          <BotanicalDivider className="mt-5" />
        </motion.div>

        {/* Arch-framed couple portrait paired with refined groom & bride cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, ease: EASE_SOFT }}
            className="lg:col-span-5 flex justify-center"
          >
            <div className="relative w-full max-w-[360px]">
              {/* Offset double champagne arch outline */}
              <div
                className="pointer-events-none absolute -top-3 -right-3 bottom-3 left-3 rounded-t-full rounded-b-2xl border border-[#CBB084]"
                aria-hidden="true"
              />
              <div className="relative rounded-t-full rounded-b-2xl bg-[#FFFDF9] p-3 border border-[#DFD6C7] shadow-[0_18px_45px_rgba(30,58,86,0.08)]">
                <EditorialImage
                  src={WEDDING_META.coupleFeatureImage}
                  alt={WEDDING_META.coupleFeatureImageAlt}
                  className="aspect-[3/4] w-full rounded-t-full rounded-b-xl"
                  imgClassName="object-[50%_20%] scale-[1.08]"
                />
              </div>
            </div>
          </motion.div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#DFD6C7] bg-[#FFFDF9] px-7 py-10 sm:px-12 sm:py-12 text-center shadow-[0_12px_36px_rgba(30,58,86,0.05)] paper-grain">
              {[groom, bride].map((person, index) => (
                <motion.article
                  key={person.shortName}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.65, delay: index * 0.1, ease: EASE_SOFT }}
                >
                  {index === 1 && (
                    <div className="my-8 flex items-center justify-center gap-4" aria-hidden="true">
                      <span className="h-px w-16 bg-[#DFD6C7]" />
                      <span className="font-script text-5xl text-[#A9814C] leading-none">
                        &amp;
                      </span>
                      <span className="h-px w-16 bg-[#DFD6C7]" />
                    </div>
                  )}
                  <p className="text-[11px] uppercase tracking-[0.28em] text-[#A9814C] font-medium">
                    {person.role}
                  </p>
                  <h3 className="mt-2 font-display text-3xl sm:text-4xl md:text-[2.75rem] font-semibold text-[#1E3A56] leading-[1.12]">
                    {person.fullName}
                  </h3>
                  <p className="mt-3 font-display italic text-base text-[#5C6268]">
                    {person.childOrder}
                  </p>
                  <p className="mt-1 text-sm sm:text-base font-medium text-[#1E242B]">
                    {person.parentsLine}
                  </p>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GALLERY_ITEMS } from '@/src/data/weddingData';
import { EditorialImage } from './EditorialImage';
import { BotanicalDivider } from './WeddingOrnament';

export function PhotoGallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % GALLERY_ITEMS.length
        );
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex]);

  const activeItem = activeIndex !== null ? GALLERY_ITEMS[activeIndex] : null;

  return (
    <section
      id="galeri"
      className="bg-[#FAF7F2] py-20 md:py-28 px-6 md:px-10"
    >
      <div className="mx-auto max-w-6xl">
        {/* Centered album heading (no portfolio filter tabs) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="text-center mb-14"
        >
          <p className="text-[11px] uppercase tracking-[0.34em] text-[#A9814C] font-medium">
            Galeri Foto
          </p>
          <h2 className="mt-2 font-display text-4xl md:text-6xl font-medium text-[#1E3A56]">
            Momen Kami
          </h2>
          <BotanicalDivider className="mt-5" />
        </motion.div>

        {/* Warm wedding album masonry cards matching each photo's natural aspect ratio */}
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {GALLERY_ITEMS.map((item, idx) => (
            <motion.figure
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: idx * 0.05 }}
              className="break-inside-avoid rounded-2xl border border-[#DFD6C7] bg-[#FFFDF9] p-3 pb-4 shadow-[0_10px_28px_rgba(30,58,86,0.06)] transition-shadow duration-300 hover:shadow-[0_16px_36px_rgba(30,58,86,0.11)]"
            >
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="group block w-full text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A56] rounded-xl"
                aria-label={`Perbesar foto ${item.title}`}
              >
                <EditorialImage
                  src={item.image}
                  alt={item.alt}
                  className={`w-full rounded-xl ${item.aspectClass}`}
                  imgClassName={`${item.imgClassName ?? 'object-center'} transition-transform duration-700 group-hover:scale-[1.04]`}
                />
                <figcaption className="pt-3.5 px-2">
                  <p className="font-display text-xl font-semibold text-[#1E3A56] group-hover:text-[#A9814C] transition-colors">
                    {item.title}
                  </p>
                  <p className="mt-1 font-display italic text-sm leading-relaxed text-[#5C6268]">
                    {item.caption}
                  </p>
                </figcaption>
              </button>
            </motion.figure>
          ))}
        </div>
      </div>

      {/* Fullscreen Warm-Dark Lightbox */}
      <AnimatePresence>
        {activeItem && activeIndex !== null && (
          <motion.div
            key="gallery-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#152A40]/95 p-4 md:p-10 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              className="absolute top-5 right-5 flex h-11 w-11 items-center justify-center rounded-full border border-[#E8D5B5]/35 text-[#FAF7F2] hover:bg-[#FAF7F2]/10 transition-colors cursor-pointer"
              aria-label="Tutup galeri"
            >
              <X className="h-5 w-5" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex(
                  (activeIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
                );
              }}
              className="absolute left-3 md:left-8 flex h-11 w-11 items-center justify-center rounded-full border border-[#E8D5B5]/35 text-[#FAF7F2] hover:bg-[#FAF7F2]/10 transition-colors cursor-pointer"
              aria-label="Foto sebelumnya"
            >
              <ChevronLeft className="h-6 w-6" strokeWidth={1.5} />
            </button>

            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.24 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[88vh] max-w-4xl flex-col items-center"
            >
              <div className="rounded-2xl border border-[#E8D5B5]/35 bg-[#FFFDF9]/10 p-2">
                <img
                  src={activeItem.image}
                  alt={activeItem.alt}
                  referrerPolicy="no-referrer"
                  className="max-h-[70vh] w-auto rounded-xl object-contain"
                />
              </div>
              <div className="mt-4 text-center text-[#FAF7F2]">
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#E8D5B5] tabular-nums">
                  {activeIndex + 1} / {GALLERY_ITEMS.length}
                </p>
                <p className="mt-1 font-display text-2xl font-medium">
                  {activeItem.title}
                </p>
                <p className="mt-1 font-display italic text-base text-[#FAF7F2]/80 max-w-lg">
                  {activeItem.caption}
                </p>
              </div>
            </motion.div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((activeIndex + 1) % GALLERY_ITEMS.length);
              }}
              className="absolute right-3 md:right-8 flex h-11 w-11 items-center justify-center rounded-full border border-[#E8D5B5]/35 text-[#FAF7F2] hover:bg-[#FAF7F2]/10 transition-colors cursor-pointer"
              aria-label="Foto berikutnya"
            >
              <ChevronRight className="h-6 w-6" strokeWidth={1.5} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

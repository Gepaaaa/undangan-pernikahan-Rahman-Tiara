import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GALLERY_ITEMS, GalleryItem } from '@/src/data/weddingData';
import { EditorialImage } from './EditorialImage';

type GalleryFilter = 'semua' | 'potret' | 'momen';

export function PhotoGallery() {
  const [filter, setFilter] = useState<GalleryFilter>('semua');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visibleItems: GalleryItem[] =
    filter === 'semua'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === filter);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % visibleItems.length
        );
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, visibleItems.length]);

  const activeItem = activeIndex !== null ? visibleItems[activeIndex] : null;

  const filterTabs: Array<{ id: GalleryFilter; label: string }> = [
    { id: 'semua', label: 'Semua' },
    { id: 'momen', label: 'Momen' },
    { id: 'potret', label: 'Potret' },
  ];

  return (
    <section id="galeri" className="py-20 md:py-28 px-6 md:px-10">
      <div className="mx-auto max-w-6xl">
        {/* Header + functional filter tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 hairline-b">
          <div>
            <p className="font-mono text-xs text-[#2342C9]">03 / GALERI FILM</p>
            <h2 className="mt-2 font-display text-4xl md:text-6xl font-semibold tracking-[-0.03em] text-[#141614]">
              Momen Favorit
            </h2>
          </div>

          <div
            className="inline-flex items-center gap-1 bg-[#ECEEE7] p-1 self-start md:self-auto"
            role="tablist"
            aria-label="Filter galeri foto"
          >
            {filterTabs.map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setFilter(tab.id);
                    setActiveIndex(null);
                  }}
                  className={`px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[38px] ${
                    isActive
                      ? 'bg-[#2342C9] text-[#F7F7F4]'
                      : 'text-[#565A52] hover:text-[#141614]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Contact-sheet / polaroid style editorial grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 items-start">
          {visibleItems.map((item, idx) => (
            <motion.figure
              key={item.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className={`bg-[#ECEEE7] p-3 transition-transform duration-300 ${
                idx === 0 && filter === 'semua'
                  ? 'md:col-span-2'
                  : idx % 2 === 0
                    ? 'hover:-rotate-[0.6deg]'
                    : 'hover:rotate-[0.6deg]'
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="group block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2342C9]"
                aria-label={`Perbesar foto ${item.title}`}
              >
                <EditorialImage
                  src={item.image}
                  alt={item.alt}
                  className={`w-full ${
                    idx === 0 && filter === 'semua'
                      ? 'aspect-[16/10]'
                      : item.category === 'potret'
                        ? 'aspect-[3/4]'
                        : 'aspect-[4/3]'
                  }`}
                  imgClassName="transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <figcaption className="pt-3 pb-1 px-1 flex flex-col">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-display text-lg font-semibold tracking-[-0.015em] text-[#141614] group-hover:text-[#2342C9] transition-colors">
                      {item.title}
                    </span>
                    <span className="font-mono text-[11px] text-[#2342C9] tabular-nums shrink-0">
                      {item.figureNumber}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#565A52]">
                    {item.caption}
                  </p>
                </figcaption>
              </button>
            </motion.figure>
          ))}
        </div>
      </div>

      {/* Fullscreen Darkroom Lightbox */}
      <AnimatePresence>
        {activeItem && activeIndex !== null && (
          <motion.div
            key="gallery-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0F0D]/95 p-4 md:p-10"
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              className="absolute top-5 right-5 flex h-11 w-11 items-center justify-center text-[#F7F7F4] hover:bg-[#F7F7F4]/10 transition-colors cursor-pointer"
              aria-label="Tutup galeri"
            >
              <X className="h-6 w-6" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex(
                  (activeIndex - 1 + visibleItems.length) % visibleItems.length
                );
              }}
              className="absolute left-3 md:left-8 flex h-12 w-12 items-center justify-center text-[#F7F7F4] hover:bg-[#F7F7F4]/10 transition-colors cursor-pointer"
              aria-label="Foto sebelumnya"
            >
              <ChevronLeft className="h-7 w-7" strokeWidth={1.4} />
            </button>

            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[88vh] max-w-4xl flex-col items-center"
            >
              <img
                src={activeItem.image}
                alt={activeItem.alt}
                referrerPolicy="no-referrer"
                className="max-h-[72vh] w-auto object-contain"
              />
              <div className="mt-4 text-center text-[#F7F7F4]">
                <p className="font-mono text-xs text-[#F4E9BE] tabular-nums">
                  {activeItem.figureNumber} · {activeIndex + 1} / {visibleItems.length}
                </p>
                <p className="mt-1 font-display text-2xl font-semibold">
                  {activeItem.title}
                </p>
                <p className="mt-1 text-sm text-[#F7F7F4]/75 max-w-lg">
                  {activeItem.caption}
                </p>
              </div>
            </motion.div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((activeIndex + 1) % visibleItems.length);
              }}
              className="absolute right-3 md:right-8 flex h-12 w-12 items-center justify-center text-[#F7F7F4] hover:bg-[#F7F7F4]/10 transition-colors cursor-pointer"
              aria-label="Foto berikutnya"
            >
              <ChevronRight className="h-7 w-7" strokeWidth={1.4} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

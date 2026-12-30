import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Copy, Gift } from 'lucide-react';
import { GIFT_ACCOUNTS, WEDDING_META } from '@/src/data/weddingData';
import { BotanicalDivider, CornerAccent, MonogramSeal } from './WeddingOrnament';

export function GiftAndInviteFooter() {
  const [giftOpen, setGiftOpen] = useState(false);
  const [copiedBankId, setCopiedBankId] = useState<string | null>(null);

  const handleCopyAccount = async (id: string, number: string) => {
    try {
      await navigator.clipboard.writeText(number.replace(/\s+/g, ''));
      setCopiedBankId(id);
      window.setTimeout(() => setCopiedBankId(null), 2200);
    } catch {
      setCopiedBankId(null);
    }
  };

  return (
    <>
      <section className="bg-[#F2ECE2] paper-grain py-20 md:py-24 px-6 md:px-10 hairline-t">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#D9C4A0] bg-[#FFFDF9] text-[#A9814C]">
            <Gift className="h-5 w-5" strokeWidth={1.6} />
          </div>
          <p className="mt-4 text-[11px] uppercase tracking-[0.34em] text-[#A9814C] font-medium">
            Amplop Digital
          </p>
          <h2 className="mt-2 font-display text-4xl md:text-5xl font-medium text-[#1E3A56]">
            Tanda Kasih
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#5C6268]">
            Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Apabila berkenan memberikan tanda kasih, dapat disalurkan melalui rekening berikut.
          </p>

          <button
            type="button"
            onClick={() => setGiftOpen((prev) => !prev)}
            className="mt-7 inline-flex items-center gap-2 rounded-full border border-[#CBB084] bg-[#1E3A56] px-7 py-3 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#152A40] cursor-pointer min-h-[46px]"
            aria-expanded={giftOpen}
          >
            <span>{giftOpen ? 'Sembunyikan Rekening' : 'Lihat Rekening'}</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-300 ${
                giftOpen ? 'rotate-180' : ''
              }`}
              strokeWidth={1.7}
            />
          </button>

          <AnimatePresence>
            {giftOpen && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.3 }}
                className="mt-9 mx-auto max-w-sm"
              >
                {GIFT_ACCOUNTS.map((acc) => (
                  <div
                    key={acc.id}
                    className="relative overflow-hidden rounded-3xl border border-[#D9C4A0] bg-[#FFFDF9] p-7 text-left shadow-[0_14px_38px_rgba(30,58,86,0.08)]"
                  >
                    <CornerAccent position="tl" variant="card" />
                    <CornerAccent position="tr" variant="card" />
                    <CornerAccent position="bl" variant="card" />
                    <CornerAccent position="br" variant="card" />

                    <div className="flex items-center justify-between">
                      <p className="text-xs uppercase tracking-[0.26em] font-semibold text-[#1E3A56]">
                        {acc.bankName}
                      </p>
                      <span className="h-6 w-9 rounded-md border border-[#CBB084]/70 bg-gradient-to-br from-[#F2ECE2] to-[#E8D5B5]/60" aria-hidden="true" />
                    </div>
                    <p className="mt-5 font-display text-3xl font-semibold tracking-[0.06em] text-[#1E242B] tabular-nums">
                      {acc.accountNumber}
                    </p>
                    <p className="mt-1 text-sm text-[#5C6268]">
                      a.n. {acc.accountHolder}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCopyAccount(acc.id, acc.accountNumber)}
                      className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#DFD6C7] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#1E3A56] transition-colors hover:border-[#A9814C] cursor-pointer min-h-[38px]"
                    >
                      {copiedBankId === acc.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#A9814C]" strokeWidth={2.2} />
                          <span>Nomor Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#A9814C]" strokeWidth={1.7} />
                          <span>Salin Nomor Rekening</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <footer className="relative bg-[#1E3A56] text-[#FAF7F2] pt-20 pb-32 sm:pb-28 px-6 text-center overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(232,213,181,0.12),transparent_60%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-xl">
          <MonogramSeal tone="dark" size="md" />
          <p className="mt-6 font-script text-3xl sm:text-4xl text-[#E8D5B5]">
            Terima Kasih
          </p>
          <p className="mt-2 font-display text-4xl md:text-5xl font-medium tracking-[0.02em]">
            {WEDDING_META.groomShort}
            <span className="font-script text-[0.95em] text-[#E8D5B5] mx-2.5">
              &amp;
            </span>
            {WEDDING_META.brideShort}
          </p>
          <p className="mt-3 font-display italic text-base text-[#FAF7F2]/80">
            {WEDDING_META.dateDisplay} · {WEDDING_META.city}
          </p>
          <p className="mx-auto mt-6 max-w-md text-sm text-[#FAF7F2]/75 leading-relaxed">
            {WEDDING_META.closingNote}
          </p>

          <BotanicalDivider tone="dark" className="my-8" />

          <p className="text-[11px] uppercase tracking-[0.22em] text-[#E8D5B5]/70">
            Kami yang berbahagia
          </p>
          <p className="mt-2 font-display text-lg text-[#FAF7F2]/90">
            Kel. Bapak Salim Sulaiman &amp; Kel. Bapak Agus Gunawan Kosasih
          </p>
        </div>
      </footer>
    </>
  );
}

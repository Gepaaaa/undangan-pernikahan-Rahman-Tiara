import { useState } from 'react';
import { Check, ChevronDown, Copy, Link2, Share2 } from 'lucide-react';
import { GIFT_ACCOUNTS, WEDDING_META } from '@/src/data/weddingData';
import { buildGuestInviteUrl } from '@/src/lib/guestName';

export function GiftAndInviteFooter() {
  const [giftOpen, setGiftOpen] = useState(false);
  const [copiedBankId, setCopiedBankId] = useState<string | null>(null);

  const [shareName, setShareName] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const generatedUrl = buildGuestInviteUrl(shareName || 'Hendra Irawan');

  const handleCopyAccount = async (id: string, number: string) => {
    try {
      await navigator.clipboard.writeText(number.replace(/\s+/g, ''));
      setCopiedBankId(id);
      window.setTimeout(() => setCopiedBankId(null), 2200);
    } catch {
      setCopiedBankId(null);
    }
  };

  const handleCopyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(generatedUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleShareWhatsApp = () => {
    const guestLabel = shareName.trim() || 'Hendra Irawan';
    const text = `Halo ${guestLabel}!\n\nDengan bahagia kami mengundang kamu buat hadir di pernikahan Rahman & Tiara.\n\nCek undangan lengkapnya di sini ya:\n${generatedUrl}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <section className="bg-[#ECEEE7] py-20 px-6 md:px-10 hairline-t">
        <div className="mx-auto max-w-5xl space-y-16">
          {/* Wedding Gift */}
          <div className="text-center">
            <p className="font-mono text-xs text-[#2342C9]">06 / TANDA KASIH</p>
            <h2 className="mt-2 font-display text-3xl md:text-4xl font-semibold tracking-[-0.025em] text-[#141614]">
              Cashless Gift
            </h2>

            <button
              type="button"
              onClick={() => setGiftOpen((prev) => !prev)}
              className="mt-6 inline-flex items-center gap-2 bg-[#141614] px-6 py-3 text-sm font-semibold text-[#F7F7F4] transition-colors hover:bg-[#2342C9] cursor-pointer min-h-[44px]"
              aria-expanded={giftOpen}
            >
              <span>{giftOpen ? 'Sembunyikan' : 'Lihat Rekening'}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  giftOpen ? 'rotate-180' : ''
                }`}
                strokeWidth={1.7}
              />
            </button>

            {giftOpen && (
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
                {GIFT_ACCOUNTS.map((acc) => (
                  <div
                    key={acc.id}
                    className="bg-[#F7F7F4] p-6 border border-[#D6D8CE]"
                  >
                    <p className="font-mono text-xs text-[#2342C9] font-medium">
                      {acc.bankName}
                    </p>
                    <p className="mt-3 font-mono text-2xl font-medium text-[#141614] tabular-nums">
                      {acc.accountNumber}
                    </p>
                    <p className="mt-1 text-sm text-[#565A52]">
                      a.n. {acc.accountHolder}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCopyAccount(acc.id, acc.accountNumber)}
                      className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#2342C9] hover:underline underline-offset-4 cursor-pointer min-h-[36px]"
                    >
                      {copiedBankId === acc.id ? (
                        <>
                          <Check className="h-3.5 w-3.5" strokeWidth={2} />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" strokeWidth={1.7} />
                          <span>Salin Nomor</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Guest Link Builder */}
          <div className="pt-14 hairline-t">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
              <div className="md:col-span-5">
                <p className="font-mono text-xs text-[#2342C9]">SHARE LINK</p>
                <h3 className="mt-2 font-display text-2xl md:text-3xl font-semibold tracking-[-0.025em] text-[#141614]">
                  Link Nama Tamu
                </h3>
              </div>

              <div className="md:col-span-7 space-y-4">
                <div>
                  <label htmlFor="guest-link-input" className="sr-only">
                    Nama Tamu Undangan
                  </label>
                  <input
                    id="guest-link-input"
                    type="text"
                    value={shareName}
                    onChange={(e) => setShareName(e.target.value)}
                    placeholder="Ketik nama tamu, misal: Hendra Irawan"
                    className="w-full border-b border-[#141614]/30 bg-transparent py-2.5 text-sm text-[#141614] placeholder:text-[#7A7E75] focus:border-[#2342C9] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 text-xs text-[#565A52] overflow-hidden">
                  <Link2 className="h-3.5 w-3.5 shrink-0 text-[#2342C9]" strokeWidth={1.7} />
                  <span className="truncate font-mono">{generatedUrl}</span>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCopyInviteLink}
                    className="inline-flex items-center gap-2 bg-[#2342C9] px-5 py-2.5 text-xs font-semibold text-[#F7F7F4] hover:bg-[#19319E] transition-colors cursor-pointer min-h-[40px]"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="h-3.5 w-3.5" strokeWidth={2} />
                        <span>Link Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.7} />
                        <span>Salin Link</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleShareWhatsApp}
                    className="inline-flex items-center gap-2 border border-[#141614]/20 bg-[#F7F7F4] px-5 py-2.5 text-xs font-semibold text-[#141614] hover:border-[#2342C9] hover:text-[#2342C9] transition-colors cursor-pointer min-h-[40px]"
                  >
                    <Share2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                    <span>Kirim via WhatsApp</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#141614] text-[#F7F7F4] py-20 px-6 text-center">
        <p className="font-mono text-xs text-[#F4E9BE]">SEE YOU SOON</p>
        <p className="mt-4 font-display text-4xl md:text-6xl font-semibold tracking-[-0.03em]">
          {WEDDING_META.coupleTitle}
        </p>
        <p className="mt-3 font-mono text-xs text-[#F7F7F4]/65 tabular-nums">
          {WEDDING_META.dateDisplay} · {WEDDING_META.city}
        </p>
        <p className="mx-auto mt-6 max-w-md text-sm text-[#F7F7F4]/70 leading-relaxed">
          Makasih udah jadi bagian dari perjalanan kami. Sampai ketemu di hari bahagia!
        </p>
        <div className="mx-auto mt-10 h-px w-16 bg-[#F7F7F4]/20" />
        <p className="mt-6 font-mono text-xs text-[#F7F7F4]/50">
          Kel. Bapak Salim Sulaiman &amp; Kel. Bapak Agus Gunawan Kosasih
        </p>
      </footer>
    </>
  );
}

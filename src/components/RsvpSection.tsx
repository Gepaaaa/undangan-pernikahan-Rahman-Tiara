import { FormEvent, useEffect, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Check, Send } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { sanitizeSlug } from '@/src/lib/guestName';

type AttendanceStatus = 'hadir' | 'ragu' | 'tidak_hadir';

interface RsvpSectionProps {
  initialGuestName: string;
  initialGuestSlug: string;
  isPersonalized: boolean;
}

const ATTENDANCE_LABEL: Record<AttendanceStatus, string> = {
  hadir: 'Pasti Hadir',
  ragu: 'Masih Ragu',
  tidak_hadir: 'Berhalangan',
};

export function RsvpSection({
  initialGuestName,
  initialGuestSlug,
  isPersonalized,
}: RsvpSectionProps) {
  const [guestName, setGuestName] = useState(
    isPersonalized ? initialGuestName : ''
  );
  const [attendance, setAttendance] = useState<AttendanceStatus>('hadir');
  const [guestCount, setGuestCount] = useState<number>(1);
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Sync guest name once the random invite code finishes resolving from Firestore
  useEffect(() => {
    if (isPersonalized && initialGuestName) {
      setGuestName((prev) => (prev.trim() ? prev : initialGuestName));
    }
  }, [isPersonalized, initialGuestName]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);

    const trimmedName = guestName.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      setSubmitError('Isi nama lengkapmu dulu ya (2–100 karakter).');
      return;
    }

    if (trimmedMessage.length > 600) {
      setSubmitError('Ucapan maksimal 600 karakter.');
      return;
    }

    const effectiveSession = attendance === 'tidak_hadir' ? 'none' : 'keduanya';
    const effectiveCount =
      attendance === 'tidak_hadir' ? 0 : Math.min(5, Math.max(1, Math.round(guestCount)));
    const safeSlug = sanitizeSlug(initialGuestSlug || trimmedName);

    setSubmitting(true);
    const path = 'rsvps';
    try {
      await addDoc(collection(db, path), {
        guestName: trimmedName,
        guestSlug: safeSlug,
        attendance,
        session: effectiveSession,
        guestCount: effectiveCount,
        message: trimmedMessage,
        createdAt: serverTimestamp(),
      });

      setMessage('');
      setSubmitSuccess(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.toLowerCase().includes('quota')) {
        setSubmitError('Batas harian penyimpanan tercapai. Coba lagi besok ya.');
      } else {
        setSubmitError('Gagal mengirim konfirmasi. Cek koneksi internetmu dulu.');
      }
      try {
        handleFirestoreError(err, OperationType.CREATE, path);
      } catch {
        // Logged with Firestore context
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="rsvp" className="py-20 md:py-28 px-6 md:px-10">
      <div className="mx-auto max-w-2xl">
        <div className="text-center mb-10">
          <p className="font-mono text-xs text-[#2342C9]">05 / RSVP</p>
          <h2 className="mt-2 font-display text-4xl md:text-5xl font-semibold tracking-[-0.03em] text-[#141614]">
            Konfirmasi Kehadiran
          </h2>
          <p className="mt-3 text-sm md:text-base leading-relaxed text-[#565A52]">
            Biar kami bisa siapin tempat terbaik buat kamu. Sekalian titip doa terbaiknya ya.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 bg-[#ECEEE7] p-6 md:p-10"
          noValidate
        >
          <div>
            <label
              htmlFor="rsvp-name"
              className="block font-mono text-xs text-[#141614] mb-2"
            >
              Nama Kamu
            </label>
            <input
              id="rsvp-name"
              type="text"
              required
              maxLength={100}
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Contoh: Hendra Irawan"
              className="w-full border-b border-[#141614]/30 bg-transparent py-2.5 text-sm text-[#141614] placeholder:text-[#7A7E75] focus:border-[#2342C9] focus:outline-none"
            />
          </div>

          <div>
            <span className="block font-mono text-xs text-[#141614] mb-3">
              Bisa Datang Nggak?
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['hadir', 'ragu', 'tidak_hadir'] as AttendanceStatus[]).map(
                (status) => {
                  const selected = attendance === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setAttendance(status)}
                      className={`px-2 py-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[42px] border ${
                        selected
                          ? 'bg-[#141614] text-[#F7F7F4] border-[#141614]'
                          : 'bg-[#F7F7F4] text-[#141614] border-[#D6D8CE] hover:border-[#2342C9]'
                      }`}
                    >
                      {ATTENDANCE_LABEL[status]}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          {attendance !== 'tidak_hadir' && (
            <div>
              <label
                htmlFor="rsvp-count"
                className="block font-mono text-xs text-[#141614] mb-2"
              >
                Datang Berapa Orang?
              </label>
              <select
                id="rsvp-count"
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                className="w-full border-b border-[#141614]/30 bg-transparent py-2.5 text-sm text-[#141614] tabular-nums focus:border-[#2342C9] focus:outline-none"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} Orang
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label
              htmlFor="rsvp-message"
              className="block font-mono text-xs text-[#141614] mb-2"
            >
              Ucapan &amp; Doa Restu
            </label>
            <textarea
              id="rsvp-message"
              rows={4}
              maxLength={600}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tulis ucapan & doa buat Rahman & Tiara..."
              className="w-full resize-none border border-[#D6D8CE] bg-[#F7F7F4] p-3 text-sm text-[#141614] placeholder:text-[#7A7E75] focus:border-[#2342C9] focus:outline-none"
            />
            <p className="mt-1 text-right font-mono text-[11px] text-[#565A52] tabular-nums">
              {message.length}/600
            </p>
          </div>

          {submitError && (
            <p className="text-sm text-[#B42318]" role="alert">
              {submitError}
            </p>
          )}

          {submitSuccess && (
            <p
              className="flex items-center gap-2 text-sm font-medium text-[#2342C9]"
              role="status"
            >
              <Check className="h-4 w-4 shrink-0" strokeWidth={2.2} />
              <span>Terkirim! Makasih banyak konfirmasi &amp; doanya.</span>
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#2342C9] px-6 py-3.5 text-sm font-semibold text-[#F7F7F4] transition-colors hover:bg-[#19319E] disabled:opacity-60 cursor-pointer min-h-[46px]"
          >
            <Send className="h-4 w-4" strokeWidth={1.7} />
            <span>{submitting ? 'Mengirim...' : 'Kirim Konfirmasi'}</span>
          </button>
        </form>
      </div>
    </section>
  );
}

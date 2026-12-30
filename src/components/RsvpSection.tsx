import { FormEvent, useEffect, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Check, Send } from 'lucide-react';
import { motion } from 'framer-motion';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { sanitizeSlug } from '@/src/lib/guestName';
import { BotanicalDivider, CornerAccent } from './WeddingOrnament';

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
      setSubmitError('Mohon isi nama lengkap Anda (2–100 karakter).');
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
        setSubmitError('Gagal mengirim konfirmasi. Cek koneksi internet Anda terlebih dahulu.');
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
    <section
      id="rsvp"
      className="bg-[#FAF7F2] py-20 md:py-28 px-6 md:px-10"
    >
      <div className="mx-auto max-w-xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="text-center mb-10"
        >
          <p className="text-[11px] uppercase tracking-[0.34em] text-[#A9814C] font-medium">
            Buku Tamu &amp; RSVP
          </p>
          <h2 className="mt-2 font-display text-4xl md:text-5xl font-medium text-[#1E3A56]">
            Konfirmasi Kehadiran
          </h2>
          <p className="mt-3 text-sm md:text-base leading-relaxed text-[#5C6268] max-w-md mx-auto">
            Mohon konfirmasi kehadiran Anda serta sampaikan ucapan dan doa restu untuk kedua mempelai.
          </p>
          <BotanicalDivider className="mt-5" />
        </motion.div>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          onSubmit={handleSubmit}
          className="relative rounded-3xl border border-[#DFD6C7] bg-[#FFFDF9] p-7 sm:p-10 shadow-[0_16px_45px_rgba(30,58,86,0.06)] paper-grain"
          noValidate
        >
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <CornerAccent position="tl" variant="card" />
            <CornerAccent position="tr" variant="card" />
            <CornerAccent position="bl" variant="card" />
            <CornerAccent position="br" variant="card" />
          </div>

          <div className="relative space-y-6">

          <div>
            <label
              htmlFor="rsvp-name"
              className="block text-xs uppercase tracking-[0.18em] text-[#1E3A56] font-medium mb-2"
            >
              Nama Lengkap
            </label>
            <input
              id="rsvp-name"
              type="text"
              required
              maxLength={100}
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Contoh: Hendra Irawan"
              className="w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2]/80 px-4 py-3 text-sm text-[#1E242B] placeholder:text-[#8E8A82] focus:border-[#A9814C] focus:outline-none focus:ring-2 focus:ring-[#D9C4A0]/40 transition"
            />
          </div>

          <div>
            <span className="block text-xs uppercase tracking-[0.18em] text-[#1E3A56] font-medium mb-2.5">
              Kehadiran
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
                      className={`rounded-full px-1.5 sm:px-3 py-2.5 text-[11px] sm:text-xs font-medium transition-all cursor-pointer whitespace-nowrap min-h-[42px] border ${
                        selected
                          ? 'bg-[#1E3A56] text-[#FAF7F2] border-[#1E3A56] shadow-sm'
                          : 'bg-[#FAF7F2] text-[#5C6268] border-[#DFD6C7] hover:border-[#A9814C] hover:text-[#1E3A56]'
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
                className="block text-xs uppercase tracking-[0.18em] text-[#1E3A56] font-medium mb-2"
              >
                Jumlah Tamu
              </label>
              <select
                id="rsvp-count"
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                className="w-full rounded-xl border border-[#DFD6C7] bg-[#FAF7F2]/80 px-4 py-3 text-sm text-[#1E242B] tabular-nums focus:border-[#A9814C] focus:outline-none focus:ring-2 focus:ring-[#D9C4A0]/40 transition"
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
              className="block text-xs uppercase tracking-[0.18em] text-[#1E3A56] font-medium mb-2"
            >
              Ucapan &amp; Doa Restu
            </label>
            <textarea
              id="rsvp-message"
              rows={4}
              maxLength={600}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tuliskan ucapan & doa restu untuk Rahman & Tiara..."
              className="w-full resize-none rounded-xl border border-[#DFD6C7] bg-[#FAF7F2]/80 px-4 py-3 text-sm text-[#1E242B] placeholder:text-[#8E8A82] focus:border-[#A9814C] focus:outline-none focus:ring-2 focus:ring-[#D9C4A0]/40 transition"
            />
            <p className="mt-1 text-right text-[11px] text-[#5C6268]/75 tabular-nums">
              {message.length}/600
            </p>
          </div>

          {submitError && (
            <p className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-[#B42318]" role="alert">
              {submitError}
            </p>
          )}

          {submitSuccess && (
            <p
              className="flex items-center justify-center gap-2 rounded-xl bg-[#F2ECE2] border border-[#D9C4A0] px-4 py-3 text-sm font-medium text-[#1E3A56]"
              role="status"
            >
              <Check className="h-4 w-4 text-[#A9814C] shrink-0" strokeWidth={2.2} />
              <span>Terima kasih atas konfirmasi &amp; doa restu Anda.</span>
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1E3A56] px-6 py-3.5 text-sm font-medium tracking-[0.04em] text-[#FAF7F2] transition-colors hover:bg-[#152A40] disabled:opacity-60 cursor-pointer min-h-[48px]"
          >
            <Send className="h-4 w-4" strokeWidth={1.7} />
            <span>{submitting ? 'Mengirim...' : 'Kirim Konfirmasi'}</span>
          </button>
          </div>
        </motion.form>
      </div>
    </section>
  );
}

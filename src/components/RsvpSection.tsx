import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  getDocs,
  limit,
  query,
  serverTimestamp,
  Timestamp,
  where,
} from 'firebase/firestore';
import { Check, Send } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { sanitizeSlug } from '@/src/lib/guestName';

type AttendanceStatus = 'hadir' | 'ragu' | 'tidak_hadir';
type EventSession = 'akad' | 'resepsi' | 'keduanya' | 'none';

interface RsvpRecord {
  id: string;
  guestName: string;
  guestSlug: string;
  attendance: AttendanceStatus;
  session: EventSession;
  guestCount: number;
  message: string;
  createdAt: Timestamp | null;
}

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

const SESSION_LABEL: Record<EventSession, string> = {
  akad: 'Akad Nikah',
  resepsi: 'Resepsi',
  keduanya: 'Akad & Resepsi',
  none: '-',
};

function formatTimestamp(ts: Timestamp | null): string {
  if (!ts) return 'Baru saja';
  try {
    return ts.toDate().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Baru saja';
  }
}

export function RsvpSection({
  initialGuestName,
  initialGuestSlug,
  isPersonalized,
}: RsvpSectionProps) {
  const [guestName, setGuestName] = useState(
    isPersonalized ? initialGuestName : ''
  );
  const [attendance, setAttendance] = useState<AttendanceStatus>('hadir');
  const [session, setSession] = useState<EventSession>('keduanya');
  const [guestCount, setGuestCount] = useState<number>(1);
  const [message, setMessage] = useState('');

  const [entries, setEntries] = useState<RsvpRecord[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const fetchRsvps = async () => {
    setLoadingList(true);
    setListError(null);
    const path = 'rsvps';
    try {
      const q = query(
        collection(db, path),
        where('attendance', 'in', ['hadir', 'ragu', 'tidak_hadir']),
        limit(50)
      );
      const snapshot = await getDocs(q);
      const docs: RsvpRecord[] = snapshot.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            guestName: typeof data.guestName === 'string' ? data.guestName : 'Tamu',
            guestSlug: typeof data.guestSlug === 'string' ? data.guestSlug : '',
            attendance:
              data.attendance === 'hadir' ||
              data.attendance === 'ragu' ||
              data.attendance === 'tidak_hadir'
                ? data.attendance
                : 'hadir',
            session:
              data.session === 'akad' ||
              data.session === 'resepsi' ||
              data.session === 'keduanya' ||
              data.session === 'none'
                ? data.session
                : 'none',
            guestCount: typeof data.guestCount === 'number' ? data.guestCount : 0,
            message: typeof data.message === 'string' ? data.message : '',
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
          };
        })
        .sort((a, b) => {
          const timeA = a.createdAt ? a.createdAt.toMillis() : 0;
          const timeB = b.createdAt ? b.createdAt.toMillis() : 0;
          return timeB - timeA;
        });
      setEntries(docs);
    } catch (err) {
      setListError('Belum bisa memuat daftar ucapan saat ini.');
      handleFirestoreError(err, OperationType.LIST, path);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    void fetchRsvps().catch(() => {
      // Handled gracefully in state above
    });
  }, []);

  const stats = useMemo(() => {
    let hadir = 0;
    let totalGuests = 0;
    let ragu = 0;
    let tidakHadir = 0;

    for (const item of entries) {
      if (item.attendance === 'hadir') {
        hadir += 1;
        totalGuests += item.guestCount;
      } else if (item.attendance === 'ragu') {
        ragu += 1;
      } else {
        tidakHadir += 1;
      }
    }
    return { hadir, totalGuests, ragu, tidakHadir };
  }, [entries]);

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

    const effectiveSession: EventSession =
      attendance === 'tidak_hadir' ? 'none' : session === 'none' ? 'keduanya' : session;
    const effectiveCount =
      attendance === 'tidak_hadir' ? 0 : Math.min(5, Math.max(1, Math.round(guestCount)));
    const safeSlug = sanitizeSlug(initialGuestSlug || trimmedName);

    setSubmitting(true);
    const path = 'rsvps';
    try {
      const payload = {
        guestName: trimmedName,
        guestSlug: safeSlug,
        attendance,
        session: effectiveSession,
        guestCount: effectiveCount,
        message: trimmedMessage,
        createdAt: serverTimestamp(),
      };
      const ref = await addDoc(collection(db, path), payload);

      const optimistic: RsvpRecord = {
        id: ref.id,
        guestName: trimmedName,
        guestSlug: safeSlug,
        attendance,
        session: effectiveSession,
        guestCount: effectiveCount,
        message: trimmedMessage,
        createdAt: Timestamp.now(),
      };
      setEntries((prev) => [optimistic, ...prev]);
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
        // Error logged with full Firestore context
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="rsvp" className="py-20 md:py-28 px-6 md:px-10">
      <div className="mx-auto max-w-6xl">
        {/* Heading + Summary Numbers */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 pb-12 hairline-b">
          <div className="max-w-lg">
            <p className="font-mono text-xs text-[#2342C9]">05 / RSVP &amp; UCAPAN</p>
            <h2 className="mt-2 font-display text-4xl md:text-6xl font-semibold tracking-[-0.03em] text-[#141614]">
              Yuk Konfirmasi
            </h2>
            <p className="mt-4 text-sm md:text-base leading-relaxed text-[#565A52]">
              Biar kami bisa siapin kursi terbaik buat kamu. Sekalian drop ucapan dan doa terbaikmu ya!
            </p>
          </div>

          <div className="grid grid-cols-3 gap-6 md:gap-10">
            <div>
              <p className="font-mono text-3xl md:text-4xl font-medium text-[#2342C9] tabular-nums leading-none">
                {stats.totalGuests}
              </p>
              <p className="mt-2 font-mono text-xs text-[#565A52]">Hadir</p>
            </div>
            <div>
              <p className="font-mono text-3xl md:text-4xl font-medium text-[#141614] tabular-nums leading-none">
                {stats.ragu}
              </p>
              <p className="mt-2 font-mono text-xs text-[#565A52]">Ragu</p>
            </div>
            <div>
              <p className="font-mono text-3xl md:text-4xl font-medium text-[#565A52] tabular-nums leading-none">
                {stats.tidakHadir}
              </p>
              <p className="mt-2 font-mono text-xs text-[#565A52]">Absen</p>
            </div>
          </div>
        </div>

        {/* Form & Wishes */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 space-y-6 bg-[#ECEEE7] p-6 md:p-8"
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="rsvp-session"
                    className="block font-mono text-xs text-[#141614] mb-2"
                  >
                    Sesi
                  </label>
                  <select
                    id="rsvp-session"
                    value={session === 'none' ? 'keduanya' : session}
                    onChange={(e) => setSession(e.target.value as EventSession)}
                    className="w-full border-b border-[#141614]/30 bg-transparent py-2.5 text-sm text-[#141614] focus:border-[#2342C9] focus:outline-none"
                  >
                    <option value="keduanya">Akad &amp; Resepsi</option>
                    <option value="akad">Akad aja</option>
                    <option value="resepsi">Resepsi aja</option>
                  </select>
                </div>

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
                <span>Masuk! Makasih banyak konfirmasi &amp; doanya.</span>
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#2342C9] px-6 py-3.5 text-sm font-semibold text-[#F7F7F4] transition-colors hover:bg-[#19319E] disabled:opacity-60 cursor-pointer min-h-[46px]"
            >
              <Send className="h-4 w-4" strokeWidth={1.7} />
              <span>{submitting ? 'Mengirim...' : 'Kirim Konfirmasi & Ucapan'}</span>
            </button>
          </form>

          {/* Wishes Wall */}
          <div className="lg:col-span-7">
            <div className="flex items-baseline justify-between pb-4 hairline-b">
              <h3 className="font-display text-2xl font-semibold text-[#141614]">
                Wall of Wishes
              </h3>
              <span className="font-mono text-xs text-[#565A52] tabular-nums">
                {entries.length} ucapan
              </span>
            </div>

            {loadingList ? (
              <div className="py-14 text-center text-sm text-[#565A52]">
                Memuat ucapan...
              </div>
            ) : listError ? (
              <div className="py-14 text-center text-sm text-[#565A52]">
                {listError}
              </div>
            ) : entries.length === 0 ? (
              <div className="py-14 text-center">
                <p className="font-display text-2xl font-medium text-[#141614]">
                  Belum ada ucapan masuk.
                </p>
                <p className="mt-2 text-sm text-[#565A52]">
                  Jadi yang pertama kasih doa terbaik buat Rahman &amp; Tiara yuk!
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#D6D8CE] max-h-[540px] overflow-y-auto pr-2">
                {entries.map((item) => (
                  <li key={item.id} className="py-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-display text-xl font-semibold text-[#141614]">
                        {item.guestName}
                      </p>
                      <p className="font-mono text-[11px] text-[#565A52] tabular-nums">
                        {formatTimestamp(item.createdAt)}
                      </p>
                    </div>
                    <p className="mt-1 font-mono text-xs text-[#2342C9]">
                      {ATTENDANCE_LABEL[item.attendance]}
                      {item.attendance !== 'tidak_hadir' && (
                        <>
                          <span className="mx-2 text-[#9AA096]" aria-hidden="true">/</span>
                          <span>{SESSION_LABEL[item.session]}</span>
                          <span className="mx-2 text-[#9AA096]" aria-hidden="true">/</span>
                          <span className="tabular-nums">{item.guestCount} org</span>
                        </>
                      )}
                    </p>
                    {item.message && (
                      <p className="mt-3 text-sm leading-relaxed text-[#262926]">
                        {item.message}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

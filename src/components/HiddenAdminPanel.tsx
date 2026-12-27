import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
  Edit3,
  Link2,
  LogOut,
  Plus,
  Search,
  Share2,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { buildInviteUrl, generateRandomInviteCode } from '@/src/lib/guestName';

const ADMIN_EMAIL = 'ragepriandika@gmail.com';

type AdminTab = 'links' | 'rsvps';
type AttendanceStatus = 'hadir' | 'ragu' | 'tidak_hadir';
type EventSession = 'akad' | 'resepsi' | 'keduanya' | 'none';
type RsvpFilter = 'semua' | AttendanceStatus;

interface InviteRecord {
  code: string;
  guestName: string;
  createdAt: Timestamp | null;
}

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

interface HiddenAdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const ATTENDANCE_LABEL: Record<AttendanceStatus, string> = {
  hadir: 'Pasti Hadir',
  ragu: 'Masih Ragu',
  tidak_hadir: 'Berhalangan',
};

function formatDate(ts: Timestamp | null): string {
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

export function HiddenAdminPanel({ isOpen, onClose }: HiddenAdminPanelProps) {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('links');

  // Links state
  const [invites, setInvites] = useState<InviteRecord[]>([]);
  const [loadingInvites, setLoadingInvites] = useState(false);
  const [inviteSearch, setInviteSearch] = useState('');
  const [newGuestName, setNewGuestName] = useState('');
  const [creatingInvite, setCreatingInvite] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [lastCreated, setLastCreated] = useState<InviteRecord | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [editingInviteCode, setEditingInviteCode] = useState<string | null>(null);
  const [editingInviteName, setEditingInviteName] = useState('');
  const [confirmDeleteInvite, setConfirmDeleteInvite] = useState<string | null>(null);

  // RSVPs state
  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [loadingRsvps, setLoadingRsvps] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [rsvpFilter, setRsvpFilter] = useState<RsvpFilter>('semua');
  const [rsvpSearch, setRsvpSearch] = useState('');
  const [editingRsvp, setEditingRsvp] = useState<RsvpRecord | null>(null);
  const [savingRsvp, setSavingRsvp] = useState(false);
  const [confirmDeleteRsvp, setConfirmDeleteRsvp] = useState<string | null>(null);

  const isAuthorized = Boolean(
    user && user.email === ADMIN_EMAIL && user.emailVerified
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (current) => {
      setUser(current);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const loadInvites = async () => {
    setLoadingInvites(true);
    setInviteError(null);
    const path = 'invites';
    try {
      const snap = await getDocs(query(collection(db, path), limit(250)));
      const docs: InviteRecord[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            code: typeof data.code === 'string' ? data.code : d.id,
            guestName: typeof data.guestName === 'string' ? data.guestName : '',
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
          };
        })
        .sort((a, b) => {
          const tA = a.createdAt ? a.createdAt.toMillis() : 0;
          const tB = b.createdAt ? b.createdAt.toMillis() : 0;
          return tB - tA;
        });
      setInvites(docs);
    } catch (err) {
      setInviteError('Gagal memuat daftar link tamu.');
      try {
        handleFirestoreError(err, OperationType.LIST, path);
      } catch {
        // Logged
      }
    } finally {
      setLoadingInvites(false);
    }
  };

  const loadRsvps = async () => {
    setLoadingRsvps(true);
    setRsvpError(null);
    const path = 'rsvps';
    try {
      const snap = await getDocs(query(collection(db, path), limit(300)));
      const docs: RsvpRecord[] = snap.docs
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
                : 'keduanya',
            guestCount: typeof data.guestCount === 'number' ? data.guestCount : 0,
            message: typeof data.message === 'string' ? data.message : '',
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
          };
        })
        .sort((a, b) => {
          const tA = a.createdAt ? a.createdAt.toMillis() : 0;
          const tB = b.createdAt ? b.createdAt.toMillis() : 0;
          return tB - tA;
        });
      setRsvps(docs);
    } catch (err) {
      setRsvpError('Gagal memuat daftar kehadiran.');
      try {
        handleFirestoreError(err, OperationType.LIST, path);
      } catch {
        // Logged
      }
    } finally {
      setLoadingRsvps(false);
    }
  };

  useEffect(() => {
    if (isOpen && isAuthorized) {
      void loadInvites();
      void loadRsvps();
    }
  }, [isOpen, isAuthorized]);

  const handleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('unauthorized-domain')) {
        setAuthError(
          'Domain belum diizinkan di Firebase Console (Authentication → Authorized domains).'
        );
      } else if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Gagal masuk. Coba ulangi lagi.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setInvites([]);
    setRsvps([]);
    setLastCreated(null);
  };

  const handleCreateInvite = async (e: FormEvent) => {
    e.preventDefault();
    setInviteError(null);
    const trimmed = newGuestName.trim();
    if (trimmed.length < 2 || trimmed.length > 100) {
      setInviteError('Nama tamu minimal 2 karakter (maks 100).');
      return;
    }

    setCreatingInvite(true);
    try {
      let code = generateRandomInviteCode(8);
      for (let attempt = 0; attempt < 4; attempt += 1) {
        const existingSnap = await getDoc(doc(db, 'invites', code));
        if (!existingSnap.exists()) break;
        code = generateRandomInviteCode(8);
      }

      await setDoc(doc(db, 'invites', code), {
        code,
        guestName: trimmed,
        createdAt: serverTimestamp(),
      });

      const created: InviteRecord = {
        code,
        guestName: trimmed,
        createdAt: Timestamp.now(),
      };
      setInvites((prev) => [created, ...prev]);
      setLastCreated(created);
      setNewGuestName('');
    } catch (err) {
      setInviteError('Gagal membuat link tamu. Pastikan koneksi lancar.');
      try {
        handleFirestoreError(err, OperationType.CREATE, 'invites');
      } catch {
        // Logged
      }
    } finally {
      setCreatingInvite(false);
    }
  };

  const handleSaveInviteEdit = async (code: string) => {
    const trimmed = editingInviteName.trim();
    if (trimmed.length < 2 || trimmed.length > 100) {
      setInviteError('Nama tamu harus 2–100 karakter.');
      return;
    }
    try {
      await updateDoc(doc(db, 'invites', code), { guestName: trimmed });
      setInvites((prev) =>
        prev.map((inv) => (inv.code === code ? { ...inv, guestName: trimmed } : inv))
      );
      setEditingInviteCode(null);
      setEditingInviteName('');
    } catch (err) {
      setInviteError('Gagal menyimpan perubahan nama tamu.');
      try {
        handleFirestoreError(err, OperationType.UPDATE, `invites/${code}`);
      } catch {
        // Logged
      }
    }
  };

  const handleDeleteInvite = async (code: string) => {
    try {
      await deleteDoc(doc(db, 'invites', code));
      setInvites((prev) => prev.filter((inv) => inv.code !== code));
      if (lastCreated?.code === code) setLastCreated(null);
      setConfirmDeleteInvite(null);
    } catch (err) {
      setInviteError('Gagal menghapus link tamu.');
      try {
        handleFirestoreError(err, OperationType.DELETE, `invites/${code}`);
      } catch {
        // Logged
      }
    }
  };

  const handleCopyLink = async (code: string) => {
    try {
      await navigator.clipboard.writeText(buildInviteUrl(code));
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      setCopiedCode(null);
    }
  };

  const handleShareWa = (record: InviteRecord) => {
    const url = buildInviteUrl(record.code);
    const text = `Halo ${record.guestName}!\n\nDengan penuh kebahagiaan kami mengundang kamu untuk hadir di pernikahan Rahman & Tiara.\n\nBuka undangannya di sini ya:\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleSaveRsvpEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingRsvp) return;
    const trimmedName = editingRsvp.guestName.trim();
    const trimmedMsg = editingRsvp.message.trim();
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      setRsvpError('Nama tamu harus 2–100 karakter.');
      return;
    }
    const nextSession: EventSession =
      editingRsvp.attendance === 'tidak_hadir'
        ? 'none'
        : editingRsvp.session === 'none'
          ? 'keduanya'
          : editingRsvp.session;
    const nextCount =
      editingRsvp.attendance === 'tidak_hadir'
        ? 0
        : Math.min(5, Math.max(1, Math.round(editingRsvp.guestCount)));

    setSavingRsvp(true);
    setRsvpError(null);
    try {
      await updateDoc(doc(db, 'rsvps', editingRsvp.id), {
        guestName: trimmedName,
        attendance: editingRsvp.attendance,
        session: nextSession,
        guestCount: nextCount,
        message: trimmedMsg.slice(0, 600),
      });
      setRsvps((prev) =>
        prev.map((item) =>
          item.id === editingRsvp.id
            ? {
                ...item,
                guestName: trimmedName,
                attendance: editingRsvp.attendance,
                session: nextSession,
                guestCount: nextCount,
                message: trimmedMsg.slice(0, 600),
              }
            : item
        )
      );
      setEditingRsvp(null);
    } catch (err) {
      setRsvpError('Gagal menyimpan perubahan tamu.');
      try {
        handleFirestoreError(err, OperationType.UPDATE, `rsvps/${editingRsvp.id}`);
      } catch {
        // Logged
      }
    } finally {
      setSavingRsvp(false);
    }
  };

  const handleDeleteRsvp = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'rsvps', id));
      setRsvps((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteRsvp(null);
    } catch (err) {
      setRsvpError('Gagal menghapus data kehadiran.');
      try {
        handleFirestoreError(err, OperationType.DELETE, `rsvps/${id}`);
      } catch {
        // Logged
      }
    }
  };

  const stats = useMemo(() => {
    let totalGuests = 0;
    let hadir = 0;
    let ragu = 0;
    let tidakHadir = 0;
    for (const r of rsvps) {
      if (r.attendance === 'hadir') {
        hadir += 1;
        totalGuests += r.guestCount;
      } else if (r.attendance === 'ragu') {
        ragu += 1;
      } else {
        tidakHadir += 1;
      }
    }
    return { totalGuests, hadir, ragu, tidakHadir };
  }, [rsvps]);

  const filteredInvites = useMemo(() => {
    const q = inviteSearch.trim().toLowerCase();
    if (!q) return invites;
    return invites.filter(
      (i) =>
        i.guestName.toLowerCase().includes(q) ||
        i.code.toLowerCase().includes(q)
    );
  }, [invites, inviteSearch]);

  const filteredRsvps = useMemo(() => {
    const q = rsvpSearch.trim().toLowerCase();
    return rsvps.filter((r) => {
      if (rsvpFilter !== 'semua' && r.attendance !== rsvpFilter) return false;
      if (!q) return true;
      return (
        r.guestName.toLowerCase().includes(q) ||
        r.message.toLowerCase().includes(q)
      );
    });
  }, [rsvps, rsvpFilter, rsvpSearch]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="hidden-admin-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0F0D]/80 p-3 md:p-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Panel Pengelola Undangan"
          onClick={onClose}
        >
          <motion.div
            key="hidden-admin-modal"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-3xl flex-col bg-[#F7F7F4] text-[#141614] border border-[#D6D8CE] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#D6D8CE] bg-[#141614] px-5 py-4 text-[#F7F7F4]">
              <div>
                <p className="font-mono text-[11px] text-[#F4E9BE]">PRIVATE</p>
                <h2 className="font-display text-lg font-semibold leading-tight">
                  Pengelola Undangan
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {user && (
                  <button
                    type="button"
                    onClick={() => {
                      void handleSignOut();
                    }}
                    className="inline-flex items-center gap-1.5 border border-[#F7F7F4]/25 px-3 py-1.5 text-xs font-medium text-[#F7F7F4]/90 hover:bg-[#F7F7F4]/10 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" strokeWidth={1.7} />
                    <span className="hidden sm:inline">Keluar</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup panel"
                  className="flex h-9 w-9 items-center justify-center text-[#F7F7F4] hover:bg-[#F7F7F4]/10 cursor-pointer"
                >
                  <X className="h-5 w-5" strokeWidth={1.8} />
                </button>
              </div>
            </div>

            {/* Auth Gate */}
            {!authReady ? (
              <div className="p-10 text-center text-sm text-[#565A52]">
                Memeriksa akses...
              </div>
            ) : !user ? (
              <div className="p-8 md:p-12 text-center space-y-5">
                <p className="font-display text-2xl font-semibold text-[#141614]">
                  Akses Pemilik
                </p>
                <p className="mx-auto max-w-sm text-sm text-[#565A52] leading-relaxed">
                  Masuk pakai akun Google pemilik undangan untuk bikin link kode acak dan lihat atau edit daftar tamu hadir.
                </p>
                {authError && (
                  <p className="text-xs text-[#B42318]" role="alert">
                    {authError}
                  </p>
                )}
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => {
                    void handleSignIn();
                  }}
                  className="inline-flex items-center justify-center bg-[#2342C9] px-6 py-3 text-sm font-semibold text-[#F7F7F4] hover:bg-[#19319E] disabled:opacity-60 cursor-pointer min-h-[44px]"
                >
                  {signingIn ? 'Membuka Google...' : 'Masuk dengan Google'}
                </button>
              </div>
            ) : !isAuthorized ? (
              <div className="p-8 md:p-12 text-center space-y-4">
                <p className="font-display text-xl font-semibold text-[#141614]">
                  Akun tidak punya akses
                </p>
                <p className="text-sm text-[#565A52]">
                  Kamu masuk sebagai <span className="font-mono text-xs">{user.email}</span>. Silakan masuk dengan akun pemilik undangan.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    void handleSignOut();
                  }}
                  className="inline-flex items-center justify-center border border-[#141614] px-5 py-2.5 text-xs font-semibold text-[#141614] hover:bg-[#ECEEE7] cursor-pointer"
                >
                  Ganti Akun
                </button>
              </div>
            ) : (
              <>
                {/* Navigation Tabs */}
                <div className="grid grid-cols-2 border-b border-[#D6D8CE] bg-[#ECEEE7]">
                  <button
                    type="button"
                    onClick={() => setTab('links')}
                    className={`flex items-center justify-center gap-2 py-3.5 text-xs font-semibold cursor-pointer transition-colors ${
                      tab === 'links'
                        ? 'bg-[#F7F7F4] text-[#2342C9] border-b-2 border-[#2342C9]'
                        : 'text-[#565A52] hover:text-[#141614]'
                    }`}
                  >
                    <Link2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                    <span>Link Tamu ({invites.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('rsvps')}
                    className={`flex items-center justify-center gap-2 py-3.5 text-xs font-semibold cursor-pointer transition-colors ${
                      tab === 'rsvps'
                        ? 'bg-[#F7F7F4] text-[#2342C9] border-b-2 border-[#2342C9]'
                        : 'text-[#565A52] hover:text-[#141614]'
                    }`}
                  >
                    <Users className="h-3.5 w-3.5" strokeWidth={1.8} />
                    <span>Daftar Hadir ({stats.totalGuests} org)</span>
                  </button>
                </div>

                {/* Scrollable Body */}
                <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-6">
                  {tab === 'links' ? (
                    <>
                      {/* Universal Link (no Kepada / no guest name) */}
                      <div className="border border-[#D6D8CE] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] text-[#2342C9]">
                            LINK UNIVERSAL (TANPA NAMA TAMU)
                          </p>
                          <p className="mt-1 font-mono text-xs text-[#565A52] truncate">
                            {buildInviteUrl('')}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              void handleCopyLink('');
                            }}
                            className="inline-flex items-center gap-1.5 bg-[#141614] px-3.5 py-2 text-xs font-semibold text-[#F7F7F4] hover:bg-[#2342C9] cursor-pointer"
                          >
                            {copiedCode === '' ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>Tersalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Salin</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const url = buildInviteUrl('');
                              const text = `Dengan penuh kebahagiaan kami mengundang kamu untuk hadir di pernikahan Rahman & Tiara.\n\nBuka undangannya di sini ya:\n${url}`;
                              window.open(
                                `https://wa.me/?text=${encodeURIComponent(text)}`,
                                '_blank',
                                'noopener,noreferrer'
                              );
                            }}
                            className="inline-flex items-center gap-1.5 border border-[#141614]/25 bg-[#F7F7F4] px-3.5 py-2 text-xs font-semibold text-[#141614] hover:border-[#2342C9] hover:text-[#2342C9] cursor-pointer"
                          >
                            <Share2 className="h-3.5 w-3.5" />
                            <span>WA</span>
                          </button>
                        </div>
                      </div>

                      {/* Generator Form */}
                      <form
                        onSubmit={(e) => {
                          void handleCreateInvite(e);
                        }}
                        className="bg-[#ECEEE7] p-4 md:p-5 space-y-3"
                      >
                        <label
                          htmlFor="admin-new-guest"
                          className="block font-mono text-xs text-[#141614]"
                        >
                          Nama Tamu Baru
                        </label>
                        <div className="flex flex-col sm:flex-row gap-2.5">
                          <input
                            id="admin-new-guest"
                            type="text"
                            maxLength={100}
                            value={newGuestName}
                            onChange={(e) => setNewGuestName(e.target.value)}
                            placeholder="Misal: Tatang Sudiryo"
                            className="flex-1 border border-[#D6D8CE] bg-[#F7F7F4] px-3 py-2.5 text-sm text-[#141614] placeholder:text-[#7A7E75] focus:border-[#2342C9] focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={creatingInvite}
                            className="inline-flex items-center justify-center gap-2 bg-[#2342C9] px-5 py-2.5 text-xs font-semibold text-[#F7F7F4] hover:bg-[#19319E] disabled:opacity-60 cursor-pointer whitespace-nowrap min-h-[42px]"
                          >
                            <Plus className="h-4 w-4" strokeWidth={2} />
                            <span>{creatingInvite ? 'Membuat...' : 'Buat Link Acak'}</span>
                          </button>
                        </div>

                        {inviteError && (
                          <p className="text-xs text-[#B42318]" role="alert">
                            {inviteError}
                          </p>
                        )}

                        {lastCreated && (
                          <div className="mt-3 border border-[#2342C9]/30 bg-[#F7F7F4] p-3.5 space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-[#141614]">
                                Link untuk {lastCreated.guestName}
                              </p>
                              <span className="font-mono text-[11px] text-[#2342C9]">
                                /{lastCreated.code}
                              </span>
                            </div>
                            <p className="font-mono text-xs text-[#565A52] break-all">
                              {buildInviteUrl(lastCreated.code)}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  void handleCopyLink(lastCreated.code);
                                }}
                                className="inline-flex items-center gap-1.5 bg-[#141614] px-3.5 py-2 text-xs font-semibold text-[#F7F7F4] hover:bg-[#2342C9] cursor-pointer"
                              >
                                {copiedCode === lastCreated.code ? (
                                  <>
                                    <Check className="h-3.5 w-3.5" />
                                    <span>Tersalin</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3.5 w-3.5" />
                                    <span>Salin Link</span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleShareWa(lastCreated)}
                                className="inline-flex items-center gap-1.5 border border-[#141614]/25 bg-[#F7F7F4] px-3.5 py-2 text-xs font-semibold text-[#141614] hover:border-[#2342C9] hover:text-[#2342C9] cursor-pointer"
                              >
                                <Share2 className="h-3.5 w-3.5" />
                                <span>Kirim WA</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </form>

                      {/* Search Invites */}
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7A7E75]" />
                        <input
                          type="text"
                          value={inviteSearch}
                          onChange={(e) => setInviteSearch(e.target.value)}
                          placeholder="Cari nama atau kode..."
                          className="w-full border border-[#D6D8CE] bg-white pl-9 pr-3 py-2 text-xs text-[#141614] focus:border-[#2342C9] focus:outline-none"
                        />
                      </div>

                      {/* Invite List */}
                      {loadingInvites ? (
                        <p className="py-8 text-center text-xs text-[#565A52]">
                          Memuat link tamu...
                        </p>
                      ) : filteredInvites.length === 0 ? (
                        <p className="py-8 text-center text-xs text-[#565A52]">
                          Belum ada link tamu yang dibuat.
                        </p>
                      ) : (
                        <ul className="divide-y divide-[#D6D8CE] border-t border-b border-[#D6D8CE]">
                          {filteredInvites.map((inv) => (
                            <li key={inv.code} className="py-3.5 flex flex-col gap-2">
                              {editingInviteCode === inv.code ? (
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    maxLength={100}
                                    value={editingInviteName}
                                    onChange={(e) => setEditingInviteName(e.target.value)}
                                    className="flex-1 border border-[#2342C9] bg-white px-2.5 py-1.5 text-sm focus:outline-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      void handleSaveInviteEdit(inv.code);
                                    }}
                                    className="bg-[#2342C9] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                                  >
                                    Simpan
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingInviteCode(null)}
                                    className="border border-[#D6D8CE] px-3 py-1.5 text-xs text-[#565A52] cursor-pointer"
                                  >
                                    Batal
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0">
                                    <p className="font-medium text-sm text-[#141614] truncate">
                                      {inv.guestName}
                                    </p>
                                    <p className="font-mono text-[11px] text-[#2342C9] truncate">
                                      /{inv.code}
                                      <span className="ml-2 text-[#7A7E75]">
                                        · {formatDate(inv.createdAt)}
                                      </span>
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        void handleCopyLink(inv.code);
                                      }}
                                      title="Salin link"
                                      className="flex h-8 w-8 items-center justify-center text-[#141614] hover:bg-[#ECEEE7] cursor-pointer"
                                    >
                                      {copiedCode === inv.code ? (
                                        <Check className="h-3.5 w-3.5 text-[#2342C9]" />
                                      ) : (
                                        <Copy className="h-3.5 w-3.5" />
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleShareWa(inv)}
                                      title="Kirim via WhatsApp"
                                      className="flex h-8 w-8 items-center justify-center text-[#141614] hover:bg-[#ECEEE7] cursor-pointer"
                                    >
                                      <Share2 className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingInviteCode(inv.code);
                                        setEditingInviteName(inv.guestName);
                                      }}
                                      title="Edit nama"
                                      className="flex h-8 w-8 items-center justify-center text-[#141614] hover:bg-[#ECEEE7] cursor-pointer"
                                    >
                                      <Edit3 className="h-3.5 w-3.5" />
                                    </button>
                                    {confirmDeleteInvite === inv.code ? (
                                      <div className="flex items-center gap-1">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            void handleDeleteInvite(inv.code);
                                          }}
                                          className="bg-[#B42318] px-2 py-1 text-[11px] font-semibold text-white cursor-pointer"
                                        >
                                          Hapus
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmDeleteInvite(null)}
                                          className="px-1.5 py-1 text-[11px] text-[#565A52] cursor-pointer"
                                        >
                                          Batal
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteInvite(inv.code)}
                                        title="Hapus link"
                                        className="flex h-8 w-8 items-center justify-center text-[#B42318] hover:bg-[#ECEEE7] cursor-pointer"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <>
                      {/* Private Attendance Summary */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-[#141614] p-4 text-[#F7F7F4]">
                          <p className="font-mono text-2xl font-medium text-[#F4E9BE] tabular-nums leading-none">
                            {stats.totalGuests}
                          </p>
                          <p className="mt-1.5 font-mono text-[11px] text-[#F7F7F4]/70">
                            Total Orang Hadir
                          </p>
                        </div>
                        <div className="bg-[#ECEEE7] p-4">
                          <p className="font-mono text-2xl font-medium text-[#2342C9] tabular-nums leading-none">
                            {stats.hadir}
                          </p>
                          <p className="mt-1.5 font-mono text-[11px] text-[#565A52]">
                            Pasti Hadir
                          </p>
                        </div>
                        <div className="bg-[#ECEEE7] p-4">
                          <p className="font-mono text-2xl font-medium text-[#141614] tabular-nums leading-none">
                            {stats.ragu}
                          </p>
                          <p className="mt-1.5 font-mono text-[11px] text-[#565A52]">
                            Masih Ragu
                          </p>
                        </div>
                        <div className="bg-[#ECEEE7] p-4">
                          <p className="font-mono text-2xl font-medium text-[#565A52] tabular-nums leading-none">
                            {stats.tidakHadir}
                          </p>
                          <p className="mt-1.5 font-mono text-[11px] text-[#565A52]">
                            Berhalangan
                          </p>
                        </div>
                      </div>

                      {/* Filter & Search */}
                      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                        <div className="flex flex-wrap gap-1.5">
                          {(
                            [
                              { id: 'semua', label: 'Semua' },
                              { id: 'hadir', label: 'Hadir' },
                              { id: 'ragu', label: 'Ragu' },
                              { id: 'tidak_hadir', label: 'Absen' },
                            ] as Array<{ id: RsvpFilter; label: string }>
                          ).map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => setRsvpFilter(f.id)}
                              className={`px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                                rsvpFilter === f.id
                                  ? 'bg-[#2342C9] text-[#F7F7F4]'
                                  : 'bg-[#ECEEE7] text-[#565A52] hover:text-[#141614]'
                              }`}
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>

                        <div className="relative sm:w-56">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#7A7E75]" />
                          <input
                            type="text"
                            value={rsvpSearch}
                            onChange={(e) => setRsvpSearch(e.target.value)}
                            placeholder="Cari tamu..."
                            className="w-full border border-[#D6D8CE] bg-white pl-8 pr-3 py-1.5 text-xs focus:border-[#2342C9] focus:outline-none"
                          />
                        </div>
                      </div>

                      {rsvpError && (
                        <p className="text-xs text-[#B42318]" role="alert">
                          {rsvpError}
                        </p>
                      )}

                      {/* Edit Modal Inline */}
                      {editingRsvp && (
                        <form
                          onSubmit={(e) => {
                            void handleSaveRsvpEdit(e);
                          }}
                          className="border border-[#2342C9] bg-[#ECEEE7] p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <p className="font-mono text-xs text-[#2342C9] font-medium">
                              EDIT TAMU
                            </p>
                            <button
                              type="button"
                              onClick={() => setEditingRsvp(null)}
                              className="text-xs text-[#565A52] hover:text-[#141614] cursor-pointer"
                            >
                              Tutup
                            </button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <input
                              type="text"
                              maxLength={100}
                              value={editingRsvp.guestName}
                              onChange={(e) =>
                                setEditingRsvp({
                                  ...editingRsvp,
                                  guestName: e.target.value,
                                })
                              }
                              className="sm:col-span-2 border border-[#D6D8CE] bg-white px-3 py-2 text-xs focus:border-[#2342C9] focus:outline-none"
                            />
                            <select
                              value={editingRsvp.attendance}
                              onChange={(e) => {
                                const nextStatus = e.target.value as AttendanceStatus;
                                setEditingRsvp({
                                  ...editingRsvp,
                                  attendance: nextStatus,
                                  guestCount:
                                    nextStatus === 'tidak_hadir'
                                      ? 0
                                      : Math.max(1, editingRsvp.guestCount),
                                });
                              }}
                              className="border border-[#D6D8CE] bg-white px-3 py-2 text-xs focus:border-[#2342C9] focus:outline-none"
                            >
                              <option value="hadir">Pasti Hadir</option>
                              <option value="ragu">Masih Ragu</option>
                              <option value="tidak_hadir">Berhalangan</option>
                            </select>
                          </div>
                          {editingRsvp.attendance !== 'tidak_hadir' && (
                            <select
                              value={editingRsvp.guestCount || 1}
                              onChange={(e) =>
                                setEditingRsvp({
                                  ...editingRsvp,
                                  guestCount: Number(e.target.value),
                                })
                              }
                              className="w-full sm:w-40 border border-[#D6D8CE] bg-white px-3 py-2 text-xs focus:border-[#2342C9] focus:outline-none"
                            >
                              {[1, 2, 3, 4, 5].map((n) => (
                                <option key={n} value={n}>
                                  {n} Orang
                                </option>
                              ))}
                            </select>
                          )}
                          <textarea
                            rows={2}
                            maxLength={600}
                            value={editingRsvp.message}
                            onChange={(e) =>
                              setEditingRsvp({
                                ...editingRsvp,
                                message: e.target.value,
                              })
                            }
                            placeholder="Ucapan tamu..."
                            className="w-full resize-none border border-[#D6D8CE] bg-white px-3 py-2 text-xs focus:border-[#2342C9] focus:outline-none"
                          />
                          <div className="flex gap-2">
                            <button
                              type="submit"
                              disabled={savingRsvp}
                              className="bg-[#2342C9] px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                            >
                              {savingRsvp ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingRsvp(null)}
                              className="border border-[#D6D8CE] bg-white px-4 py-2 text-xs text-[#565A52] cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        </form>
                      )}

                      {/* Private Guest List */}
                      {loadingRsvps ? (
                        <p className="py-8 text-center text-xs text-[#565A52]">
                          Memuat daftar hadir...
                        </p>
                      ) : filteredRsvps.length === 0 ? (
                        <p className="py-8 text-center text-xs text-[#565A52]">
                          Belum ada data konfirmasi yang cocok.
                        </p>
                      ) : (
                        <ul className="divide-y divide-[#D6D8CE] border-t border-b border-[#D6D8CE]">
                          {filteredRsvps.map((r) => (
                            <li key={r.id} className="py-4 space-y-1.5">
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="font-display text-base font-semibold text-[#141614]">
                                    {r.guestName}
                                  </p>
                                  <p className="font-mono text-[11px] text-[#2342C9]">
                                    {ATTENDANCE_LABEL[r.attendance]}
                                    {r.attendance !== 'tidak_hadir' && (
                                      <span> · {r.guestCount} org</span>
                                    )}
                                    <span className="ml-2 text-[#7A7E75]">
                                      · {formatDate(r.createdAt)}
                                    </span>
                                  </p>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => setEditingRsvp(r)}
                                    title="Edit tamu"
                                    className="flex h-8 w-8 items-center justify-center text-[#141614] hover:bg-[#ECEEE7] cursor-pointer"
                                  >
                                    <Edit3 className="h-3.5 w-3.5" />
                                  </button>
                                  {confirmDeleteRsvp === r.id ? (
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          void handleDeleteRsvp(r.id);
                                        }}
                                        className="bg-[#B42318] px-2 py-1 text-[11px] font-semibold text-white cursor-pointer"
                                      >
                                        Hapus
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteRsvp(null)}
                                        className="px-1.5 py-1 text-[11px] text-[#565A52] cursor-pointer"
                                      >
                                        Batal
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteRsvp(r.id)}
                                      title="Hapus tamu"
                                      className="flex h-8 w-8 items-center justify-center text-[#B42318] hover:bg-[#ECEEE7] cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>

                              {r.message && (
                                <p className="text-xs leading-relaxed text-[#262926]">
                                  {r.message}
                                </p>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

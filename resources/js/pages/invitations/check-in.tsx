import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { getCsrfHeaders } from '@/lib/greeting-presets';
import type { BreadcrumbItem } from '@/types';
import type { GuestData, InvitationData, InvitationRole, RsvpItem } from '@/types/invitation';
import { Head, Link } from '@inertiajs/react';
import { Html5Qrcode } from 'html5-qrcode';
import { AlertTriangle, ArrowLeft, Camera, CameraOff, CheckCircle2, RotateCcw, Search, Users } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

interface GuestWithRsvp extends GuestData {
    rsvp?: RsvpItem | null;
}

interface CheckInStats {
    total_guests: number;
    checked_in_guests: number;
    checked_in_people: number;
    expected_people: number;
    rsvp_hadir_count: number;
}

interface CheckInPageProps {
    invitation: InvitationData;
    guests: GuestWithRsvp[];
    stats: CheckInStats;
    userRole: InvitationRole;
}

type FeedbackState = {
    type: 'success' | 'warning' | 'error';
    message: string;
    guest?: GuestWithRsvp;
};

export default function CheckInPage({ invitation, guests: initialGuests, stats: initialStats }: CheckInPageProps) {
    const [guests, setGuests] = useState<GuestWithRsvp[]>(initialGuests);
    const [stats, setStats] = useState<CheckInStats>(initialStats);
    const [query, setQuery] = useState('');
    const [feedback, setFeedback] = useState<FeedbackState | null>(null);
    const [submitting, setSubmitting] = useState(false);

    // Camera scanner state
    const [scannerActive, setScannerActive] = useState(false);
    const [scannerError, setScannerError] = useState<string | null>(null);
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const lastScannedRef = useRef<{ token: string; time: number }>({ token: '', time: 0 });
    const isHttpsOrLocalhost =
        typeof window !== 'undefined' &&
        (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Undangan Saya', href: route('dashboard') },
        { title: `${invitation.groom_nickname} & ${invitation.bride_nickname}`, href: route('invitations.guests.index', invitation.id) },
        { title: 'Check-in Hari-H', href: route('invitations.check-in.index', invitation.id) },
    ];

    const performCheckIn = useCallback(
        async (rawToken: string) => {
            const trimmed = rawToken.trim();
            if (!trimmed || submitting) return;

            setSubmitting(true);
            try {
                const response = await fetch(route('invitations.check-in.scan', invitation.id), {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        ...getCsrfHeaders(),
                    },
                    body: JSON.stringify({ token: trimmed }),
                });
                const result = await response.json();

                if (result.stats) setStats(result.stats);
                if (result.guest) {
                    setGuests((prev) => prev.map((g) => (g.id === result.guest.id ? result.guest : g)));
                }

                if (!response.ok || result.status === 'not_found') {
                    setFeedback({
                        type: 'error',
                        message: result.message || 'Kode QR tidak dikenali pada undangan ini.',
                    });
                } else if (result.status === 'already_checked_in') {
                    setFeedback({
                        type: 'warning',
                        message: result.message,
                        guest: result.guest,
                    });
                } else {
                    setFeedback({
                        type: 'success',
                        message: result.message,
                        guest: result.guest,
                    });
                }
            } catch {
                setFeedback({
                    type: 'error',
                    message: 'Gagal terhubung ke server. Periksa koneksi internet Anda.',
                });
            } finally {
                setSubmitting(false);
            }
        },
        [invitation.id, submitting],
    );

    const handleUndoCheckIn = async (guest: GuestWithRsvp) => {
        setSubmitting(true);
        try {
            const response = await fetch(route('invitations.check-in.undo', { invitation: invitation.id, guest: guest.id }), {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    ...getCsrfHeaders(),
                },
            });
            const result = await response.json();
            if (result.stats) setStats(result.stats);
            if (result.guest) {
                setGuests((prev) => prev.map((g) => (g.id === result.guest.id ? result.guest : g)));
            }
            setFeedback({ type: 'success', message: result.message || 'Check-in dibatalkan.' });
        } catch {
            setFeedback({ type: 'error', message: 'Gagal membatalkan check-in.' });
        } finally {
            setSubmitting(false);
        }
    };

    // Real-time counter polling every 12s so multiple committee devices stay synced
    useEffect(() => {
        const interval = window.setInterval(async () => {
            try {
                const response = await fetch(route('invitations.check-in.stats', invitation.id), {
                    headers: { Accept: 'application/json' },
                });
                if (!response.ok) return;
                const data = await response.json();
                if (data.stats) setStats(data.stats);
                if (Array.isArray(data.checked_in_guests)) {
                    const updatedMap = new Map<number, GuestWithRsvp>(data.checked_in_guests.map((g: GuestWithRsvp) => [g.id, g]));
                    setGuests((prev) => prev.map((g) => updatedMap.get(g.id) ?? g));
                }
            } catch {
                // Silent polling
            }
        }, 12000);

        return () => window.clearInterval(interval);
    }, [invitation.id]);

    // Cleanup camera scanner on unmount
    useEffect(() => {
        return () => {
            if (scannerRef.current && scannerRef.current.isScanning) {
                void scannerRef.current.stop().catch(() => {});
            }
        };
    }, []);

    const startScanner = async () => {
        setScannerError(null);
        try {
            if (!scannerRef.current) {
                scannerRef.current = new Html5Qrcode('qr-reader-container');
            }
            setScannerActive(true);

            await scannerRef.current.start(
                { facingMode: 'environment' },
                { fps: 10, qrbox: { width: 220, height: 220 } },
                (decodedText) => {
                    const now = Date.now();
                    if (lastScannedRef.current.token === decodedText && now - lastScannedRef.current.time < 3500) {
                        return;
                    }
                    lastScannedRef.current = { token: decodedText, time: now };
                    void performCheckIn(decodedText);
                },
                () => {
                    // Ignore continuous decode misses
                },
            );
        } catch {
            setScannerActive(false);
            setScannerError(
                'Kamera tidak dapat diakses. Pastikan Anda membuka halaman ini melalui HTTPS dan memberikan izin kamera, atau gunakan pencarian nama manual di samping.',
            );
        }
    };

    const stopScanner = async () => {
        try {
            if (scannerRef.current && scannerRef.current.isScanning) {
                await scannerRef.current.stop();
            }
        } catch {
            // ignored
        } finally {
            setScannerActive(false);
        }
    };

    const filteredGuests = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return guests;
        return guests.filter(
            (g) =>
                g.name.toLowerCase().includes(q) ||
                g.token.toLowerCase().includes(q) ||
                (g.group_name ?? '').toLowerCase().includes(q) ||
                (g.session_label ?? '').toLowerCase().includes(q),
        );
    }, [guests, query]);

    const recentCheckIns = useMemo(() => {
        return guests
            .filter((g) => g.checked_in_at !== null)
            .sort((a, b) => new Date(b.checked_in_at!).getTime() - new Date(a.checked_in_at!).getTime())
            .slice(0, 8);
    }, [guests]);

    const formatTime = (iso: string | null) => {
        if (!iso) return '-';
        try {
            return new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
        } catch {
            return iso;
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Check-in Hari-H — ${invitation.groom_nickname} & ${invitation.bride_nickname}`} />

            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5DFD5] pb-6">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7F2B2B]">Hari-H / Check-in Tamu</p>
                    <h1 className="mt-1.5 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl">
                        {invitation.groom_nickname} &amp; {invitation.bride_nickname}
                    </h1>
                    <p className="mt-1 text-sm text-[#57534E]">
                        Pindai kode QR tamu dengan kamera atau cari nama secara manual. Penghitung diperbarui otomatis tiap 12 detik.
                    </p>
                </div>

                <Button asChild variant="outline">
                    <Link href={route('invitations.guests.index', invitation.id)}>
                        <ArrowLeft className="size-4" strokeWidth={1.5} />
                        Kelola Tamu
                    </Link>
                </Button>
            </div>

            {/* Real-time Counters */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-sm border border-[#E5DFD5] bg-white p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Tamu Check-in</p>
                    <p className="mt-1 font-serif text-3xl font-semibold text-[#166534]">
                        {stats.checked_in_guests} <span className="text-base font-normal text-[#57534E]">/ {stats.total_guests}</span>
                    </p>
                </div>
                <div className="rounded-sm border border-[#E5DFD5] bg-white p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Estimasi Orang Hadir</p>
                    <p className="mt-1 font-serif text-3xl font-semibold text-[#1C1917]">{stats.checked_in_people}</p>
                </div>
                <div className="rounded-sm border border-[#E5DFD5] bg-white p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Target RSVP Hadir</p>
                    <p className="mt-1 font-serif text-3xl font-semibold text-[#7F2B2B]">{stats.expected_people} orang</p>
                </div>
                <div className="rounded-sm border border-[#E5DFD5] bg-white p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Belum Check-in</p>
                    <p className="mt-1 font-serif text-3xl font-semibold text-[#1C1917]">
                        {Math.max(0, stats.total_guests - stats.checked_in_guests)}
                    </p>
                </div>
            </div>

            {/* Live Scan Feedback Banner */}
            {feedback && (
                <div
                    className={`mt-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border p-4 ${
                        feedback.type === 'success'
                            ? 'border-[#166534]/40 bg-[#166534]/10 text-[#166534]'
                            : feedback.type === 'warning'
                              ? 'border-amber-600/40 bg-amber-50 text-amber-900'
                              : 'border-[#B91C1C]/40 bg-[#B91C1C]/10 text-[#B91C1C]'
                    }`}
                >
                    <div className="flex items-start gap-2.5">
                        {feedback.type === 'success' ? (
                            <CheckCircle2 className="mt-0.5 size-5 shrink-0" strokeWidth={1.5} />
                        ) : (
                            <AlertTriangle className="mt-0.5 size-5 shrink-0" strokeWidth={1.5} />
                        )}
                        <div>
                            <p className="text-sm font-semibold">{feedback.message}</p>
                            {feedback.guest && (
                                <p className="mt-0.5 text-xs opacity-90">
                                    {feedback.guest.session_label ? `${feedback.guest.session_label} · ` : ''}
                                    {feedback.guest.rsvp
                                        ? `RSVP: ${feedback.guest.rsvp.status.replace('_', ' ')} (${feedback.guest.rsvp.guest_count} org)`
                                        : 'Belum mengisi RSVP'}
                                    {feedback.guest.checked_in_at ? ` · Tercatat pukul ${formatTime(feedback.guest.checked_in_at)}` : ''}
                                </p>
                            )}
                        </div>
                    </div>

                    {feedback.guest?.checked_in_at && (
                        <Button size="sm" variant="outline" onClick={() => void handleUndoCheckIn(feedback.guest!)}>
                            <RotateCcw className="size-3.5" strokeWidth={1.5} />
                            Batalkan
                        </Button>
                    )}
                </div>
            )}

            <div className="mt-8 grid gap-6 lg:grid-cols-12">
                {/* Left: Camera QR Scanner */}
                <section className="space-y-4 rounded-sm border border-[#E5DFD5] bg-white p-5 lg:col-span-5">
                    <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">01 / Pindai QR Kamera</p>
                        <p className="mt-1 text-xs text-[#57534E]">
                            Arahkan kamera ke kartu QR yang ditunjukkan tamu. Pemindai kamera memerlukan koneksi <strong>HTTPS</strong>.
                        </p>
                    </div>

                    {!isHttpsOrLocalhost && (
                        <div className="rounded-sm border border-amber-500/40 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                            Koneksi saat ini bukan HTTPS. Browser HP biasanya memblokir akses kamera di HTTP — gunakan pencarian nama manual di kanan.
                        </div>
                    )}

                    <div
                        id="qr-reader-container"
                        className={`min-h-[240px] overflow-hidden rounded-sm border border-[#E5DFD5] bg-[#F2EDE4] ${
                            !scannerActive ? 'flex items-center justify-center' : ''
                        }`}
                    >
                        {!scannerActive && (
                            <div className="p-6 text-center text-xs text-[#57534E]">
                                <Camera className="mx-auto mb-2 size-8 text-[#7F2B2B]/70" strokeWidth={1.25} />
                                Kamera belum aktif. Tekan tombol di bawah untuk mulai memindai.
                            </div>
                        )}
                    </div>

                    {scannerError && (
                        <div className="rounded-sm border border-[#B91C1C]/30 bg-[#B91C1C]/10 px-3 py-2 text-xs text-[#B91C1C]">
                            {scannerError}
                        </div>
                    )}

                    <div className="flex gap-2">
                        {!scannerActive ? (
                            <Button type="button" className="w-full" onClick={() => void startScanner()}>
                                <Camera className="size-4" strokeWidth={1.5} />
                                Aktifkan Kamera Scanner
                            </Button>
                        ) : (
                            <Button type="button" variant="outline" className="w-full" onClick={() => void stopScanner()}>
                                <CameraOff className="size-4" strokeWidth={1.5} />
                                Matikan Kamera
                            </Button>
                        )}
                    </div>

                    {/* Recent Check-ins */}
                    <div className="border-t border-[#E5DFD5] pt-4">
                        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Baru Saja Check-in</p>
                        {recentCheckIns.length === 0 ? (
                            <p className="mt-2 text-xs text-[#57534E]">Belum ada tamu yang check-in.</p>
                        ) : (
                            <ul className="mt-2 space-y-2">
                                {recentCheckIns.map((guest) => (
                                    <li key={guest.id} className="flex items-center justify-between gap-2 text-xs">
                                        <span className="truncate font-medium text-[#1C1917]">{guest.name}</span>
                                        <span className="shrink-0 font-mono text-[11px] text-[#166534]">{formatTime(guest.checked_in_at)}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </section>

                {/* Right: Manual Search Fallback */}
                <section className="rounded-sm border border-[#E5DFD5] bg-white lg:col-span-7">
                    <div className="space-y-3 border-b border-[#E5DFD5] p-5">
                        <div>
                            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">02 / Cari Nama / Kode Manual</p>
                            <p className="mt-1 text-xs text-[#57534E]">Cadangan cepat jika tamu tidak membawa QR atau kamera sedang terkendala.</p>
                        </div>

                        <div className="relative">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#57534E]" strokeWidth={1.5} />
                            <Input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Ketik nama tamu, kelompok, sesi, atau kode QR..."
                                className="pl-9"
                            />
                        </div>
                    </div>

                    {filteredGuests.length === 0 ? (
                        <div className="p-10 text-center text-sm text-[#57534E]">
                            <Users className="mx-auto mb-2 size-6 opacity-50" strokeWidth={1.5} />
                            Tidak ada tamu yang cocok dengan pencarian Anda.
                        </div>
                    ) : (
                        <div className="max-h-[520px] divide-y divide-[#E5DFD5] overflow-y-auto">
                            {filteredGuests.map((guest) => {
                                const isCheckedIn = Boolean(guest.checked_in_at);
                                return (
                                    <div key={guest.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-sm font-semibold text-[#1C1917]">{guest.name}</span>
                                                {isCheckedIn && <Badge variant="published">Hadir {formatTime(guest.checked_in_at)}</Badge>}
                                                {guest.rsvp && (
                                                    <Badge variant="outline">
                                                        RSVP: {guest.rsvp.status.replace('_', ' ')} ({guest.rsvp.guest_count})
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="mt-0.5 font-mono text-[11px] text-[#57534E]">
                                                {guest.token}
                                                {guest.group_name ? ` · ${guest.group_name}` : ''}
                                                {guest.session_label ? ` · ${guest.session_label}` : ''}
                                            </p>
                                        </div>

                                        {isCheckedIn ? (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                disabled={submitting}
                                                onClick={() => void handleUndoCheckIn(guest)}
                                            >
                                                <RotateCcw className="size-3.5" strokeWidth={1.5} />
                                                Batalkan
                                            </Button>
                                        ) : (
                                            <Button size="sm" disabled={submitting} onClick={() => void performCheckIn(guest.token)}>
                                                <CheckCircle2 className="size-3.5" strokeWidth={1.5} />
                                                Check-in
                                            </Button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}

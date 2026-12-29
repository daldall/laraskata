import { useState } from 'react';
import type { RsvpItem } from '@/types/invitation';

interface RsvpSectionProps {
    guestName: string;
    mode: 'animated' | 'static';
    isEditorPreview?: boolean;
    rsvps?: RsvpItem[];
    existingRsvp?: RsvpItem | null;
    onSubmitRsvp?: (payload: {
        guest_name: string;
        status: 'hadir' | 'tidak_hadir' | 'ragu';
        guest_count: number;
        message: string;
    }) => Promise<void>;
}

const STATUS_BADGE: Record<RsvpItem['status'], string> = {
    hadir: 'Hadir',
    tidak_hadir: 'Berhalangan',
    ragu: 'Masih Ragu',
};

export function RsvpSection({ guestName, mode, isEditorPreview = false, rsvps = [], existingRsvp, onSubmitRsvp }: RsvpSectionProps) {
    const [name, setName] = useState(existingRsvp?.guest_name ?? (guestName !== 'Tamu Undangan' ? guestName : ''));
    const [status, setStatus] = useState<'hadir' | 'tidak_hadir' | 'ragu'>(existingRsvp?.status ?? 'hadir');
    const [guestCount, setGuestCount] = useState<number>(existingRsvp?.guest_count ?? 1);
    const [message, setMessage] = useState(existingRsvp?.message ?? '');
    const [submitting, setSubmitting] = useState(false);
    const [feedback, setFeedback] = useState<string | null>(null);

    if (mode === 'static') return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isEditorPreview || !onSubmitRsvp) {
            setFeedback('Ini adalah mode pratinjau. Form RSVP aktif saat undangan ditayangkan.');
            return;
        }
        setSubmitting(true);
        setFeedback(null);
        try {
            await onSubmitRsvp({
                guest_name: name.trim() || guestName,
                status,
                guest_count: status === 'tidak_hadir' ? 1 : guestCount,
                message: message.trim(),
            });
            setFeedback('Terima kasih! Konfirmasi kehadiran dan ucapan Anda telah tercatat.');
        } catch {
            setFeedback('Gagal mengirim konfirmasi. Silakan coba beberapa saat lagi.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-5">
            <div className="text-center">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--tpl-accent)' }}>
                    Konfirmasi &amp; Doa
                </p>
                <h3 className="mt-1 text-2xl font-semibold" style={{ fontFamily: 'var(--tpl-font-display)', color: 'var(--tpl-text)' }}>
                    RSVP &amp; Ucapan Tamu
                </h3>
            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-3 border p-5"
                style={{
                    backgroundColor: 'var(--tpl-surface)',
                    borderColor: 'var(--tpl-border)',
                }}
            >
                <div>
                    <label className="block text-xs font-medium" style={{ color: 'var(--tpl-text)' }}>
                        Nama Anda
                    </label>
                    <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Masukkan nama lengkap Anda"
                        className="mt-1 w-full rounded-sm border px-3 py-2 text-xs outline-none"
                        style={{
                            borderColor: 'var(--tpl-border)',
                            backgroundColor: 'var(--tpl-bg)',
                            color: 'var(--tpl-text)',
                        }}
                    />
                </div>

                <div className="grid grid-cols-1 gap-3 @sm:grid-cols-2">
                    <div>
                        <label className="block text-xs font-medium" style={{ color: 'var(--tpl-text)' }}>
                            Konfirmasi Kehadiran
                        </label>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value as 'hadir' | 'tidak_hadir' | 'ragu')}
                            className="mt-1 w-full rounded-sm border px-3 py-2 text-xs outline-none"
                            style={{
                                borderColor: 'var(--tpl-border)',
                                backgroundColor: 'var(--tpl-bg)',
                                color: 'var(--tpl-text)',
                            }}
                        >
                            <option value="hadir">Hadir</option>
                            <option value="ragu">Masih Ragu</option>
                            <option value="tidak_hadir">Tidak Hadir</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-medium" style={{ color: 'var(--tpl-text)' }}>
                            Jumlah Tamu
                        </label>
                        <select
                            value={guestCount}
                            disabled={status === 'tidak_hadir'}
                            onChange={(e) => setGuestCount(Number(e.target.value))}
                            className="mt-1 w-full rounded-sm border px-3 py-2 text-xs outline-none disabled:opacity-50"
                            style={{
                                borderColor: 'var(--tpl-border)',
                                backgroundColor: 'var(--tpl-bg)',
                                color: 'var(--tpl-text)',
                            }}
                        >
                            {[1, 2, 3, 4, 5].map((num) => (
                                <option key={num} value={num}>
                                    {num} Orang
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-medium" style={{ color: 'var(--tpl-text)' }}>
                        Ucapan &amp; Doa Restu
                    </label>
                    <textarea
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tuliskan doa terbaik Anda untuk kedua mempelai..."
                        className="mt-1 w-full rounded-sm border px-3 py-2 text-xs outline-none"
                        style={{
                            borderColor: 'var(--tpl-border)',
                            backgroundColor: 'var(--tpl-bg)',
                            color: 'var(--tpl-text)',
                        }}
                    />
                </div>

                {feedback && (
                    <p className="text-xs font-medium" style={{ color: 'var(--tpl-accent)' }}>
                        {feedback}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full cursor-pointer rounded-sm px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-opacity hover:opacity-90 disabled:opacity-50"
                    style={{
                        backgroundColor: 'var(--tpl-accent)',
                        color: '#FAF8F5',
                    }}
                >
                    {submitting ? 'Mengirim...' : existingRsvp ? 'Perbarui Konfirmasi' : 'Kirim Konfirmasi'}
                </button>
            </form>

            {rsvps.length > 0 && (
                <div className="space-y-2.5">
                    {rsvps
                        .filter((item) => !item.is_hidden && item.message)
                        .slice(0, 6)
                        .map((item) => (
                            <div
                                key={item.id}
                                className="border p-3.5"
                                style={{
                                    backgroundColor: 'var(--tpl-surface)',
                                    borderColor: 'var(--tpl-border)',
                                }}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold" style={{ color: 'var(--tpl-text)' }}>
                                        {item.guest_name}
                                    </span>
                                    <span
                                        className="border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em]"
                                        style={{ borderColor: 'var(--tpl-border)', color: 'var(--tpl-accent)' }}
                                    >
                                        {STATUS_BADGE[item.status]}
                                    </span>
                                </div>
                                <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--tpl-muted)' }}>
                                    {item.message}
                                </p>
                            </div>
                        ))}
                </div>
            )}
        </div>
    );
}

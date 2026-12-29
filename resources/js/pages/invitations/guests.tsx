import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { getCsrfHeaders } from '@/lib/greeting-presets';
import type { BreadcrumbItem, SharedData } from '@/types';
import type { GuestData, InvitationData, InvitationRole, RsvpItem } from '@/types/invitation';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    BellRing,
    Check,
    Copy,
    Download,
    Eye,
    EyeOff,
    FileSpreadsheet,
    MessageCircle,
    QrCode,
    Search,
    Trash2,
    Upload,
    UserPlus,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface GuestWithRsvp extends GuestData {
    rsvp?: RsvpItem | null;
}

interface GuestsPageProps {
    invitation: InvitationData;
    guests: GuestWithRsvp[];
    rsvps: RsvpItem[];
    userRole: InvitationRole;
    stats: {
        total_guests: number;
        sent_count: number;
        unsent_count: number;
        opened_count: number;
        unreplied_count: number;
        checked_in_count: number;
        hadir_count: number;
        tidak_hadir_count: number;
        ragu_count: number;
        total_attending_people: number;
    };
}

const DEFAULT_WA_TEMPLATE =
    "Assalamu'alaikum / Salam sejahtera {nama},\n\nTanpa mengurangi rasa hormat, kami mengundang Anda untuk menghadiri acara pernikahan kami. Informasi lengkap & konfirmasi kehadiran dapat diakses melalui tautan berikut:\n\n{link}\n\nTerima kasih atas doa restunya.";

const DEFAULT_WA_REMINDER_TEMPLATE =
    "Assalamu'alaikum / Halo {nama},\n\nKami ingin mengingatkan kembali mengenai undangan pernikahan kami. Mohon kesediaannya untuk mengonfirmasi kehadiran melalui tautan berikut agar kami dapat menyiapkan tempat dengan baik:\n\n{link}\n\nTerima kasih banyak atas perhatiannya.";

export default function InvitationGuests({ invitation, guests: initialGuests, rsvps, stats, userRole }: GuestsPageProps) {
    const { flash } = usePage<SharedData>().props;
    const [guests, setGuests] = useState<GuestWithRsvp[]>(initialGuests);
    const [waTemplate, setWaTemplate] = useState(DEFAULT_WA_TEMPLATE);
    const [waReminderTemplate, setWaReminderTemplate] = useState(DEFAULT_WA_REMINDER_TEMPLATE);
    const [templateTab, setTemplateTab] = useState<'invite' | 'reminder'>('invite');
    const [copiedGuestId, setCopiedGuestId] = useState<number | null>(null);
    const [rsvpFilter, setRsvpFilter] = useState<'all' | 'hadir' | 'tidak_hadir' | 'ragu'>('all');
    const [guestFilter, setGuestFilter] = useState<'all' | 'unsent' | 'unreplied' | 'replied' | 'checked_in'>('all');
    const [guestSearch, setGuestSearch] = useState('');
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const canEdit = userRole === 'owner' || userRole === 'editor';

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Undangan Saya', href: route('dashboard') },
        {
            title: `${invitation.groom_nickname} & ${invitation.bride_nickname}`,
            href: canEdit ? route('invitations.edit', invitation.id) : route('invitations.guests.index', invitation.id),
        },
        { title: 'Kelola Tamu', href: route('invitations.guests.index', invitation.id) },
    ];

    const { data, setData, post, processing, reset, errors } = useForm({
        raw_names: '',
        group_name: '',
        session_label: '',
    });

    const importForm = useForm({
        file: null as File | null,
        default_group: '',
        default_session: '',
    });

    useEffect(() => {
        setGuests(initialGuests);
    }, [initialGuests]);

    const duplicateNames = useMemo(() => {
        const counts = new Map<string, number>();
        guests.forEach((g) => {
            const key = g.name.trim().toLowerCase();
            counts.set(key, (counts.get(key) ?? 0) + 1);
        });
        return new Set(Array.from(counts.entries()).filter(([, count]) => count > 1).map(([name]) => name));
    }, [guests]);

    const filteredGuests = useMemo(() => {
        const q = guestSearch.trim().toLowerCase();
        return guests.filter((g) => {
            if (guestFilter === 'unsent' && g.sent_at !== null) return false;
            if (guestFilter === 'unreplied' && g.rsvp != null) return false;
            if (guestFilter === 'replied' && g.rsvp == null) return false;
            if (guestFilter === 'checked_in' && g.checked_in_at === null) return false;
            if (!q) return true;
            return (
                g.name.toLowerCase().includes(q) ||
                (g.phone ?? '').toLowerCase().includes(q) ||
                (g.group_name ?? '').toLowerCase().includes(q) ||
                (g.session_label ?? '').toLowerCase().includes(q)
            );
        });
    }, [guestFilter, guestSearch, guests]);

    const filteredRsvps = useMemo(() => {
        if (rsvpFilter === 'all') return rsvps;
        return rsvps.filter((item) => item.status === rsvpFilter);
    }, [rsvpFilter, rsvps]);

    const handleBulkSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('invitations.guests.store', invitation.id), {
            preserveScroll: true,
            onSuccess: () => reset('raw_names'),
        });
    };

    const handleImportSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!importForm.data.file) return;
        importForm.post(route('invitations.guests.import', invitation.id), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                importForm.reset('file');
                if (fileInputRef.current) fileInputRef.current.value = '';
            },
        });
    };

    const getPersonalLink = (guest: GuestWithRsvp) => `${window.location.origin}/u/${invitation.slug}?g=${guest.token}`;

    const handleCopyLink = async (guest: GuestWithRsvp) => {
        try {
            await navigator.clipboard.writeText(getPersonalLink(guest));
            setCopiedGuestId(guest.id);
            window.setTimeout(() => setCopiedGuestId(null), 2000);
        } catch {
            // ignored
        }
    };

    const buildWaUrl = (guest: GuestWithRsvp, template: string) => {
        const link = getPersonalLink(guest);
        const text = template.replace(/\{nama\}/gi, guest.name).replace(/\{link\}/gi, link);
        const encodedText = encodeURIComponent(text);

        const digits = (guest.phone ?? '').replace(/\D+/g, '');
        const normalizedPhone = digits ? (digits.startsWith('0') ? `62${digits.slice(1)}` : digits.startsWith('62') ? digits : `62${digits}`) : '';

        return normalizedPhone ? `https://wa.me/${normalizedPhone}?text=${encodedText}` : `https://wa.me/?text=${encodedText}`;
    };

    const handleSendWhatsApp = async (guest: GuestWithRsvp, isReminder = false) => {
        const url = buildWaUrl(guest, isReminder ? waReminderTemplate : waTemplate);
        window.open(url, '_blank', 'noopener,noreferrer');

        if (!isReminder) {
            try {
                const response = await fetch(route('invitations.guests.mark-sent', { invitation: invitation.id, guest: guest.id }), {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        ...getCsrfHeaders(),
                    },
                });
                if (response.ok) {
                    const res = await response.json();
                    if (res.guest) {
                        setGuests((prev) => prev.map((g) => (g.id === guest.id ? { ...g, sent_at: res.guest.sent_at } : g)));
                    }
                }
            } catch {
                // ignored
            }
        }
    };

    const handleDeleteGuest = (guest: GuestWithRsvp) => {
        router.delete(route('invitations.guests.destroy', { invitation: invitation.id, guest: guest.id }), {
            preserveScroll: true,
        });
    };

    const handleToggleRsvpHidden = (rsvp: RsvpItem) => {
        router.patch(route('invitations.rsvps.toggle-hidden', { invitation: invitation.id, rsvp: rsvp.id }), {}, { preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Kelola Tamu — ${invitation.groom_nickname} & ${invitation.bride_nickname}`} />

            {flash?.success && (
                <div className="mb-6 rounded-sm border border-[#166534]/30 bg-[#166534]/10 px-4 py-3 text-sm text-[#166534]">{flash.success}</div>
            )}
            {flash?.error && (
                <div className="mb-6 rounded-sm border border-[#B91C1C]/30 bg-[#B91C1C]/10 px-4 py-3 text-sm text-[#B91C1C]">{flash.error}</div>
            )}

            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5DFD5] pb-6">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7F2B2B]">01 / Daftar Tamu &amp; WhatsApp</p>
                    <h1 className="mt-1.5 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl">
                        {invitation.groom_nickname} &amp; {invitation.bride_nickname}
                    </h1>
                    <p className="mt-1 text-sm text-[#57534E]">
                        Tambah massal atau impor CSV/Excel, kirim undangan &amp; pengingat via WhatsApp, serta pantau rekap katering.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Button asChild variant="outline">
                        <Link href={route('invitations.check-in.index', invitation.id)}>
                            <QrCode className="size-4" strokeWidth={1.5} />
                            Check-in Hari-H
                        </Link>
                    </Button>
                    {canEdit && (
                        <Button asChild variant="outline">
                            <Link href={route('invitations.edit', invitation.id)}>
                                <ArrowLeft className="size-4" strokeWidth={1.5} />
                                Kembali ke Editor
                            </Link>
                        </Button>
                    )}
                </div>
            </div>

            {/* Detailed Summary Metrics (Fase 2) */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                <div className="rounded-sm border border-[#E5DFD5] bg-white p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Total Tamu</p>
                    <p className="mt-1 font-serif text-3xl font-semibold text-[#1C1917]">{stats.total_guests}</p>
                </div>
                <div className="rounded-sm border border-[#E5DFD5] bg-white p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Ditandai Terkirim</p>
                    <p className="mt-1 font-serif text-3xl font-semibold text-[#1C1917]">{stats.sent_count}</p>
                </div>
                <div className="rounded-sm border border-[#E5DFD5] bg-white p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Dibuka Tamu</p>
                    <p className="mt-1 font-serif text-3xl font-semibold text-[#7F2B2B]">{stats.opened_count}</p>
                </div>
                <div className="rounded-sm border border-[#E5DFD5] bg-white p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Belum Membalas</p>
                    <p className="mt-1 font-serif text-3xl font-semibold text-[#1C1917]">{stats.unreplied_count}</p>
                </div>
                <div className="rounded-sm border border-[#E5DFD5] bg-white p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Estimasi Katering</p>
                    <p className="mt-1 font-serif text-3xl font-semibold text-[#166534]">{stats.total_attending_people}</p>
                </div>
                <div className="rounded-sm border border-[#E5DFD5] bg-white p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Check-in Hari-H</p>
                    <p className="mt-1 font-serif text-3xl font-semibold text-[#1C1917]">{stats.checked_in_count}</p>
                </div>
            </div>

            {/* Bulk Add + CSV/Excel Import + WA Templates */}
            <div className="mt-8 grid gap-6 lg:grid-cols-12">
                <form onSubmit={handleBulkSubmit} className="space-y-4 rounded-sm border border-[#E5DFD5] bg-white p-5 lg:col-span-4">
                    <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">02 / Tempel Daftar Nama</p>
                        <p className="mt-1 text-xs text-[#57534E]">
                            Satu nama per baris. Bisa tambah WA setelah koma, contoh: <code className="font-mono">Budi, 08123456789</code>.
                        </p>
                    </div>

                    <div>
                        <Label htmlFor="raw_names" className="text-xs">
                            Daftar Nama Tamu
                        </Label>
                        <textarea
                            id="raw_names"
                            rows={5}
                            required
                            value={data.raw_names}
                            onChange={(e) => setData('raw_names', e.target.value)}
                            placeholder={'Bapak Arifin & Ibu Sari\nDimas Mahendra, 081234567890\nSinta Maharani'}
                            className="mt-1 w-full rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C1917] focus:border-[#7F2B2B] focus:outline-none"
                        />
                        {errors.raw_names && <p className="mt-1 text-xs text-[#B91C1C]">{errors.raw_names}</p>}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <Label htmlFor="group_name" className="text-xs">
                                Kelompok (Opsional)
                            </Label>
                            <Input
                                id="group_name"
                                value={data.group_name}
                                onChange={(e) => setData('group_name', e.target.value)}
                                placeholder="Teman Kuliah"
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <Label htmlFor="session_label" className="text-xs">
                                Jam Sesi (Opsional)
                            </Label>
                            <Input
                                id="session_label"
                                value={data.session_label}
                                onChange={(e) => setData('session_label', e.target.value)}
                                placeholder="Sesi 1 (11.00 WIB)"
                                className="mt-1"
                            />
                        </div>
                    </div>

                    <Button type="submit" disabled={processing} className="w-full">
                        <UserPlus className="size-4" strokeWidth={1.5} />
                        {processing ? 'Menambahkan...' : 'Tambahkan Tamu'}
                    </Button>
                </form>

                {/* Fase 2: Spreadsheet Import */}
                <form onSubmit={handleImportSubmit} className="flex flex-col justify-between space-y-4 rounded-sm border border-[#E5DFD5] bg-white p-5 lg:col-span-4">
                    <div className="space-y-4">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">
                                    <FileSpreadsheet className="size-3.5" strokeWidth={1.5} />
                                    03 / Impor CSV / Excel
                                </p>
                                <p className="mt-1 text-xs text-[#57534E]">
                                    Kolom yang dikenali otomatis: <strong>Nama</strong>, <strong>WhatsApp</strong>, <strong>Kelompok</strong>, dan <strong>Sesi</strong>.
                                </p>
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="guest_file" className="text-xs">
                                Pilih File (.csv / .xlsx, maks. 5MB)
                            </Label>
                            <input
                                ref={fileInputRef}
                                id="guest_file"
                                type="file"
                                accept=".csv,.tsv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                                onChange={(e) => importForm.setData('file', e.target.files?.[0] ?? null)}
                                className="mt-1 block w-full cursor-pointer rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1C1917] file:mr-3 file:rounded-sm file:border-0 file:bg-[#1C1917] file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-[#FAF8F5]"
                            />
                            {importForm.errors.file && <p className="mt-1 text-xs text-[#B91C1C]">{importForm.errors.file}</p>}
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <Label htmlFor="default_group" className="text-xs">
                                    Kelompok Default
                                </Label>
                                <Input
                                    id="default_group"
                                    value={importForm.data.default_group}
                                    onChange={(e) => importForm.setData('default_group', e.target.value)}
                                    placeholder="Jika kosong di file"
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="default_session" className="text-xs">
                                    Sesi Default
                                </Label>
                                <Input
                                    id="default_session"
                                    value={importForm.data.default_session}
                                    onChange={(e) => importForm.setData('default_session', e.target.value)}
                                    placeholder="Jika kosong di file"
                                    className="mt-1"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Button type="submit" disabled={importForm.processing || !importForm.data.file} className="w-full">
                            <Upload className="size-4" strokeWidth={1.5} />
                            {importForm.processing ? 'Mengimpor...' : 'Impor Daftar Tamu'}
                        </Button>
                        <Button asChild type="button" variant="outline" size="sm" className="w-full">
                            <a href={route('invitations.guests.template', invitation.id)}>
                                <Download className="size-3.5" strokeWidth={1.5} />
                                Unduh Contoh File CSV
                            </a>
                        </Button>
                    </div>
                </form>

                {/* WA Templates: Invite + Reminder */}
                <div className="space-y-3 rounded-sm border border-[#E5DFD5] bg-white p-5 lg:col-span-4">
                    <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">04 / Template Pesan WA</p>
                        <p className="mt-1 text-xs text-[#57534E]">
                            Gunakan <code className="font-mono">{'{nama}'}</code> dan <code className="font-mono">{'{link}'}</code>.
                        </p>
                    </div>

                    <div className="flex gap-1.5">
                        <button
                            type="button"
                            onClick={() => setTemplateTab('invite')}
                            className={`cursor-pointer rounded-sm border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] ${
                                templateTab === 'invite'
                                    ? 'border-[#1C1917] bg-[#1C1917] text-[#FAF8F5]'
                                    : 'border-[#E5DFD5] text-[#57534E]'
                            }`}
                        >
                            Undangan
                        </button>
                        <button
                            type="button"
                            onClick={() => setTemplateTab('reminder')}
                            className={`cursor-pointer rounded-sm border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] ${
                                templateTab === 'reminder'
                                    ? 'border-[#7F2B2B] bg-[#7F2B2B] text-[#FAF8F5]'
                                    : 'border-[#E5DFD5] text-[#57534E]'
                            }`}
                        >
                            Pengingat
                        </button>
                    </div>

                    {templateTab === 'invite' ? (
                        <textarea
                            rows={8}
                            value={waTemplate}
                            onChange={(e) => setWaTemplate(e.target.value)}
                            className="w-full rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-2 text-xs leading-relaxed text-[#1C1917] focus:border-[#7F2B2B] focus:outline-none"
                        />
                    ) : (
                        <textarea
                            rows={8}
                            value={waReminderTemplate}
                            onChange={(e) => setWaReminderTemplate(e.target.value)}
                            className="w-full rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-2 text-xs leading-relaxed text-[#1C1917] focus:border-[#7F2B2B] focus:outline-none"
                        />
                    )}
                </div>
            </div>

            {/* Guest List */}
            <section className="mt-8 rounded-sm border border-[#E5DFD5] bg-white">
                <div className="space-y-3 border-b border-[#E5DFD5] px-5 py-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">
                            05 / Daftar Tamu Personal ({filteredGuests.length})
                        </p>

                        <div className="relative w-full sm:w-64">
                            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#57534E]" strokeWidth={1.5} />
                            <Input
                                value={guestSearch}
                                onChange={(e) => setGuestSearch(e.target.value)}
                                placeholder="Cari nama, WA, kelompok..."
                                className="h-8 pl-8 text-xs"
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                        {[
                            { key: 'all', label: `Semua (${stats.total_guests})` },
                            { key: 'unsent', label: `Belum Terkirim (${stats.unsent_count})` },
                            { key: 'unreplied', label: `Belum Membalas (${stats.unreplied_count})` },
                            { key: 'replied', label: `Sudah RSVP (${stats.total_guests - stats.unreplied_count})` },
                            { key: 'checked_in', label: `Sudah Check-in (${stats.checked_in_count})` },
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setGuestFilter(tab.key as typeof guestFilter)}
                                className={`cursor-pointer rounded-sm border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] ${
                                    guestFilter === tab.key
                                        ? 'border-[#1C1917] bg-[#1C1917] text-[#FAF8F5]'
                                        : 'border-[#E5DFD5] text-[#57534E]'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {filteredGuests.length === 0 ? (
                    <div className="p-8 text-center text-sm text-[#57534E]">
                        {guests.length === 0
                            ? 'Belum ada tamu terdaftar. Tambahkan nama tamu atau impor CSV/Excel di atas.'
                            : 'Tidak ada tamu yang sesuai dengan filter atau pencarian.'}
                    </div>
                ) : (
                    <div className="divide-y divide-[#E5DFD5]">
                        {filteredGuests.map((guest) => {
                            const isDuplicate = duplicateNames.has(guest.name.trim().toLowerCase());
                            const hasReplied = Boolean(guest.rsvp);

                            return (
                                <div key={guest.id} className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-sm font-semibold text-[#1C1917]">{guest.name}</span>
                                            {isDuplicate && <Badge variant="destructive">Nama Ganda</Badge>}
                                            {guest.group_name && <Badge variant="secondary">{guest.group_name}</Badge>}
                                            {guest.session_label && <Badge variant="outline">{guest.session_label}</Badge>}
                                            {guest.sent_at && <Badge variant="outline">Ditandai Terkirim</Badge>}
                                            {guest.opened_at && <Badge variant="published">Sudah Dibuka</Badge>}
                                            {guest.checked_in_at && <Badge variant="published">Sudah Check-in</Badge>}
                                            {guest.rsvp && (
                                                <Badge variant="burgundy">
                                                    RSVP: {guest.rsvp.status.replace('_', ' ')} ({guest.rsvp.guest_count})
                                                </Badge>
                                            )}
                                        </div>
                                        <p className="mt-1 font-mono text-[11px] text-[#57534E]">
                                            /u/{invitation.slug}?g={guest.token}
                                            {guest.phone ? ` · ${guest.phone}` : ''}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <Button type="button" size="sm" variant="outline" onClick={() => void handleCopyLink(guest)}>
                                            {copiedGuestId === guest.id ? <Check className="size-3.5 text-[#166534]" /> : <Copy className="size-3.5" />}
                                            {copiedGuestId === guest.id ? 'Tersalin' : 'Salin Link'}
                                        </Button>

                                        {!hasReplied && guest.sent_at && (
                                            <Button type="button" size="sm" variant="outline" onClick={() => void handleSendWhatsApp(guest, true)}>
                                                <BellRing className="size-3.5 text-[#7F2B2B]" strokeWidth={1.5} />
                                                Ingatkan via WA
                                            </Button>
                                        )}

                                        <Button type="button" size="sm" onClick={() => void handleSendWhatsApp(guest, false)}>
                                            <MessageCircle className="size-3.5" strokeWidth={1.5} />
                                            Kirim via WA
                                        </Button>

                                        <Button
                                            type="button"
                                            size="icon"
                                            variant="ghost"
                                            aria-label="Hapus tamu"
                                            onClick={() => handleDeleteGuest(guest)}
                                            className="text-[#57534E] hover:bg-[#B91C1C]/10 hover:text-[#B91C1C]"
                                        >
                                            <Trash2 className="size-4" strokeWidth={1.5} />
                                        </Button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* RSVP Recap */}
            <section className="mt-8 rounded-sm border border-[#E5DFD5] bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DFD5] px-5 py-4">
                    <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">06 / Rekap RSVP &amp; Ucapan</p>
                        <p className="mt-0.5 text-xs text-[#57534E]">
                            Hadir: {stats.hadir_count} ({stats.total_attending_people} orang) · Tidak Hadir: {stats.tidak_hadir_count} · Ragu:{' '}
                            {stats.ragu_count}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                        {[
                            { key: 'all', label: 'Semua' },
                            { key: 'hadir', label: 'Hadir' },
                            { key: 'ragu', label: 'Ragu' },
                            { key: 'tidak_hadir', label: 'Tidak Hadir' },
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setRsvpFilter(tab.key as typeof rsvpFilter)}
                                className={`cursor-pointer rounded-sm border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] ${
                                    rsvpFilter === tab.key
                                        ? 'border-[#1C1917] bg-[#1C1917] text-[#FAF8F5]'
                                        : 'border-[#E5DFD5] text-[#57534E]'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {filteredRsvps.length === 0 ? (
                    <div className="p-8 text-center text-sm text-[#57534E]">Belum ada data RSVP pada filter ini.</div>
                ) : (
                    <div className="divide-y divide-[#E5DFD5]">
                        {filteredRsvps.map((rsvp) => (
                            <div key={rsvp.id} className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-sm font-semibold text-[#1C1917]">{rsvp.guest_name}</span>
                                        <Badge variant={rsvp.status === 'hadir' ? 'published' : 'secondary'}>
                                            {rsvp.status === 'hadir'
                                                ? `Hadir (${rsvp.guest_count} org)`
                                                : rsvp.status === 'ragu'
                                                  ? 'Masih Ragu'
                                                  : 'Tidak Hadir'}
                                        </Badge>
                                        {rsvp.is_hidden && <Badge variant="destructive">Disembunyikan</Badge>}
                                    </div>
                                    {rsvp.message && <p className="mt-1.5 text-xs leading-relaxed text-[#57534E]">{rsvp.message}</p>}
                                </div>

                                <Button type="button" size="sm" variant="outline" onClick={() => handleToggleRsvpHidden(rsvp)}>
                                    {rsvp.is_hidden ? (
                                        <>
                                            <Eye className="size-3.5" strokeWidth={1.5} />
                                            Tampilkan
                                        </>
                                    ) : (
                                        <>
                                            <EyeOff className="size-3.5" strokeWidth={1.5} />
                                            Sembunyikan
                                        </>
                                    )}
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </AppLayout>
    );
}

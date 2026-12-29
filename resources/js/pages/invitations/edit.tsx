import AppLogo from '@/components/app-logo';
import { TemplateRenderer } from '@/components/templates/TemplateRenderer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EVENT_TYPE_LIST, getEventTypeConfig } from '@/lib/event-types';
import { GREETING_PRESETS, getCsrfHeaders } from '@/lib/greeting-presets';
import { FONT_PRESETS, PALETTE_PRESETS } from '@/lib/invitation-themes';
import { filterTracksByCategory, MUSIC_CATEGORIES, type MusicCategoryKey } from '@/lib/music-categories';
import type { SharedData } from '@/types';
import type { EventItem, EventTypeKey, GiftAccount, InvitationData, MusicTrackItem, SectionsVisibility, TemplateItem, ThemeFontKey, ThemePaletteKey } from '@/types/invitation';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    Check,
    CheckCircle2,
    Copy,
    CopyPlus,
    ExternalLink,
    Eye,
    FileDown,
    FileText,
    Globe,
    Loader2,
    Lock,
    Monitor,
    Music,
    Pause,
    Play,
    Plus,
    Share2,
    Smartphone,
    Trash2,
    Upload,
    Users,
    X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

interface EditInvitationProps {
    invitation: InvitationData;
    templates: TemplateItem[];
    musicTracks?: MusicTrackItem[];
    canHideWatermark?: boolean;
    ownerPlan?: string;
    canUseVendorFeatures?: boolean;
}

type EditorTabKey = 'tampilan' | 'mempelai' | 'acara' | 'galeri' | 'hadiah' | 'publikasi';

const TABS: { key: EditorTabKey; index: string; label: string }[] = [
    { key: 'tampilan', index: '01', label: 'Tampilan' },
    { key: 'mempelai', index: '02', label: 'Mempelai' },
    { key: 'acara', index: '03', label: 'Acara' },
    { key: 'galeri', index: '04', label: 'Galeri & Musik' },
    { key: 'hadiah', index: '05', label: 'Hadiah' },
    { key: 'publikasi', index: '06', label: 'Link & Tayangkan' },
];

const VISIBILITY_ITEMS: { key: keyof SectionsVisibility; label: string; hint: string }[] = [
    { key: 'couple_photos', label: 'Foto Mempelai', hint: 'Tampilkan potret mempelai pria & wanita.' },
    { key: 'quote', label: 'Kutipan / Doa', hint: 'Ayat suci atau kutipan romantis pembuka.' },
    { key: 'countdown', label: 'Hitung Mundur', hint: 'Timer menuju hari acara (otomatis statis di PDF).' },
    { key: 'gallery', label: 'Galeri Foto', hint: 'Kumpulan hingga 6 foto pre-wedding / momen.' },
    { key: 'gift', label: 'Hadiah & Amplop', hint: 'Rekening, QRIS, dan alamat kirim kado.' },
    { key: 'rsvp', label: 'RSVP & Ucapan', hint: 'Form konfirmasi tamu di undangan web.' },
];

const PATCHABLE_TEXT_FIELDS = new Set<keyof InvitationData>([
    'template_id',
    'event_type',
    'slug',
    'status',
    'theme_palette',
    'custom_accent_color',
    'custom_background_color',
    'theme_font',
    'sections_visibility',
    'groom_name',
    'groom_nickname',
    'groom_parents',
    'bride_name',
    'bride_nickname',
    'bride_parents',
    'opening_greeting',
    'quote',
    'closing_text',
    'events',
    'music_enabled',
    'music_title',
    'gift_accounts',
    'gift_address',
    'hide_watermark',
    'client_name',
]);

export default function EditInvitation({
    invitation: initialInvitation,
    templates,
    musicTracks = [],
    canHideWatermark = false,
    ownerPlan = 'Gratis',
    canUseVendorFeatures = false,
}: EditInvitationProps) {
    const { activePlan } = usePage<SharedData>().props;
    const planLimits = activePlan?.limits;

    const [invitation, setInvitation] = useState<InvitationData>(initialInvitation);
    const eventConfig = getEventTypeConfig(invitation.event_type);
    const [copiedReviewLink, setCopiedReviewLink] = useState(false);
    const [requestingApproval, setRequestingApproval] = useState(false);
    const [playingLibraryPath, setPlayingLibraryPath] = useState<string | null>(null);
    const [musicCategory, setMusicCategory] = useState<MusicCategoryKey>('all');
    const libraryAudioRef = useRef<HTMLAudioElement | null>(null);
    const filteredMusicTracks = useMemo(
        () => filterTracksByCategory(musicTracks, musicCategory),
        [musicTracks, musicCategory],
    );
    const [activeTab, setActiveTab] = useState<EditorTabKey>('tampilan');
    const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('mobile');
    const [previewMode, setPreviewMode] = useState<'animated' | 'static'>('animated');
    const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);

    const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
    const [saveMessage, setSaveMessage] = useState<string>('Semua perubahan tersimpan');
    const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [uploadingKey, setUploadingKey] = useState<string | null>(null);
    const [slugCheck, setSlugCheck] = useState<{ checking: boolean; available: boolean | null; message: string }>({
        checking: false,
        available: null,
        message: '',
    });
    const [copiedLink, setCopiedLink] = useState(false);

    const dirtyFieldsRef = useRef<Set<keyof InvitationData>>(new Set());
    const latestInvitationRef = useRef<InvitationData>(initialInvitation);
    const debounceTimerRef = useRef<number | null>(null);

    const showToast = useCallback((type: 'success' | 'error', text: string) => {
        setToast({ type, text });
        window.setTimeout(() => {
            setToast((current) => (current?.text === text ? null : current));
        }, 3500);
    }, []);

    const flushAutoSave = useCallback(async () => {
        if (dirtyFieldsRef.current.size === 0) return;

        const fieldsToSend = Array.from(dirtyFieldsRef.current);
        const payload: Record<string, unknown> = {};
        const snapshot = latestInvitationRef.current;

        for (const field of fieldsToSend) {
            if (PATCHABLE_TEXT_FIELDS.has(field)) {
                payload[field] = snapshot[field];
            }
        }

        if (Object.keys(payload).length === 0) {
            dirtyFieldsRef.current.clear();
            return;
        }

        dirtyFieldsRef.current.clear();
        setSaveState('saving');
        setSaveMessage('Menyimpan...');

        try {
            const response = await fetch(route('invitations.update', snapshot.id), {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    ...getCsrfHeaders(),
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                const firstError = errData?.errors ? (Object.values(errData.errors)[0] as string[])?.[0] : errData?.message;
                setSaveState('error');
                setSaveMessage(firstError || 'Gagal menyimpan');
                showToast('error', firstError || 'Periksa kembali isian Anda.');
                return;
            }

            const result = await response.json();
            if (result.invitation) {
                setInvitation((prev) => ({
                    ...prev,
                    template: result.invitation.template ?? prev.template,
                    published_at: result.invitation.published_at ?? prev.published_at,
                    updated_at: result.invitation.updated_at ?? prev.updated_at,
                }));
            }

            const timeLabel = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' }).format(new Date());
            setSaveState('saved');
            setSaveMessage(`Tersimpan · ${timeLabel}`);
        } catch {
            setSaveState('error');
            setSaveMessage('Gagal menyimpan');
            showToast('error', 'Koneksi terputus saat menyimpan perubahan.');
        }
    }, [showToast]);

    const updateFields = useCallback(
        (partial: Partial<InvitationData>, immediate = false) => {
            setInvitation((prev) => {
                const next = { ...prev, ...partial };
                latestInvitationRef.current = next;
                return next;
            });

            (Object.keys(partial) as (keyof InvitationData)[]).forEach((key) => {
                if (PATCHABLE_TEXT_FIELDS.has(key)) {
                    dirtyFieldsRef.current.add(key);
                }
            });

            setSaveState('idle');
            setSaveMessage('Menunggu penyimpanan...');

            if (debounceTimerRef.current) {
                window.clearTimeout(debounceTimerRef.current);
            }

            if (immediate) {
                void flushAutoSave();
            } else {
                debounceTimerRef.current = window.setTimeout(() => {
                    void flushAutoSave();
                }, 1500);
            }
        },
        [flushAutoSave],
    );

    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (dirtyFieldsRef.current.size > 0 || saveState === 'saving') {
                e.preventDefault();
                e.returnValue = '';
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
            if (debounceTimerRef.current) {
                window.clearTimeout(debounceTimerRef.current);
            }
        };
    }, [saveState]);

    // Readiness progress calculation (6 steps)
    const readiness = useMemo(() => {
        const checks = [
            { label: 'Data mempelai', ready: Boolean(invitation.groom_name.trim() && invitation.bride_name.trim()) },
            { label: 'Salam & kutipan', ready: Boolean(invitation.opening_greeting?.trim()) },
            {
                label: 'Jadwal acara',
                ready: invitation.events.length > 0 && Boolean(invitation.events[0]?.venue_name?.trim() && invitation.events[0]?.date),
            },
            {
                label: 'Foto / galeri',
                ready: Boolean(invitation.cover_photo || invitation.groom_photo || invitation.bride_photo || (invitation.gallery?.length ?? 0) > 0),
            },
            {
                label: 'Hadiah / opsional',
                ready:
                    !invitation.sections_visibility.gift ||
                    (invitation.gift_accounts?.length ?? 0) > 0 ||
                    Boolean(invitation.qris_path) ||
                    Boolean(invitation.gift_address?.trim()),
            },
            { label: 'Alamat link', ready: invitation.slug.trim().length >= 3 },
        ];
        const done = checks.filter((c) => c.ready).length;
        return { done, total: checks.length, checks };
    }, [invitation]);

    // Section click-to-edit mapping from preview
    const handleSelectSectionFromPreview = (sectionKey: string) => {
        const map: Record<string, EditorTabKey> = {
            couple: 'mempelai',
            quote: 'mempelai',
            events: 'acara',
            gallery: 'galeri',
            gift: 'hadiah',
            rsvp: 'tampilan',
        };
        const target = map[sectionKey];
        if (target) {
            setActiveTab(target);
        }
    };

    // Media upload handlers (separate endpoints from text auto-save)
    const handleImageUpload = async (type: 'groom_photo' | 'bride_photo' | 'cover_photo' | 'gallery' | 'qris_path', file: File) => {
        setUploadingKey(type);
        const formData = new FormData();
        formData.append('type', type);
        formData.append('file', file);

        try {
            const response = await fetch(route('invitations.media.image.upload', invitation.id), {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    ...getCsrfHeaders(),
                },
                body: formData,
            });

            const result = await response.json();
            if (!response.ok) {
                const msg = result?.errors?.file?.[0] || result?.message || 'Gagal mengunggah foto.';
                showToast('error', msg);
                return;
            }

            setInvitation((prev) => {
                const next =
                    type === 'gallery'
                        ? { ...prev, gallery: result.gallery }
                        : { ...prev, [type]: result.url };
                latestInvitationRef.current = next;
                return next;
            });
            showToast('success', result.message || 'Foto berhasil diunggah.');
        } catch {
            showToast('error', 'Terjadi kendala saat mengunggah foto.');
        } finally {
            setUploadingKey(null);
        }
    };

    const handleImageDelete = async (type: 'groom_photo' | 'bride_photo' | 'cover_photo' | 'gallery' | 'qris_path', url?: string) => {
        setUploadingKey(`delete-${type}`);
        try {
            const response = await fetch(route('invitations.media.image.delete', invitation.id), {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    ...getCsrfHeaders(),
                },
                body: JSON.stringify({ type, url }),
            });

            const result = await response.json();
            if (!response.ok) {
                showToast('error', result?.message || 'Gagal menghapus foto.');
                return;
            }

            setInvitation((prev) => {
                const next =
                    type === 'gallery'
                        ? { ...prev, gallery: result.gallery }
                        : { ...prev, [type]: null };
                latestInvitationRef.current = next;
                return next;
            });
            showToast('success', result.message || 'Foto dihapus.');
        } catch {
            showToast('error', 'Gagal menghapus foto.');
        } finally {
            setUploadingKey(null);
        }
    };

    const handleAudioUpload = async (file: File) => {
        setUploadingKey('audio');
        const formData = new FormData();
        formData.append('file', file);
        if (invitation.music_title) {
            formData.append('music_title', invitation.music_title);
        }

        try {
            const response = await fetch(route('invitations.media.audio.upload', invitation.id), {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    ...getCsrfHeaders(),
                },
                body: formData,
            });
            const result = await response.json();

            if (!response.ok) {
                const msg = result?.errors?.file?.[0] || result?.message || 'Gagal mengunggah MP3.';
                showToast('error', msg);
                return;
            }

            setInvitation((prev) => {
                const next = {
                    ...prev,
                    music_path: result.music_path,
                    music_title: result.music_title,
                    music_enabled: true,
                };
                latestInvitationRef.current = next;
                return next;
            });
            showToast('success', result.message || 'Musik berhasil diunggah.');
        } catch {
            showToast('error', 'Terjadi kendala saat mengunggah musik.');
        } finally {
            setUploadingKey(null);
        }
    };

    const handleAudioDelete = async () => {
        setUploadingKey('delete-audio');
        try {
            const response = await fetch(route('invitations.media.audio.delete', invitation.id), {
                method: 'DELETE',
                headers: {
                    Accept: 'application/json',
                    ...getCsrfHeaders(),
                },
            });
            const result = await response.json();
            if (!response.ok) {
                showToast('error', 'Gagal menghapus musik.');
                return;
            }

            setInvitation((prev) => {
                const next = {
                    ...prev,
                    music_path: null,
                    music_title: null,
                    music_enabled: false,
                };
                latestInvitationRef.current = next;
                return next;
            });
            showToast('success', 'Musik berhasil dihapus.');
        } catch {
            showToast('error', 'Gagal menghapus musik.');
        } finally {
            setUploadingKey(null);
        }
    };

    const handleSelectLibraryTrack = async (track: MusicTrackItem) => {
        setUploadingKey(`library-${track.id}`);
        try {
            const response = await fetch(route('invitations.media.audio.library', invitation.id), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    ...getCsrfHeaders(),
                },
                body: JSON.stringify({ music_track_id: track.id }),
            });
            const result = await response.json();
            if (!response.ok) {
                showToast('error', result.message || 'Gagal memilih lagu dari pustaka.');
                return;
            }
            setInvitation((prev) => {
                const next = {
                    ...prev,
                    music_path: result.music_path,
                    music_title: result.music_title,
                    music_enabled: true,
                };
                latestInvitationRef.current = next;
                return next;
            });
            showToast('success', result.message || 'Lagu dari pustaka berhasil dipilih.');
        } catch {
            showToast('error', 'Gagal memilih lagu dari pustaka.');
        } finally {
            setUploadingKey(null);
        }
    };

    const handlePreviewLibraryTrack = (track: MusicTrackItem) => {
        const audio = libraryAudioRef.current;
        if (!audio) return;
        if (playingLibraryPath === track.path) {
            audio.pause();
            setPlayingLibraryPath(null);
            return;
        }
        audio.src = track.path;
        audio
            .play()
            .then(() => setPlayingLibraryPath(track.path))
            .catch(() => setPlayingLibraryPath(null));
    };

    const handleRequestClientApproval = () => {
        setRequestingApproval(true);
        router.post(
            route('invitations.client-approval.request', invitation.id),
            { client_name: invitation.client_name ?? '' },
            {
                preserveScroll: true,
                onSuccess: () => {
                    showToast('success', 'Tautan persetujuan klien berhasil dibuat.');
                    router.reload({ only: ['invitation'] });
                },
                onFinish: () => setRequestingApproval(false),
            },
        );
    };

    const handleCopyReviewLink = async () => {
        if (!invitation.client_review_token) return;
        const url = `${window.location.origin}/review/${invitation.client_review_token}`;
        try {
            await navigator.clipboard.writeText(url);
            setCopiedReviewLink(true);
            window.setTimeout(() => setCopiedReviewLink(false), 2000);
        } catch {
            // ignore clipboard failure
        }
    };

    // Slug availability checker
    const handleCheckSlug = async (candidateSlug: string) => {
        setSlugCheck({ checking: true, available: null, message: 'Memeriksa ketersediaan...' });
        try {
            const url = `${route('invitations.check-slug', invitation.id)}?slug=${encodeURIComponent(candidateSlug)}`;
            const response = await fetch(url, { headers: { Accept: 'application/json' } });
            const result = await response.json();
            setSlugCheck({
                checking: false,
                available: Boolean(result.available),
                message: result.message ?? '',
            });
            if (result.normalized && result.normalized !== candidateSlug) {
                updateFields({ slug: result.normalized });
            }
        } catch {
            setSlugCheck({ checking: false, available: null, message: '' });
        }
    };

    // Events helpers
    const updateEventItem = (index: number, patch: Partial<EventItem>) => {
        const nextEvents = invitation.events.map((item, idx) => (idx === index ? { ...item, ...patch } : item));
        updateFields({ events: nextEvents });
    };

    const addEvent = () => {
        if (invitation.events.length >= 3) return;
        const nextIndex = invitation.events.length + 1;
        const newEvent: EventItem = {
            id: `acara-${Date.now()}`,
            title: nextIndex === 3 ? 'Ngunduh Mantu' : `Acara ${nextIndex}`,
            date: invitation.events[0]?.date ?? new Date().toISOString().slice(0, 10),
            start_time: '15:00',
            end_time: '17:00',
            timezone: invitation.events[0]?.timezone ?? 'Asia/Jakarta',
            venue_name: '',
            address: '',
            maps_url: '',
        };
        updateFields({ events: [...invitation.events, newEvent] }, true);
    };

    const removeEvent = (index: number) => {
        if (invitation.events.length <= 1) return;
        updateFields({ events: invitation.events.filter((_, idx) => idx !== index) }, true);
    };

    // Gift account helpers
    const updateGiftAccount = (index: number, patch: Partial<GiftAccount>) => {
        const current = invitation.gift_accounts ?? [];
        const updated = current.map((acc, idx) => (idx === index ? { ...acc, ...patch } : acc));
        updateFields({ gift_accounts: updated });
    };

    const addGiftAccount = () => {
        const current = invitation.gift_accounts ?? [];
        if (current.length >= 5) return;
        updateFields({ gift_accounts: [...current, { bank: '', account_number: '', account_name: '' }] }, true);
    };

    const removeGiftAccount = (index: number) => {
        const current = invitation.gift_accounts ?? [];
        updateFields({ gift_accounts: current.filter((_, idx) => idx !== index) }, true);
    };

    const handleCopyPublicLink = async () => {
        try {
            await navigator.clipboard.writeText(`${window.location.origin}/u/${invitation.slug}`);
            setCopiedLink(true);
            window.setTimeout(() => setCopiedLink(false), 2000);
        } catch {
            // ignored
        }
    };

    const isPublished = invitation.status === 'published';

    return (
        <>
            <Head title={`Edit: ${invitation.groom_nickname} & ${invitation.bride_nickname}`} />

            <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1C1917] lg:h-screen lg:overflow-hidden">
                {/* Editor Top Bar */}
                <header className="z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DFD5] bg-white px-4 py-2.5 sm:px-6">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('dashboard')}
                            className="inline-flex items-center gap-1.5 rounded-sm border border-[#E5DFD5] px-2.5 py-1.5 text-xs font-medium text-[#57534E] hover:bg-[#F2EDE4] hover:text-[#1C1917]"
                        >
                            <ArrowLeft className="size-3.5" strokeWidth={1.5} />
                            <span className="hidden sm:inline">Dashboard</span>
                        </Link>
                        <div className="hidden sm:block">
                            <AppLogo />
                        </div>
                        <div className="border-l border-[#E5DFD5] pl-3">
                            <p className="font-serif text-lg font-semibold leading-tight text-[#1C1917]">
                                {invitation.groom_nickname} &amp; {invitation.bride_nickname}
                            </p>
                            <div className="flex items-center gap-2 text-[11px] text-[#57534E]">
                                <span className="font-mono uppercase tracking-[0.1em] text-[#7F2B2B]">
                                    {readiness.done} dari {readiness.total} bagian siap
                                </span>
                                <span>·</span>
                                <span className="inline-flex items-center gap-1">
                                    {saveState === 'saving' && <Loader2 className="size-3 animate-spin" />}
                                    {saveState === 'saved' && <CheckCircle2 className="size-3 text-[#166534]" />}
                                    {saveState === 'error' && <AlertCircle className="size-3 text-[#B91C1C]" />}
                                    {saveMessage}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Badge variant={isPublished ? 'published' : 'secondary'}>
                            {isPublished ? 'Sudah Tayang' : 'Belum Tayang'}
                        </Badge>
                        <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
                            <Link href={route('invitations.guests.index', invitation.id)}>
                                <Users className="size-3.5" strokeWidth={1.5} />
                                Kelola Tamu
                            </Link>
                        </Button>
                        <Button asChild size="sm" variant="outline" className="hidden md:inline-flex">
                            <a href={route('public.invitation.show', invitation.slug)} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="size-3.5" strokeWidth={1.5} />
                                Buka Link
                            </a>
                        </Button>
                    </div>
                </header>

                {/* Toast */}
                {toast && (
                    <div
                        className={`fixed top-16 right-4 z-50 rounded-sm border px-4 py-2.5 text-xs font-medium ${
                            toast.type === 'success'
                                ? 'border-[#166534]/40 bg-white text-[#166534]'
                                : 'border-[#B91C1C]/40 bg-white text-[#B91C1C]'
                        }`}
                    >
                        {toast.text}
                    </div>
                )}

                {/* Main Split-Screen Workspace */}
                <div className="flex flex-1 flex-col lg:min-h-0 lg:flex-row">
                    {/* Left Panel (45% on desktop) */}
                    <section className="flex w-full flex-col border-r border-[#E5DFD5] bg-white lg:w-[45%] lg:min-h-0">
                        {/* Numbered Magazine Tabs */}
                        <div className="flex overflow-x-auto border-b border-[#E5DFD5] bg-[#FAF8F5] px-2">
                            {TABS.map((tab) => {
                                const active = activeTab === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`shrink-0 cursor-pointer border-b-2 px-3 py-3 text-left transition-colors ${
                                            active ? 'border-[#7F2B2B] bg-white text-[#1C1917]' : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                                        }`}
                                    >
                                        <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#7F2B2B]">{tab.index}</span>
                                        <span className="text-xs font-medium">{tab.label}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Tab Content Area */}
                        <div className="flex-1 overflow-y-auto p-5 pb-24 sm:p-6 lg:pb-8">
                            {activeTab === 'tampilan' && (
                                <div className="space-y-7">
                                    {/* Event Type Selector */}
                                    <div>
                                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">01 / Jenis Acara</p>
                                        <p className="mt-1 text-xs text-[#57534E]">
                                            Label formulir &amp; judul undangan otomatis menyesuaikan jenis acara.
                                        </p>
                                        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                                            {EVENT_TYPE_LIST.map((ev) => {
                                                const active = invitation.event_type === ev.key;
                                                return (
                                                    <button
                                                        key={ev.key}
                                                        type="button"
                                                        onClick={() => updateFields({ event_type: ev.key as EventTypeKey }, true)}
                                                        className={`cursor-pointer rounded-sm border px-3 py-2 text-left text-xs font-medium transition-colors ${
                                                            active
                                                                ? 'border-[#7F2B2B] bg-[#FAF8F5] text-[#1C1917]'
                                                                : 'border-[#E5DFD5] bg-white text-[#57534E] hover:bg-[#FAF8F5]'
                                                        }`}
                                                    >
                                                        {ev.label}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Template Picker */}
                                    <div className="border-t border-[#E5DFD5] pt-6">
                                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">01A / Pilihan Templat</p>
                                        <p className="mt-1 text-xs text-[#57534E]">
                                            Ganti templat kapan saja tanpa kehilangan teks, foto, atau musik Anda.
                                        </p>
                                        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                            {templates.map((tpl) => {
                                                const selected = invitation.template_id === tpl.id;
                                                return (
                                                    <button
                                                        key={tpl.id}
                                                        type="button"
                                                        onClick={() => updateFields({ template_id: tpl.id, template: tpl }, true)}
                                                        className={`cursor-pointer rounded-sm border p-3 text-left transition-colors ${
                                                            selected ? 'border-[#7F2B2B] bg-[#FAF8F5]' : 'border-[#E5DFD5] bg-white hover:bg-[#FAF8F5]'
                                                        }`}
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <span className="font-serif text-lg font-semibold text-[#1C1917]">{tpl.name}</span>
                                                            {selected && <Check className="size-4 text-[#7F2B2B]" strokeWidth={1.5} />}
                                                        </div>
                                                        <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#57534E]">
                                                            {tpl.category}
                                                        </p>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Color Palette Presets */}
                                    <div className="border-t border-[#E5DFD5] pt-6">
                                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">01B / Palet Warna</p>
                                        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                                            <button
                                                type="button"
                                                onClick={() => updateFields({ theme_palette: 'template_default' }, true)}
                                                className={`cursor-pointer rounded-sm border p-2.5 text-left text-xs ${
                                                    invitation.theme_palette === 'template_default'
                                                        ? 'border-[#7F2B2B] bg-[#FAF8F5] font-medium'
                                                        : 'border-[#E5DFD5] hover:bg-[#FAF8F5]'
                                                }`}
                                            >
                                                <span className="block text-[#1C1917]">Bawaan Templat</span>
                                                <span className="text-[11px] text-[#57534E]">Rekomendasi desainer</span>
                                            </button>

                                            {Object.values(PALETTE_PRESETS).map((palette) => {
                                                const active = invitation.theme_palette === palette.key;
                                                return (
                                                    <button
                                                        key={palette.key}
                                                        type="button"
                                                        onClick={() => updateFields({ theme_palette: palette.key }, true)}
                                                        className={`cursor-pointer rounded-sm border p-2.5 text-left text-xs ${
                                                            active
                                                                ? 'border-[#7F2B2B] bg-[#FAF8F5] font-medium'
                                                                : 'border-[#E5DFD5] hover:bg-[#FAF8F5]'
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <span
                                                                className="size-3.5 shrink-0 rounded-full border border-[#1C1917]/20"
                                                                style={{ backgroundColor: palette.accent }}
                                                            />
                                                            <span className="text-[#1C1917]">{palette.label}</span>
                                                        </div>
                                                        <span className="mt-0.5 block text-[11px] text-[#57534E]">{palette.description}</span>
                                                    </button>
                                                );
                                            })}

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    updateFields(
                                                        {
                                                            theme_palette: 'custom',
                                                            custom_accent_color: invitation.custom_accent_color || '#7F2B2B',
                                                            custom_background_color: invitation.custom_background_color || '#FAF8F5',
                                                        },
                                                        true,
                                                    )
                                                }
                                                className={`cursor-pointer rounded-sm border p-2.5 text-left text-xs ${
                                                    invitation.theme_palette === 'custom'
                                                        ? 'border-[#7F2B2B] bg-[#FAF8F5] font-medium'
                                                        : 'border-[#E5DFD5] hover:bg-[#FAF8F5]'
                                                }`}
                                            >
                                                <span className="block text-[#1C1917]">Warna Sendiri</span>
                                                <span className="text-[11px] text-[#57534E]">Pilih warna background &amp; aksen</span>
                                            </button>
                                        </div>

                                        {invitation.theme_palette === 'custom' && (
                                            <div className="mt-3 grid gap-3 rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-3 sm:grid-cols-2">
                                                <div className="flex items-center gap-3">
                                                    <input
                                                        type="color"
                                                        aria-label="Pilih warna background kustom"
                                                        value={invitation.custom_background_color || '#FAF8F5'}
                                                        onChange={(e) => updateFields({ custom_background_color: e.target.value }, true)}
                                                        className="h-9 w-12 cursor-pointer rounded-sm border border-[#E5DFD5] bg-white p-0.5"
                                                    />
                                                    <div className="min-w-0 flex-1">
                                                        <Label htmlFor="custom_background_color" className="text-xs">Warna Background (#RRGGBB)</Label>
                                                        <Input
                                                            id="custom_background_color"
                                                            value={invitation.custom_background_color || '#FAF8F5'}
                                                            onChange={(e) => updateFields({ custom_background_color: e.target.value })}
                                                            placeholder="#FAF8F5"
                                                            className="mt-1 h-8 font-mono text-xs"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <input
                                                        type="color"
                                                        aria-label="Pilih warna aksen kustom"
                                                        value={invitation.custom_accent_color || '#7F2B2B'}
                                                        onChange={(e) => updateFields({ custom_accent_color: e.target.value }, true)}
                                                        className="h-9 w-12 cursor-pointer rounded-sm border border-[#E5DFD5] bg-white p-0.5"
                                                    />
                                                    <div className="min-w-0 flex-1">
                                                        <Label htmlFor="custom_accent_color" className="text-xs">Warna Aksen (#RRGGBB)</Label>
                                                        <Input
                                                            id="custom_accent_color"
                                                            value={invitation.custom_accent_color || '#7F2B2B'}
                                                            onChange={(e) => updateFields({ custom_accent_color: e.target.value })}
                                                            placeholder="#7F2B2B"
                                                            className="mt-1 h-8 font-mono text-xs"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Font Presets */}
                                    <div className="border-t border-[#E5DFD5] pt-6">
                                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">01C / Gaya Huruf</p>
                                        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                            <button
                                                type="button"
                                                onClick={() => updateFields({ theme_font: 'template_default' }, true)}
                                                className={`cursor-pointer rounded-sm border p-3 text-left ${
                                                    invitation.theme_font === 'template_default'
                                                        ? 'border-[#7F2B2B] bg-[#FAF8F5]'
                                                        : 'border-[#E5DFD5] hover:bg-[#FAF8F5]'
                                                }`}
                                            >
                                                <span className="block text-xs font-medium text-[#1C1917]">Bawaan Templat</span>
                                                <span className="text-[11px] text-[#57534E]">Otomatis mengikuti templat</span>
                                            </button>

                                            {Object.values(FONT_PRESETS).map((font) => {
                                                const active = invitation.theme_font === font.key;
                                                return (
                                                    <button
                                                        key={font.key}
                                                        type="button"
                                                        onClick={() => updateFields({ theme_font: font.key as ThemeFontKey }, true)}
                                                        className={`cursor-pointer rounded-sm border p-3 text-left ${
                                                            active ? 'border-[#7F2B2B] bg-[#FAF8F5]' : 'border-[#E5DFD5] hover:bg-[#FAF8F5]'
                                                        }`}
                                                    >
                                                        <span className="block text-lg font-semibold text-[#1C1917]" style={{ fontFamily: font.display }}>
                                                            {font.sampleDisplay}
                                                        </span>
                                                        <span className="block text-xs font-medium text-[#1C1917]">{font.label}</span>
                                                        <span className="block text-[11px] text-[#57534E]">{font.description}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Section Visibility Toggles */}
                                    <div className="border-t border-[#E5DFD5] pt-6">
                                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">01D / Atur Bagian Undangan</p>
                                        <p className="mt-1 text-xs text-[#57534E]">
                                            Matikan bagian yang belum ingin ditampilkan. Tata letak akan langsung menyesuaikan.
                                        </p>

                                        <div className="mt-3 divide-y divide-[#E5DFD5] rounded-sm border border-[#E5DFD5]">
                                            {VISIBILITY_ITEMS.map((item) => {
                                                const checked = Boolean(invitation.sections_visibility[item.key]);
                                                return (
                                                    <label
                                                        key={item.key}
                                                        className="flex cursor-pointer items-center justify-between gap-3 px-3.5 py-3 hover:bg-[#FAF8F5]"
                                                    >
                                                        <div>
                                                            <span className="block text-xs font-medium text-[#1C1917]">{item.label}</span>
                                                            <span className="block text-[11px] text-[#57534E]">{item.hint}</span>
                                                        </div>
                                                        <input
                                                            type="checkbox"
                                                            checked={checked}
                                                            onChange={(e) => {
                                                                updateFields(
                                                                    {
                                                                        sections_visibility: {
                                                                            ...invitation.sections_visibility,
                                                                            [item.key]: e.target.checked,
                                                                        },
                                                                    },
                                                                    true,
                                                                );
                                                            }}
                                                            className="size-4 accent-[#7F2B2B]"
                                                        />
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'mempelai' && (
                                <div className="space-y-6">
                                    {/* Couple / Honoree Inputs */}
                                    <div className="space-y-4">
                                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">
                                            02A / {eventConfig.isCouple ? 'Mempelai Pria' : eventConfig.sectionTitle}
                                        </p>
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            <div>
                                                <Label className="text-xs">{eventConfig.primaryLabel}</Label>
                                                <Input
                                                    value={invitation.groom_name}
                                                    onChange={(e) => updateFields({ groom_name: e.target.value })}
                                                    className="mt-1"
                                                />
                                            </div>
                                            <div>
                                                <Label className="text-xs">{eventConfig.primaryNicknameLabel}</Label>
                                                <Input
                                                    value={invitation.groom_nickname}
                                                    onChange={(e) => updateFields({ groom_nickname: e.target.value })}
                                                    className="mt-1"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <Label className="text-xs">{eventConfig.primaryParentsLabel}</Label>
                                            <Input
                                                value={invitation.groom_parents ?? ''}
                                                onChange={(e) => updateFields({ groom_parents: e.target.value })}
                                                placeholder="Putra pertama dari Bapak ... & Ibu ..."
                                                className="mt-1"
                                            />
                                        </div>

                                        <PhotoUploadField
                                            label={`${eventConfig.primaryPhotoLabel} (Opsional)`}
                                            value={invitation.groom_photo}
                                            busy={uploadingKey === 'groom_photo' || uploadingKey === 'delete-groom_photo'}
                                            onUpload={(file) => handleImageUpload('groom_photo', file)}
                                            onDelete={() => handleImageDelete('groom_photo')}
                                        />
                                    </div>

                                    <div className="space-y-4 border-t border-[#E5DFD5] pt-6">
                                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">
                                            02B / {eventConfig.isCouple ? 'Mempelai Wanita' : 'Keluarga / Tuan Rumah'}
                                        </p>
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            <div>
                                                <Label className="text-xs">{eventConfig.secondaryLabel}</Label>
                                                <Input
                                                    value={invitation.bride_name}
                                                    onChange={(e) => updateFields({ bride_name: e.target.value })}
                                                    className="mt-1"
                                                />
                                            </div>
                                            <div>
                                                <Label className="text-xs">{eventConfig.secondaryNicknameLabel}</Label>
                                                <Input
                                                    value={invitation.bride_nickname}
                                                    onChange={(e) => updateFields({ bride_nickname: e.target.value })}
                                                    className="mt-1"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <Label className="text-xs">{eventConfig.secondaryParentsLabel}</Label>
                                            <Input
                                                value={invitation.bride_parents ?? ''}
                                                onChange={(e) => updateFields({ bride_parents: e.target.value })}
                                                placeholder="Putri kedua dari Bapak ... & Ibu ..."
                                                className="mt-1"
                                            />
                                        </div>

                                        <PhotoUploadField
                                            label="Foto Mempelai Wanita (Opsional)"
                                            value={invitation.bride_photo}
                                            busy={uploadingKey === 'bride_photo' || uploadingKey === 'delete-bride_photo'}
                                            onUpload={(file) => handleImageUpload('bride_photo', file)}
                                            onDelete={() => handleImageDelete('bride_photo')}
                                        />
                                    </div>

                                    <div className="space-y-4 border-t border-[#E5DFD5] pt-6">
                                        <PhotoUploadField
                                            label="Foto Sampul Undangan & Preview WhatsApp"
                                            helper="Format JPG/PNG/WebP maks 10 MB. Foto ini juga tampil saat link dibagikan di WhatsApp."
                                            value={invitation.cover_photo}
                                            busy={uploadingKey === 'cover_photo' || uploadingKey === 'delete-cover_photo'}
                                            onUpload={(file) => handleImageUpload('cover_photo', file)}
                                            onDelete={() => handleImageDelete('cover_photo')}
                                        />
                                    </div>

                                    {/* 1-Click Greeting & Quote Presets */}
                                    <div className="space-y-4 border-t border-[#E5DFD5] pt-6">
                                        <div>
                                            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">
                                                02C / Preset Salam &amp; Kutipan (1-Klik)
                                            </p>
                                            <p className="mt-1 text-xs text-[#57534E]">
                                                Pilih preset sesuai tradisi untuk mengisi salam pembuka &amp; kutipan secara cepat, lalu bebas disunting.
                                            </p>
                                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                                                {GREETING_PRESETS.map((preset) => (
                                                    <Button
                                                        key={preset.key}
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            updateFields(
                                                                {
                                                                    opening_greeting: preset.opening_greeting,
                                                                    quote: preset.quote,
                                                                },
                                                                true,
                                                            )
                                                        }
                                                    >
                                                        {preset.label}
                                                    </Button>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <Label className="text-xs">Salam Pembuka</Label>
                                            <textarea
                                                rows={3}
                                                value={invitation.opening_greeting ?? ''}
                                                onChange={(e) => updateFields({ opening_greeting: e.target.value })}
                                                className="mt-1 w-full rounded-sm border border-[#E5DFD5] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#7F2B2B] focus:outline-none"
                                            />
                                        </div>

                                        <div>
                                            <Label className="text-xs">Kutipan / Ayat</Label>
                                            <textarea
                                                rows={3}
                                                value={invitation.quote ?? ''}
                                                onChange={(e) => updateFields({ quote: e.target.value })}
                                                className="mt-1 w-full rounded-sm border border-[#E5DFD5] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#7F2B2B] focus:outline-none"
                                            />
                                        </div>

                                        <div>
                                            <Label className="text-xs">Kalimat Penutup</Label>
                                            <textarea
                                                rows={2}
                                                value={invitation.closing_text ?? ''}
                                                onChange={(e) => updateFields({ closing_text: e.target.value })}
                                                className="mt-1 w-full rounded-sm border border-[#E5DFD5] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#7F2B2B] focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'acara' && (
                                <div className="space-y-5">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">
                                                03 / Rangkaian Acara (1–3 Acara)
                                            </p>
                                            <p className="mt-1 text-xs text-[#57534E]">
                                                Judul acara bebas diubah (Akad, Pemberkatan, Resepsi, atau Ngunduh Mantu).
                                            </p>
                                        </div>
                                        {invitation.events.length < 3 && (
                                            <Button type="button" size="sm" variant="outline" onClick={addEvent}>
                                                <Plus className="size-3.5" strokeWidth={1.5} />
                                                Tambah Acara
                                            </Button>
                                        )}
                                    </div>

                                    {invitation.events.map((event, idx) => (
                                        <div key={event.id || idx} className="space-y-3 rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-4">
                                            <div className="flex items-center justify-between border-b border-[#E5DFD5] pb-2">
                                                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">
                                                    Acara 0{idx + 1}
                                                </span>
                                                {invitation.events.length > 1 && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => removeEvent(idx)}
                                                        className="h-7 px-2 text-xs text-[#B91C1C] hover:bg-[#B91C1C]/10"
                                                    >
                                                        <Trash2 className="size-3.5" strokeWidth={1.5} />
                                                        Hapus Acara
                                                    </Button>
                                                )}
                                            </div>

                                            <div>
                                                <Label className="text-xs">Nama Acara</Label>
                                                <Input
                                                    value={event.title}
                                                    onChange={(e) => updateEventItem(idx, { title: e.target.value })}
                                                    placeholder="Contoh: Akad Nikah"
                                                    className="mt-1"
                                                />
                                            </div>

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                                                <div className="sm:col-span-2">
                                                    <Label className="text-xs">Tanggal</Label>
                                                    <Input
                                                        type="date"
                                                        value={event.date}
                                                        onChange={(e) => updateEventItem(idx, { date: e.target.value })}
                                                        className="mt-1"
                                                    />
                                                </div>
                                                <div>
                                                    <Label className="text-xs">Mulai</Label>
                                                    <Input
                                                        type="time"
                                                        value={event.start_time}
                                                        onChange={(e) => updateEventItem(idx, { start_time: e.target.value })}
                                                        className="mt-1"
                                                    />
                                                </div>
                                                <div>
                                                    <Label className="text-xs">Selesai</Label>
                                                    <Input
                                                        type="time"
                                                        value={event.end_time}
                                                        onChange={(e) => updateEventItem(idx, { end_time: e.target.value })}
                                                        className="mt-1"
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid gap-3 sm:grid-cols-2">
                                                <div>
                                                    <Label className="text-xs">Zona Waktu</Label>
                                                    <select
                                                        value={event.timezone}
                                                        onChange={(e) =>
                                                            updateEventItem(idx, { timezone: e.target.value as EventItem['timezone'] })
                                                        }
                                                        className="mt-1 h-10 w-full rounded-sm border border-[#E5DFD5] bg-white px-3 text-sm text-[#1C1917] focus:border-[#7F2B2B] focus:outline-none"
                                                    >
                                                        <option value="Asia/Jakarta">WIB (Waktu Indonesia Barat)</option>
                                                        <option value="Asia/Makassar">WITA (Waktu Indonesia Tengah)</option>
                                                        <option value="Asia/Jayapura">WIT (Waktu Indonesia Timur)</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <Label className="text-xs">Nama Gedung / Lokasi</Label>
                                                    <Input
                                                        value={event.venue_name}
                                                        onChange={(e) => updateEventItem(idx, { venue_name: e.target.value })}
                                                        placeholder="Contoh: Masjid Agung Al-Azhar"
                                                        className="mt-1"
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <Label className="text-xs">Alamat Lengkap</Label>
                                                <textarea
                                                    rows={2}
                                                    value={event.address}
                                                    onChange={(e) => updateEventItem(idx, { address: e.target.value })}
                                                    className="mt-1 w-full rounded-sm border border-[#E5DFD5] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#7F2B2B] focus:outline-none"
                                                />
                                            </div>

                                            <div>
                                                <Label className="text-xs">Link Google Maps</Label>
                                                <Input
                                                    type="url"
                                                    value={event.maps_url}
                                                    onChange={(e) => updateEventItem(idx, { maps_url: e.target.value })}
                                                    placeholder="https://maps.google.com/?q=..."
                                                    className="mt-1"
                                                />
                                                <p className="mt-1 text-[11px] text-[#57534E]">
                                                    Buka Google Maps → tekan Bagikan → Salin link berawalan https:// (tetap bisa diklik di PDF).
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {activeTab === 'galeri' && (
                                <div className="space-y-7">
                                    {/* Gallery Section */}
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">
                                                    04A / Galeri Foto ({invitation.gallery?.length ?? 0}/6)
                                                </p>
                                                <p className="mt-1 text-xs text-[#57534E]">
                                                    Maksimal 6 foto (JPG, PNG, WebP, maks 10 MB/foto). Otomatis dikonversi ke WebP.
                                                </p>
                                            </div>

                                            {(invitation.gallery?.length ?? 0) < 6 && (
                                                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-[#1C1917] px-3 py-2 text-xs font-medium text-[#FAF8F5] hover:bg-[#332E2A]">
                                                    {uploadingKey === 'gallery' ? (
                                                        <Loader2 className="size-3.5 animate-spin" />
                                                    ) : (
                                                        <Upload className="size-3.5" strokeWidth={1.5} />
                                                    )}
                                                    {uploadingKey === 'gallery' ? 'Mengunggah...' : 'Tambah Foto'}
                                                    <input
                                                        type="file"
                                                        accept="image/jpeg,image/png,image/webp"
                                                        disabled={uploadingKey === 'gallery'}
                                                        onChange={(e) => {
                                                            const file = e.target.files?.[0];
                                                            if (file) void handleImageUpload('gallery', file);
                                                            e.target.value = '';
                                                        }}
                                                        className="hidden"
                                                    />
                                                </label>
                                            )}
                                        </div>

                                        {(invitation.gallery?.length ?? 0) === 0 ? (
                                            <div className="mt-4 rounded-sm border border-dashed border-[#E5DFD5] bg-[#FAF8F5] p-6 text-center text-xs text-[#57534E]">
                                                Belum ada foto galeri. Anda bisa mengunggah hingga 6 foto atau mematikan bagian Galeri di tab Tampilan.
                                            </div>
                                        ) : (
                                            <div className="mt-4 grid grid-cols-3 gap-3">
                                                {(invitation.gallery ?? []).map((photoUrl, idx) => (
                                                    <div key={`${photoUrl}-${idx}`} className="group relative aspect-[4/5] overflow-hidden rounded-sm border border-[#E5DFD5]">
                                                        <img src={photoUrl} alt={`Galeri ${idx + 1}`} className="h-full w-full object-cover" />
                                                        <button
                                                            type="button"
                                                            aria-label="Hapus foto galeri"
                                                            onClick={() => void handleImageDelete('gallery', photoUrl)}
                                                            className="absolute top-1.5 right-1.5 cursor-pointer rounded-sm bg-[#1C1917]/80 p-1 text-white hover:bg-[#B91C1C]"
                                                        >
                                                            <Trash2 className="size-3.5" strokeWidth={1.5} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Background Music MP3 */}
                                    <div className="space-y-4 border-t border-[#E5DFD5] pt-6">
                                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">04B / Musik Latar (MP3)</p>

                                        <label className="flex cursor-pointer items-center justify-between rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] px-4 py-3">
                                            <div>
                                                <span className="block text-xs font-medium text-[#1C1917]">Aktifkan Musik Latar</span>
                                                <span className="block text-[11px] text-[#57534E]">
                                                    Musik baru berputar saat tamu menekan tombol &ldquo;Buka Undangan&rdquo;.
                                                </span>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={invitation.music_enabled}
                                                onChange={(e) => updateFields({ music_enabled: e.target.checked }, true)}
                                                className="size-4 accent-[#7F2B2B]"
                                            />
                                        </label>

                                        <div>
                                            <Label className="text-xs">Judul Lagu (Opsional)</Label>
                                            <Input
                                                value={invitation.music_title ?? ''}
                                                onChange={(e) => updateFields({ music_title: e.target.value })}
                                                placeholder="Contoh: Melodi Senja"
                                                className="mt-1"
                                            />
                                        </div>

                                        <div className="rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-4">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <Music className="size-4 text-[#7F2B2B]" strokeWidth={1.5} />
                                                    <span className="text-xs font-medium text-[#1C1917]">
                                                        {invitation.music_path ? invitation.music_title || 'Berkas MP3 terpasang' : 'Belum ada file MP3'}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#E5DFD5] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EDE4]">
                                                        {uploadingKey === 'audio' ? (
                                                            <Loader2 className="size-3.5 animate-spin" />
                                                        ) : (
                                                            <Upload className="size-3.5" strokeWidth={1.5} />
                                                        )}
                                                        {uploadingKey === 'audio' ? 'Mengunggah...' : invitation.music_path ? 'Ganti MP3' : 'Unggah MP3'}
                                                        <input
                                                            type="file"
                                                            accept=".mp3,audio/mpeg"
                                                            disabled={uploadingKey === 'audio'}
                                                            onChange={(e) => {
                                                                const file = e.target.files?.[0];
                                                                if (file) void handleAudioUpload(file);
                                                                e.target.value = '';
                                                            }}
                                                            className="hidden"
                                                        />
                                                    </label>

                                                    {invitation.music_path && (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="ghost"
                                                            onClick={() => void handleAudioDelete()}
                                                            className="text-[#B91C1C] hover:bg-[#B91C1C]/10"
                                                        >
                                                            Hapus Musik
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>

                                            <p className="mt-2 text-[11px] text-[#57534E]">
                                                Hanya mendukung format .mp3 (audio/mpeg), ukuran maksimal 5 MB.
                                            </p>

                                            {invitation.music_path && (
                                                <audio controls src={invitation.music_path} className="mt-3 h-9 w-full" preload="none" />
                                            )}
                                        </div>

                                        {/* Built-in Licensed Music Library */}
                                        {musicTracks.length > 0 && (
                                            <div className="space-y-2.5 pt-2">
                                                <audio ref={libraryAudioRef} loop onEnded={() => setPlayingLibraryPath(null)} />
                                                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7F2B2B]">
                                                    Atau Pilih dari Pustaka Musik Bawaan (Bebas Royalti)
                                                </p>

                                                <div className="flex flex-wrap gap-1.5">
                                                    {MUSIC_CATEGORIES.map((category) => {
                                                        const count = filterTracksByCategory(musicTracks, category.key).length;
                                                        const active = musicCategory === category.key;
                                                        return (
                                                            <button
                                                                key={category.key}
                                                                type="button"
                                                                onClick={() => setMusicCategory(category.key)}
                                                                className={`cursor-pointer rounded-sm border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
                                                                    active
                                                                        ? 'border-[#1C1917] bg-[#1C1917] text-[#FAF8F5]'
                                                                        : 'border-[#E5DFD5] bg-white text-[#57534E] hover:border-[#7F2B2B] hover:text-[#1C1917]'
                                                                }`}
                                                            >
                                                                {category.label} ({count})
                                                            </button>
                                                        );
                                                    })}
                                                </div>

                                                {filteredMusicTracks.length === 0 ? (
                                                    <div className="rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-4 text-center text-xs text-[#57534E]">
                                                        Belum ada lagu pada kategori ini.
                                                    </div>
                                                ) : (
                                                <div className="space-y-2">
                                                    {filteredMusicTracks.map((track) => {
                                                        const isSelected = invitation.music_path === track.path;
                                                        const isPlaying = playingLibraryPath === track.path;
                                                        const isBusy = uploadingKey === `library-${track.id}`;
                                                        return (
                                                            <div
                                                                key={track.id}
                                                                className={`flex items-center justify-between gap-2 rounded-sm border p-3 ${
                                                                    isSelected ? 'border-[#7F2B2B] bg-[#FAF8F5]' : 'border-[#E5DFD5] bg-white'
                                                                }`}
                                                            >
                                                                <div className="flex min-w-0 items-center gap-2.5">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handlePreviewLibraryTrack(track)}
                                                                        aria-label={isPlaying ? 'Jeda pratinjau' : 'Putar pratinjau'}
                                                                        className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[#E5DFD5] bg-white text-[#1C1917] hover:bg-[#F2EDE4]"
                                                                    >
                                                                        {isPlaying ? (
                                                                            <Pause className="size-3.5" strokeWidth={1.5} />
                                                                        ) : (
                                                                            <Play className="size-3.5" strokeWidth={1.5} />
                                                                        )}
                                                                    </button>
                                                                    <div className="min-w-0">
                                                                        <p className="truncate text-xs font-medium text-[#1C1917]">{track.title}</p>
                                                                        <p className="truncate text-[10px] text-[#57534E]">
                                                                            {track.artist || 'LarasKata Audio'} · {track.license_note || 'Lisensi belum dicatat'}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                                <Button
                                                                    type="button"
                                                                    size="sm"
                                                                    variant={isSelected ? 'default' : 'outline'}
                                                                    disabled={isBusy}
                                                                    onClick={() => void handleSelectLibraryTrack(track)}
                                                                >
                                                                    {isBusy ? (
                                                                        <Loader2 className="size-3 animate-spin" />
                                                                    ) : isSelected ? (
                                                                        <Check className="size-3" strokeWidth={2} />
                                                                    ) : null}
                                                                    {isSelected ? 'Dipakai' : 'Gunakan'}
                                                                </Button>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'hadiah' && (
                                <div className="space-y-6">
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">
                                                    05A / Rekening &amp; E-Wallet
                                                </p>
                                                <p className="mt-1 text-xs text-[#57534E]">
                                                    Kosongkan seluruh bagian ini atau matikan di Tab Tampilan jika tidak ingin menerima amplop digital.
                                                </p>
                                            </div>
                                            {(invitation.gift_accounts?.length ?? 0) < 5 && (
                                                <Button type="button" size="sm" variant="outline" onClick={addGiftAccount}>
                                                    <Plus className="size-3.5" strokeWidth={1.5} />
                                                    Tambah Rekening
                                                </Button>
                                            )}
                                        </div>

                                        <div className="mt-4 space-y-3">
                                            {(invitation.gift_accounts ?? []).map((acc, idx) => (
                                                <div key={idx} className="space-y-2.5 rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-3.5">
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">
                                                            Rekening 0{idx + 1}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeGiftAccount(idx)}
                                                            className="cursor-pointer text-xs text-[#B91C1C] hover:underline"
                                                        >
                                                            Hapus
                                                        </button>
                                                    </div>
                                                    <div className="grid gap-2.5 sm:grid-cols-3">
                                                        <Input
                                                            value={acc.bank}
                                                            onChange={(e) => updateGiftAccount(idx, { bank: e.target.value })}
                                                            placeholder="Bank / E-Wallet (BCA)"
                                                        />
                                                        <Input
                                                            value={acc.account_number}
                                                            onChange={(e) => updateGiftAccount(idx, { account_number: e.target.value })}
                                                            placeholder="Nomor Rekening"
                                                        />
                                                        <Input
                                                            value={acc.account_name}
                                                            onChange={(e) => updateGiftAccount(idx, { account_name: e.target.value })}
                                                            placeholder="Atas Nama"
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="border-t border-[#E5DFD5] pt-6">
                                        <PhotoUploadField
                                            label="Gambar QRIS (Opsional)"
                                            helper="Unggah kode QRIS Anda agar tamu dapat memindai secara langsung atau saat PDF dibuka."
                                            value={invitation.qris_path}
                                            busy={uploadingKey === 'qris_path' || uploadingKey === 'delete-qris_path'}
                                            onUpload={(file) => handleImageUpload('qris_path', file)}
                                            onDelete={() => handleImageDelete('qris_path')}
                                        />
                                    </div>

                                    <div className="border-t border-[#E5DFD5] pt-6">
                                        <Label className="text-xs">Alamat Kirim Kado Fisik (Opsional)</Label>
                                        <textarea
                                            rows={2}
                                            value={invitation.gift_address ?? ''}
                                            onChange={(e) => updateFields({ gift_address: e.target.value })}
                                            placeholder="Jl. Kemang Timur No. 18, Jakarta Selatan..."
                                            className="mt-1 w-full rounded-sm border border-[#E5DFD5] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#7F2B2B] focus:outline-none"
                                        />
                                    </div>
                                </div>
                            )}

                            {activeTab === 'publikasi' && (
                                <div className="space-y-6">
                                    <div>
                                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">
                                            06A / Alamat Link Undangan
                                        </p>
                                        <p className="mt-1 text-xs text-[#57534E]">
                                            Alamat lama otomatis dialihkan ke alamat baru jika Anda menggantinya.
                                        </p>

                                        <div className="mt-3 flex items-center gap-2">
                                            <div className="flex flex-1 items-center overflow-hidden rounded-sm border border-[#E5DFD5] bg-white">
                                                <span className="border-r border-[#E5DFD5] bg-[#FAF8F5] px-3 py-2 font-mono text-xs text-[#57534E]">
                                                    laraskata.com/u/
                                                </span>
                                                <input
                                                    value={invitation.slug}
                                                    onChange={(e) => {
                                                        const val = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
                                                        updateFields({ slug: val });
                                                        setSlugCheck({ checking: false, available: null, message: '' });
                                                    }}
                                                    className="w-full px-3 py-2 font-mono text-xs text-[#1C1917] focus:outline-none"
                                                />
                                            </div>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                disabled={slugCheck.checking}
                                                onClick={() => void handleCheckSlug(invitation.slug)}
                                            >
                                                {slugCheck.checking ? 'Mengecek...' : 'Cek Link'}
                                            </Button>
                                        </div>

                                        {slugCheck.message && (
                                            <p className={`mt-1.5 text-xs ${slugCheck.available ? 'text-[#166534]' : 'text-[#B91C1C]'}`}>
                                                {slugCheck.message}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-3 border-t border-[#E5DFD5] pt-6">
                                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">06B / Status Penayangan</p>
                                        <div className="rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-4">
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <div>
                                                    <p className="text-sm font-semibold text-[#1C1917]">
                                                        {isPublished ? 'Undangan Sudah Tayang' : 'Undangan Masih Draft (Belum Tayang)'}
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-[#57534E]">
                                                        {isPublished
                                                            ? 'Tamu yang memiliki link sudah bisa membuka undangan Anda.'
                                                            : 'Hanya Anda yang dapat melihat pratinjau. Tayangkan saat siap dibagikan.'}
                                                    </p>
                                                </div>

                                                <Button
                                                    type="button"
                                                    variant={isPublished ? 'outline' : 'default'}
                                                    onClick={() =>
                                                        updateFields({ status: isPublished ? 'draft' : 'published' }, true)
                                                    }
                                                >
                                                    <Globe className="size-4" strokeWidth={1.5} />
                                                    {isPublished ? 'Jadikan Belum Tayang' : 'Tayangkan Undangan'}
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-2.5 pt-2">
                                            <Button type="button" variant="outline" onClick={handleCopyPublicLink}>
                                                {copiedLink ? <Check className="size-4 text-[#166534]" /> : <Copy className="size-4" />}
                                                {copiedLink ? 'Link Tersalin' : 'Salin Link Publik'}
                                            </Button>
                                            <Button asChild variant="outline">
                                                <Link href={route('invitations.guests.index', invitation.id)}>
                                                    <Users className="size-4" strokeWidth={1.5} />
                                                    Kelola Daftar Tamu
                                                </Link>
                                            </Button>
                                            <Button asChild variant="outline">
                                                <a href={route('invitations.pdf', invitation.id)}>
                                                    <FileDown className="size-4" strokeWidth={1.5} />
                                                    Unduh PDF Statis
                                                </a>
                                            </Button>
                                            {canUseVendorFeatures && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={() => router.post(route('invitations.duplicate', invitation.id))}
                                                >
                                                    <CopyPlus className="size-4" strokeWidth={1.5} />
                                                    Duplikat Undangan
                                                </Button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Fase 3: Footer Branding / Plan Differentiator */}
                                    <div className="space-y-3 border-t border-[#E5DFD5] pt-6">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">
                                                06C / Footer &amp; Paket Akun
                                            </p>
                                            <Badge variant={canHideWatermark ? 'published' : 'secondary'}>
                                                Paket {ownerPlan === 'vendor' ? 'WO / Vendor' : ownerPlan === 'pro' ? 'Pro' : ownerPlan === 'free' ? 'Gratis' : ownerPlan}
                                            </Badge>
                                        </div>

                                        <label
                                            className={`flex items-center justify-between gap-4 rounded-sm border border-[#E5DFD5] p-3.5 ${
                                                canHideWatermark ? 'cursor-pointer bg-[#FAF8F5]' : 'bg-[#FAF8F5]/60 opacity-85'
                                            }`}
                                        >
                                            <div>
                                                <span className="flex items-center gap-1.5 text-xs font-medium text-[#1C1917]">
                                                    {!canHideWatermark && <Lock className="size-3.5 text-[#7F2B2B]" strokeWidth={1.5} />}
                                                    Sembunyikan footer &ldquo;Dibuat dengan LarasKata&rdquo;
                                                </span>
                                                <span className="mt-0.5 block text-[11px] text-[#57534E]">
                                                    {canHideWatermark
                                                        ? 'Tersedia pada paket Anda untuk tampilan undangan yang sepenuhnya bersih.'
                                                        : 'Tersedia mulai paket Pro & WO/Vendor.'}
                                                </span>
                                            </div>
                                            <input
                                                type="checkbox"
                                                disabled={!canHideWatermark}
                                                checked={Boolean(canHideWatermark && invitation.hide_watermark)}
                                                onChange={(e) => updateFields({ hide_watermark: e.target.checked }, true)}
                                                className="size-4 accent-[#7F2B2B]"
                                            />
                                        </label>

                                        {!canHideWatermark && (
                                            <Button asChild size="sm" variant="outline">
                                                <Link href={route('pricing')}>Lihat Perbandingan Paket</Link>
                                            </Button>
                                        )}
                                    </div>

                                    {/* Fase 3: WO / Vendor Client Approval Workflow */}
                                    {canUseVendorFeatures && (
                                        <div className="space-y-3 border-t border-[#E5DFD5] pt-6">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">
                                                    06D / Persetujuan Klien (WO / Vendor)
                                                </p>
                                                {invitation.client_approval_status === 'pending' && (
                                                    <Badge variant="burgundy">Menunggu Klien</Badge>
                                                )}
                                                {invitation.client_approval_status === 'approved' && (
                                                    <Badge variant="published">Disetujui</Badge>
                                                )}
                                                {invitation.client_approval_status === 'revision' && (
                                                    <Badge variant="outline">Perlu Revisi</Badge>
                                                )}
                                            </div>

                                            <div className="rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-4 space-y-3">
                                                <div>
                                                    <Label className="text-xs">Nama Klien (Opsional)</Label>
                                                    <Input
                                                        value={invitation.client_name ?? ''}
                                                        onChange={(e) => updateFields({ client_name: e.target.value })}
                                                        placeholder="Contoh: Keluarga Pratama"
                                                        className="mt-1 bg-white"
                                                    />
                                                </div>

                                                <div className="flex flex-wrap gap-2">
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        disabled={requestingApproval}
                                                        onClick={handleRequestClientApproval}
                                                    >
                                                        <Share2 className="size-3.5" strokeWidth={1.5} />
                                                        {invitation.client_review_token
                                                            ? 'Reset / Buat Ulang Link Review'
                                                            : 'Buat Link Persetujuan Klien'}
                                                    </Button>

                                                    {invitation.client_review_token && (
                                                        <Button type="button" size="sm" onClick={() => void handleCopyReviewLink()}>
                                                            {copiedReviewLink ? (
                                                                <Check className="size-3.5" strokeWidth={1.5} />
                                                            ) : (
                                                                <Copy className="size-3.5" strokeWidth={1.5} />
                                                            )}
                                                            {copiedReviewLink ? 'Tersalin' : 'Salin Link Review'}
                                                        </Button>
                                                    )}
                                                </div>

                                                {invitation.client_review_token && (
                                                    <p className="break-all font-mono text-[10px] text-[#57534E]">
                                                        /review/{invitation.client_review_token}
                                                    </p>
                                                )}

                                                {invitation.client_approval_note && (
                                                    <div className="rounded-sm border border-[#E5DFD5] bg-white p-3 text-xs text-[#1C1917]">
                                                        <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7F2B2B]">
                                                            Catatan Klien
                                                        </p>
                                                        <p className="mt-1 leading-relaxed">{invitation.client_approval_note}</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Right Panel (55% on desktop) - Live Canvas */}
                    <section className="hidden flex-1 flex-col bg-[#F2EDE4] lg:flex lg:min-h-0">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DFD5] bg-[#FAF8F5] px-5 py-2.5">
                            <div className="flex items-center gap-2">
                                <div className="inline-flex rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-0.5">
                                    <button
                                        type="button"
                                        onClick={() => setPreviewDevice('mobile')}
                                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs ${
                                            previewDevice === 'mobile' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                        }`}
                                    >
                                        <Smartphone className="size-3.5" strokeWidth={1.5} />
                                        Tampilan HP (390px)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPreviewDevice('desktop')}
                                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs ${
                                            previewDevice === 'desktop' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                        }`}
                                    >
                                        <Monitor className="size-3.5" strokeWidth={1.5} />
                                        Tampilan Laptop
                                    </button>
                                </div>

                                <div className="inline-flex rounded-sm border border-[#E5DFD5] bg-white p-0.5">
                                    <button
                                        type="button"
                                        onClick={() => setPreviewMode('animated')}
                                        className={`cursor-pointer rounded-sm px-2.5 py-1 text-xs ${
                                            previewMode === 'animated' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                        }`}
                                    >
                                        Mode Link (Beranimasi)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPreviewMode('static')}
                                        className={`inline-flex cursor-pointer items-center gap-1 rounded-sm px-2.5 py-1 text-xs ${
                                            previewMode === 'static' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                        }`}
                                    >
                                        <FileText className="size-3.5" strokeWidth={1.5} />
                                        Mode PDF (Statis)
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <Button
                                    size="sm"
                                    variant={isPublished ? 'outline' : 'default'}
                                    onClick={() => updateFields({ status: isPublished ? 'draft' : 'published' }, true)}
                                >
                                    {isPublished ? 'Jadikan Draft' : 'Tayangkan'}
                                </Button>
                                <Button asChild size="sm" variant="outline">
                                    <a href={route('invitations.pdf', invitation.id)}>
                                        <FileDown className="size-3.5" strokeWidth={1.5} />
                                        Unduh PDF
                                    </a>
                                </Button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            <div
                                className={`mx-auto overflow-hidden border border-[#1C1917]/15 bg-white transition-all ${
                                    previewDevice === 'mobile' ? 'max-w-[390px]' : 'max-w-3xl'
                                }`}
                            >
                                <TemplateRenderer
                                    invitationData={invitation}
                                    guestName="Bapak Arifin & Ibu Sari"
                                    mode={previewMode}
                                    isEditorPreview
                                    onSelectSection={handleSelectSectionFromPreview}
                                />
                            </div>
                        </div>
                    </section>
                </div>

                {/* Mobile Floating Preview CTA */}
                <div className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 lg:hidden">
                    <Button
                        type="button"
                        onClick={() => setMobilePreviewOpen(true)}
                        className="border border-[#FAF8F5]/20 bg-[#1C1917] px-6 py-5 text-xs uppercase tracking-[0.12em] text-[#FAF8F5]"
                    >
                        <Eye className="size-4" strokeWidth={1.5} />
                        Lihat Hasil
                    </Button>
                </div>

                {/* Mobile Fullscreen Preview Overlay */}
                {mobilePreviewOpen && (
                    <div className="fixed inset-0 z-50 flex flex-col bg-[#F2EDE4] lg:hidden">
                        <div className="flex items-center justify-between border-b border-[#E5DFD5] bg-white px-4 py-3">
                            <div className="inline-flex rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-0.5">
                                <button
                                    type="button"
                                    onClick={() => setPreviewMode('animated')}
                                    className={`cursor-pointer rounded-sm px-2.5 py-1 text-xs ${
                                        previewMode === 'animated' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                    }`}
                                >
                                    Mode Link
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPreviewMode('static')}
                                    className={`cursor-pointer rounded-sm px-2.5 py-1 text-xs ${
                                        previewMode === 'static' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                    }`}
                                >
                                    Mode PDF
                                </button>
                            </div>

                            <Button size="sm" onClick={() => setMobilePreviewOpen(false)}>
                                <X className="size-3.5" strokeWidth={1.5} />
                                Kembali Edit
                            </Button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-3">
                            <div className="mx-auto max-w-[390px] overflow-hidden border border-[#1C1917]/15 bg-white">
                                <TemplateRenderer
                                    invitationData={invitation}
                                    guestName="Bapak Arifin & Ibu Sari"
                                    mode={previewMode}
                                    isEditorPreview
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

function PhotoUploadField({
    label,
    helper,
    value,
    busy,
    onUpload,
    onDelete,
}: {
    label: string;
    helper?: string;
    value: string | null;
    busy: boolean;
    onUpload: (file: File) => void;
    onDelete: () => void;
}) {
    return (
        <div className="rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    {value && <img src={value} alt={label} className="size-12 rounded-sm border border-[#E5DFD5] object-cover" />}
                    <div>
                        <p className="text-xs font-medium text-[#1C1917]">{label}</p>
                        <p className="text-[11px] text-[#57534E]">
                            {helper || 'Format JPG/PNG/WebP, maks 10 MB.'}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#E5DFD5] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EDE4]">
                        {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" strokeWidth={1.5} />}
                        {busy ? 'Proses...' : value ? 'Ganti Foto' : 'Unggah Foto'}
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            disabled={busy}
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) onUpload(file);
                                e.target.value = '';
                            }}
                            className="hidden"
                        />
                    </label>

                    {value && (
                        <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={onDelete} className="text-[#B91C1C]">
                            Hapus
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}

import AppLogo from '@/components/app-logo';
import { TemplateRenderer } from '@/components/templates/TemplateRenderer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { DEFAULT_LOCAL_DRAFT_EVENTS, DRAFT_STORAGE_KEY, EVENT_TYPE_LIST, getEventTypeConfig } from '@/lib/event-types';
import { GREETING_PRESETS } from '@/lib/greeting-presets';
import { FONT_PRESETS, PALETTE_PRESETS } from '@/lib/invitation-themes';
import { filterTracksByCategory, MUSIC_CATEGORIES, type MusicCategoryKey } from '@/lib/music-categories';
import type {
    EventItem,
    EventTypeKey,
    IndonesianTimezone,
    InvitationData,
    MusicTrackItem,
    SectionsVisibility,
    TemplateItem,
    ThemeFontKey,
    ThemePaletteKey,
} from '@/types/invitation';
import { Head, Link, router } from '@inertiajs/react';
import {
    Check,
    Eye,
    Lock,
    Monitor,
    Music,
    Pause,
    Play,
    Plus,
    Save,
    Smartphone,
    Trash2,
    Upload,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface TryEditorProps {
    templates: TemplateItem[];
    musicTracks: MusicTrackItem[];
    defaultInvitation: InvitationData;
}

type TabKey = 'tampilan' | 'mempelai' | 'acara' | 'musik' | 'hadiah';

function getLocalDraft(invitation: InvitationData) {
    return {
        template_id: invitation.template_id,
        event_type: invitation.event_type,
        theme_palette: invitation.theme_palette,
        custom_accent_color: invitation.custom_accent_color,
        custom_background_color: invitation.custom_background_color,
        theme_font: invitation.theme_font,
        sections_visibility: invitation.sections_visibility,
        groom_name: invitation.groom_name,
        groom_nickname: invitation.groom_nickname,
        groom_parents: invitation.groom_parents,
        bride_name: invitation.bride_name,
        bride_nickname: invitation.bride_nickname,
        bride_parents: invitation.bride_parents,
        opening_greeting: invitation.opening_greeting,
        quote: invitation.quote,
        closing_text: invitation.closing_text,
        events: invitation.events,
        gift_accounts: invitation.gift_accounts,
        gift_address: invitation.gift_address,
        music_enabled: invitation.music_enabled,
        music_path: invitation.music_path,
        music_title: invitation.music_title,
    };
}

const SECTION_LABELS: Array<{ key: keyof SectionsVisibility; label: string }> = [
    { key: 'couple_photos', label: 'Foto Profil / Mempelai' },
    { key: 'quote', label: 'Kutipan / Ayat' },
    { key: 'countdown', label: 'Hitung Mundur' },
    { key: 'gallery', label: 'Galeri Foto' },
    { key: 'gift', label: 'Hadiah / Amplop Digital' },
    { key: 'rsvp', label: 'Form RSVP & Ucapan' },
];

export default function TryEditor({ templates, musicTracks, defaultInvitation }: TryEditorProps) {
    const [invitation, setInvitation] = useState<InvitationData>(() => {
        try {
            const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                const tpl = templates.find((t) => t.id === parsed.template_id) ?? templates[0];
                return { ...defaultInvitation, ...parsed, template: tpl };
            }
        } catch {
            // ignore corrupted localStorage draft
        }
        const tpl = templates.find((t) => t.id === defaultInvitation.template_id) ?? templates[0];
        return { ...defaultInvitation, template: tpl };
    });

    const [activeTab, setActiveTab] = useState<TabKey>('tampilan');
    const [device, setDevice] = useState<'mobile' | 'desktop'>('mobile');
    const [mode, setMode] = useState<'animated' | 'static'>('animated');
    const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
    const [savedIndicator, setSavedIndicator] = useState<'saved' | 'saving' | 'error'>('saved');
    const [playingTrackPath, setPlayingTrackPath] = useState<string | null>(null);
    const [musicCategory, setMusicCategory] = useState<MusicCategoryKey>('all');
    const audioPreviewRef = useRef<HTMLAudioElement | null>(null);
    const filteredMusicTracks = filterTracksByCategory(musicTracks, musicCategory);

    const eventConfig = getEventTypeConfig(invitation.event_type);

    // Auto-persist text draft to localStorage
    useEffect(() => {
        setSavedIndicator('saving');
        const timer = window.setTimeout(() => {
            try {
                window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(getLocalDraft(invitation)));
                setSavedIndicator('saved');
            } catch {
                setSavedIndicator('error');
            }
        }, 450);

        return () => window.clearTimeout(timer);
    }, [invitation]);

    const updateField = <K extends keyof InvitationData>(key: K, value: InvitationData[K]) => {
        setInvitation((prev) => ({ ...prev, [key]: value }));
    };

    const handleSelectTemplate = (tpl: TemplateItem) => {
        setInvitation((prev) => ({ ...prev, template_id: tpl.id, template: tpl }));
    };

    const handleChangeEventType = (eventType: EventTypeKey) => {
        const preset = DEFAULT_LOCAL_DRAFT_EVENTS(eventType);
        setInvitation((prev) => ({
            ...prev,
            event_type: eventType,
            ...preset,
        }));
    };

    const handleToggleSection = (key: keyof SectionsVisibility, checked: boolean) => {
        setInvitation((prev) => ({
            ...prev,
            sections_visibility: { ...prev.sections_visibility, [key]: checked },
        }));
    };

    const handleEventChange = (idx: number, field: keyof EventItem, value: string) => {
        setInvitation((prev) => {
            const nextEvents = [...prev.events];
            nextEvents[idx] = { ...nextEvents[idx], [field]: value };
            return { ...prev, events: nextEvents };
        });
    };

    const handleAddEvent = () => {
        if (invitation.events.length >= 3) return;
        const baseDate = invitation.events[0]?.date ?? new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        updateField('events', [
            ...invitation.events,
            {
                id: `acara-${Date.now()}`,
                title: 'Acara Tambahan',
                date: baseDate,
                start_time: '13:00',
                end_time: '15:00',
                timezone: 'Asia/Jakarta',
                venue_name: 'Lokasi Acara',
                address: 'Alamat lengkap lokasi acara',
                maps_url: 'https://maps.google.com',
            },
        ]);
    };

    const handleRemoveEvent = (idx: number) => {
        if (invitation.events.length <= 1) return;
        updateField(
            'events',
            invitation.events.filter((_, i) => i !== idx),
        );
    };

    const handlePreviewTrack = (track: MusicTrackItem) => {
        const audio = audioPreviewRef.current;
        if (!audio) return;

        if (playingTrackPath === track.path) {
            audio.pause();
            setPlayingTrackPath(null);
            return;
        }

        audio.src = track.path;
        audio
            .play()
            .then(() => setPlayingTrackPath(track.path))
            .catch(() => setPlayingTrackPath(null));
    };

    const handleSelectTrack = (track: MusicTrackItem) => {
        setInvitation((prev) => ({
            ...prev,
            music_enabled: true,
            music_path: track.path,
            music_title: track.title,
        }));
    };

    const handleSaveToAccount = () => {
        try {
            window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(getLocalDraft(invitation)));
        } catch {
            setSavedIndicator('error');
            return;
        }
        router.visit(route('register', { from: 'draft' }));
    };

    const TABS: Array<{ key: TabKey; label: string }> = [
        { key: 'tampilan', label: '01 / TAMPILAN' },
        { key: 'mempelai', label: `02 / ${eventConfig.tabTitle.toUpperCase()}` },
        { key: 'acara', label: '03 / ACARA' },
        { key: 'musik', label: '04 / GALERI & MUSIK' },
        { key: 'hadiah', label: '05 / HADIAH' },
    ];

    return (
        <div className="flex h-screen flex-col bg-[#FAF8F5] text-[#1C1917]">
            <Head title="Coba Editor Undangan — Tanpa Daftar" />
            <audio ref={audioPreviewRef} loop onEnded={() => setPlayingTrackPath(null)} />

            {/* Top Header */}
            <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#E5DFD5] bg-white px-4">
                <div className="flex items-center gap-3">
                    <Link href={route('home')} className="inline-flex items-center">
                        <AppLogo />
                    </Link>
                    <Badge variant="burgundy" className="hidden sm:inline-flex">
                        Mode Coba Tanpa Daftar
                    </Badge>
                </div>

                <div className="flex items-center gap-2">
                    <span className="hidden font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E] md:inline">
                                                {savedIndicator === 'saving'
                                                        ? 'Menyimpan di browser...'
                                                        : savedIndicator === 'error'
                                                            ? 'Gagal menyimpan draft di browser'
                                                            : 'Draft tersimpan di browser'}
                    </span>
                    <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
                        <Link href={route('login', { from: 'draft' })}>Masuk</Link>
                    </Button>
                    <Button size="sm" onClick={handleSaveToAccount}>
                        <Save className="size-3.5" strokeWidth={1.5} />
                        Simpan ke Akun
                    </Button>
                </div>
            </header>

            {/* Split Editor Body */}
            <div className="flex min-h-0 flex-1 overflow-hidden">
                {/* Left Panel — Form */}
                <section className="flex w-full flex-col border-r border-[#E5DFD5] bg-white lg:w-[45%]">
                    <div className="border-b border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#57534E]">
                        Draft teks Anda otomatis tersimpan di browser ini. Saat daftar atau masuk, seluruh isian langsung dipindahkan ke akun Anda.
                    </div>

                    {/* Horizontal Magazine Tabs */}
                    <div className="flex gap-1 overflow-x-auto border-b border-[#E5DFD5] px-3 py-2">
                        {TABS.map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setActiveTab(tab.key)}
                                className={`shrink-0 cursor-pointer rounded-sm px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
                                    activeTab === tab.key ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E] hover:bg-[#F2EDE4] hover:text-[#1C1917]'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex-1 space-y-6 overflow-y-auto p-5 pb-24 lg:pb-8">
                        {activeTab === 'tampilan' && (
                            <>
                                {/* Event Type Selector */}
                                <div>
                                    <Label className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7F2B2B]">Jenis Acara</Label>
                                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                                        {EVENT_TYPE_LIST.map((ev) => (
                                            <button
                                                key={ev.key}
                                                type="button"
                                                onClick={() => handleChangeEventType(ev.key)}
                                                className={`cursor-pointer rounded-sm border px-3 py-2 text-left text-xs font-medium transition-colors ${
                                                    invitation.event_type === ev.key
                                                        ? 'border-[#7F2B2B] bg-[#FAF8F5] text-[#1C1917]'
                                                        : 'border-[#E5DFD5] text-[#57534E] hover:bg-[#FAF8F5]'
                                                }`}
                                            >
                                                {ev.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Template Selector */}
                                <div>
                                    <Label className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7F2B2B]">Pilih Templat</Label>
                                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                        {templates.map((tpl) => {
                                            const active = invitation.template_id === tpl.id;
                                            return (
                                                <button
                                                    key={tpl.id}
                                                    type="button"
                                                    onClick={() => handleSelectTemplate(tpl)}
                                                    className={`cursor-pointer rounded-sm border p-3 text-left transition-colors ${
                                                        active ? 'border-[#7F2B2B] bg-[#FAF8F5]' : 'border-[#E5DFD5] hover:bg-[#FAF8F5]'
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-serif text-lg font-semibold text-[#1C1917]">{tpl.name}</span>
                                                        {active && <Check className="size-3.5 text-[#7F2B2B]" strokeWidth={2} />}
                                                    </div>
                                                    <p className="font-mono text-[10px] uppercase text-[#57534E]">{tpl.category}</p>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Palette Preset */}
                                <div>
                                    <Label className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7F2B2B]">Palet Warna</Label>
                                    <div className="mt-2 grid grid-cols-2 gap-2">
                                        {(Object.entries(PALETTE_PRESETS) as Array<[ThemePaletteKey, { label: string; bg: string; accent: string }]>).map(
                                            ([key, preset]) => (
                                                <button
                                                    key={key}
                                                    type="button"
                                                    onClick={() => updateField('theme_palette', key)}
                                                    className={`flex cursor-pointer items-center gap-2.5 rounded-sm border px-3 py-2 text-left text-xs ${
                                                        invitation.theme_palette === key
                                                            ? 'border-[#7F2B2B] bg-[#FAF8F5] font-medium'
                                                            : 'border-[#E5DFD5] hover:bg-[#FAF8F5]'
                                                    }`}
                                                >
                                                    <span className="flex shrink-0">
                                                        <span className="size-4 rounded-l-sm border border-[#1C1917]/15" style={{ backgroundColor: preset.bg }} />
                                                        <span className="size-4 rounded-r-sm border border-l-0 border-[#1C1917]/15" style={{ backgroundColor: preset.accent }} />
                                                    </span>
                                                    <span className="truncate">{preset.label}</span>
                                                </button>
                                            ),
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            updateField('theme_palette', 'custom');
                                            if (!invitation.custom_accent_color) updateField('custom_accent_color', '#7F2B2B');
                                            if (!invitation.custom_background_color) updateField('custom_background_color', '#FAF8F5');
                                        }}
                                        className={`mt-2 w-full rounded-sm border px-3 py-2 text-left text-xs ${
                                            invitation.theme_palette === 'custom'
                                                ? 'border-[#7F2B2B] bg-[#FAF8F5] font-medium'
                                                : 'border-[#E5DFD5] hover:bg-[#FAF8F5]'
                                        }`}
                                    >
                                        Warna Sendiri
                                    </button>
                                    {invitation.theme_palette === 'custom' && (
                                        <div className="mt-3 grid gap-3 rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-3 sm:grid-cols-2">
                                            <div>
                                                <Label className="text-xs">Warna Background</Label>
                                                <div className="mt-1 flex items-center gap-2">
                                                    <input
                                                        type="color"
                                                        aria-label="Pilih warna background kustom"
                                                        value={invitation.custom_background_color || '#FAF8F5'}
                                                        onChange={(e) => updateField('custom_background_color', e.target.value)}
                                                        className="h-9 w-12 cursor-pointer rounded-sm border border-[#E5DFD5] bg-white p-0.5"
                                                    />
                                                    <Input
                                                        value={invitation.custom_background_color || '#FAF8F5'}
                                                        onChange={(e) => updateField('custom_background_color', e.target.value)}
                                                        placeholder="#FAF8F5"
                                                        className="h-8 font-mono text-xs"
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <Label className="text-xs">Warna Aksen</Label>
                                                <div className="mt-1 flex items-center gap-2">
                                                    <input
                                                        type="color"
                                                        aria-label="Pilih warna aksen kustom"
                                                        value={invitation.custom_accent_color || '#7F2B2B'}
                                                        onChange={(e) => updateField('custom_accent_color', e.target.value)}
                                                        className="h-9 w-12 cursor-pointer rounded-sm border border-[#E5DFD5] bg-white p-0.5"
                                                    />
                                                    <Input
                                                        value={invitation.custom_accent_color || '#7F2B2B'}
                                                        onChange={(e) => updateField('custom_accent_color', e.target.value)}
                                                        placeholder="#7F2B2B"
                                                        className="h-8 font-mono text-xs"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Font Preset */}
                                <div>
                                    <Label className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7F2B2B]">Pasangan Huruf</Label>
                                    <div className="mt-2 grid gap-2">
                                        {(Object.entries(FONT_PRESETS) as Array<[ThemeFontKey, { label: string; display: string }]>).map(
                                            ([key, preset]) => (
                                                <button
                                                    key={key}
                                                    type="button"
                                                    onClick={() => updateField('theme_font', key)}
                                                    className={`flex cursor-pointer items-center justify-between rounded-sm border px-3 py-2 text-left text-xs ${
                                                        invitation.theme_font === key
                                                            ? 'border-[#7F2B2B] bg-[#FAF8F5] font-medium'
                                                            : 'border-[#E5DFD5] hover:bg-[#FAF8F5]'
                                                    }`}
                                                >
                                                    <span>{preset.label}</span>
                                                    <span style={{ fontFamily: preset.display }} className="text-base text-[#1C1917]">
                                                        Aa Bb
                                                    </span>
                                                </button>
                                            ),
                                        )}
                                    </div>
                                </div>

                                {/* Section Toggles */}
                                <div className="space-y-3 border-t border-[#E5DFD5] pt-5">
                                    <Label className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7F2B2B]">Atur Bagian Undangan</Label>
                                    {SECTION_LABELS.map((item) => (
                                        <div key={item.key} className="flex items-center justify-between rounded-sm border border-[#E5DFD5] px-3 py-2.5">
                                            <span className="text-xs font-medium text-[#1C1917]">{item.label}</span>
                                            <Switch
                                                checked={invitation.sections_visibility[item.key]}
                                                onCheckedChange={(checked) => handleToggleSection(item.key, checked)}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}

                        {activeTab === 'mempelai' && (
                            <div className="space-y-5">
                                <div>
                                    <Label className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7F2B2B]">Preset Salam 1-Klik</Label>
                                    {invitation.event_type === 'wedding' ? (
                                        <div className="mt-2 flex flex-wrap gap-1.5">
                                            {GREETING_PRESETS.map((preset) => (
                                                <button
                                                    key={preset.key}
                                                    type="button"
                                                    onClick={() =>
                                                        setInvitation((prev) => ({
                                                            ...prev,
                                                            opening_greeting: preset.opening_greeting,
                                                            quote: preset.quote,
                                                        }))
                                                    }
                                                    className="cursor-pointer rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] px-2.5 py-1 text-xs text-[#1C1917] hover:border-[#7F2B2B]"
                                                >
                                                    {preset.label}
                                                </button>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="mt-2 text-xs text-[#57534E]">
                                            Sapaan contoh untuk jenis acara ini sudah disiapkan. Anda dapat mengubahnya langsung di kolom bawah.
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-3">
                                    <div>
                                        <Label className="text-xs">{eventConfig.primaryLabel}</Label>
                                        <Input
                                            value={invitation.groom_name}
                                            onChange={(e) => updateField('groom_name', e.target.value)}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-xs">{eventConfig.primaryNicknameLabel}</Label>
                                        <Input
                                            value={invitation.groom_nickname}
                                            onChange={(e) => updateField('groom_nickname', e.target.value)}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-xs">{eventConfig.primaryParentsLabel}</Label>
                                        <Input
                                            value={invitation.groom_parents ?? ''}
                                            onChange={(e) => updateField('groom_parents', e.target.value)}
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-3 border-t border-[#E5DFD5] pt-4">
                                    <div>
                                        <Label className="text-xs">{eventConfig.secondaryLabel}</Label>
                                        <Input
                                            value={invitation.bride_name}
                                            onChange={(e) => updateField('bride_name', e.target.value)}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-xs">{eventConfig.secondaryNicknameLabel}</Label>
                                        <Input
                                            value={invitation.bride_nickname}
                                            onChange={(e) => updateField('bride_nickname', e.target.value)}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-xs">{eventConfig.secondaryParentsLabel}</Label>
                                        <Input
                                            value={invitation.bride_parents ?? ''}
                                            onChange={(e) => updateField('bride_parents', e.target.value)}
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-3 border-t border-[#E5DFD5] pt-4">
                                    <div>
                                        <Label className="text-xs">Salam Pembuka</Label>
                                        <Textarea
                                            rows={3}
                                            value={invitation.opening_greeting ?? ''}
                                            onChange={(e) => updateField('opening_greeting', e.target.value)}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-xs">Kutipan / Doa</Label>
                                        <Textarea
                                            rows={3}
                                            value={invitation.quote ?? ''}
                                            onChange={(e) => updateField('quote', e.target.value)}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-xs">Kalimat Penutup</Label>
                                        <Textarea
                                            rows={2}
                                            value={invitation.closing_text ?? ''}
                                            onChange={(e) => updateField('closing_text', e.target.value)}
                                            className="mt-1"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'acara' && (
                            <div className="space-y-4">
                                {invitation.events.map((ev, idx) => (
                                    <div key={ev.id} className="space-y-3 rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-4">
                                        <div className="flex items-center justify-between">
                                            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7F2B2B]">
                                                Acara {idx + 1}
                                            </span>
                                            {invitation.events.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveEvent(idx)}
                                                    className="cursor-pointer text-[#57534E] hover:text-[#B91C1C]"
                                                >
                                                    <Trash2 className="size-3.5" strokeWidth={1.5} />
                                                </button>
                                            )}
                                        </div>
                                        <Input
                                            value={ev.title}
                                            onChange={(e) => handleEventChange(idx, 'title', e.target.value)}
                                            placeholder="Judul Acara"
                                        />
                                        <div className="grid grid-cols-2 gap-2">
                                            <Input
                                                type="date"
                                                value={ev.date}
                                                onChange={(e) => handleEventChange(idx, 'date', e.target.value)}
                                            />
                                            <select
                                                value={ev.timezone}
                                                onChange={(e) => handleEventChange(idx, 'timezone', e.target.value as IndonesianTimezone)}
                                                className="h-9 rounded-sm border border-[#E5DFD5] bg-white px-2.5 text-xs"
                                            >
                                                <option value="Asia/Jakarta">WIB</option>
                                                <option value="Asia/Makassar">WITA</option>
                                                <option value="Asia/Jayapura">WIT</option>
                                            </select>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <Input
                                                type="time"
                                                value={ev.start_time}
                                                onChange={(e) => handleEventChange(idx, 'start_time', e.target.value)}
                                            />
                                            <Input
                                                type="time"
                                                value={ev.end_time}
                                                onChange={(e) => handleEventChange(idx, 'end_time', e.target.value)}
                                            />
                                        </div>
                                        <Input
                                            value={ev.venue_name}
                                            onChange={(e) => handleEventChange(idx, 'venue_name', e.target.value)}
                                            placeholder="Nama Tempat / Gedung"
                                        />
                                        <Textarea
                                            rows={2}
                                            value={ev.address}
                                            onChange={(e) => handleEventChange(idx, 'address', e.target.value)}
                                            placeholder="Alamat Lengkap"
                                        />
                                    </div>
                                ))}

                                {invitation.events.length < 3 && (
                                    <Button type="button" variant="outline" size="sm" onClick={handleAddEvent} className="w-full">
                                        <Plus className="size-3.5" strokeWidth={1.5} />
                                        Tambah Acara (Maks. 3)
                                    </Button>
                                )}
                            </div>
                        )}

                        {activeTab === 'musik' && (
                            <div className="space-y-5">
                                {/* Locked Photo Upload */}
                                <div className="rounded-sm border border-dashed border-[#E5DFD5] bg-[#FAF8F5] p-4">
                                    <div className="flex items-start gap-3">
                                        <Lock className="mt-0.5 size-4 shrink-0 text-[#7F2B2B]" strokeWidth={1.5} />
                                        <div>
                                            <p className="text-xs font-semibold text-[#1C1917]">Unggah Foto &amp; MP3 Pribadi Tersedia Setelah Daftar</p>
                                            <p className="mt-1 text-[11px] leading-relaxed text-[#57534E]">
                                                Selama mode coba tanpa daftar, Anda dapat memilih musik pustaka di bawah ini. Periksa keterangan lisensinya sebelum digunakan. Simpan draft ke
                                                akun untuk mengunggah foto sampul, galeri, QRIS, dan MP3 sendiri.
                                            </p>
                                            <Button type="button" size="sm" variant="outline" onClick={handleSaveToAccount} className="mt-3">
                                                <Upload className="size-3.5" strokeWidth={1.5} />
                                                Daftar &amp; Unggah Foto
                                            </Button>
                                        </div>
                                    </div>
                                </div>

                                {/* Licensed Library Tracks */}
                                <div>
                                    <Label className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7F2B2B]">
                                        Pustaka Musik Bawaan (Bebas Royalti)
                                    </Label>

                                    <div className="mt-2 flex flex-wrap gap-1.5">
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
                                        <div className="mt-2 rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-4 text-center text-xs text-[#57534E]">
                                            Belum ada lagu pada kategori ini.
                                        </div>
                                    ) : (
                                    <div className="mt-2 space-y-2">
                                        {filteredMusicTracks.map((track) => {
                                            const isSelected = invitation.music_path === track.path;
                                            const isPlaying = playingTrackPath === track.path;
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
                                                            onClick={() => handlePreviewTrack(track)}
                                                            aria-label={isPlaying ? 'Jeda lagu' : 'Putar pratinjau'}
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
                                                        onClick={() => handleSelectTrack(track)}
                                                    >
                                                        <Music className="size-3" strokeWidth={1.5} />
                                                        {isSelected ? 'Dipilih' : 'Pilih'}
                                                    </Button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'hadiah' && (
                            <div className="space-y-4">
                                <div>
                                    <Label className="text-xs">Alamat Kirim Kado Fisik (Opsional)</Label>
                                    <Textarea
                                        rows={3}
                                        value={invitation.gift_address ?? ''}
                                        onChange={(e) => updateField('gift_address', e.target.value)}
                                        className="mt-1"
                                    />
                                </div>
                                <div className="rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-3.5 text-xs text-[#57534E]">
                                    Simpan draft ke akun Anda untuk mengelola banyak rekening bank serta mengunggah gambar QRIS.
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                {/* Right Panel — Live Preview (Desktop) */}
                <section className="hidden flex-1 flex-col bg-[#F2EDE4] lg:flex">
                    <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#E5DFD5] bg-white px-4">
                        <div className="flex items-center gap-2">
                            <div className="inline-flex rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-0.5">
                                <button
                                    type="button"
                                    onClick={() => setDevice('mobile')}
                                    className={`inline-flex cursor-pointer items-center gap-1 rounded-sm px-2.5 py-1 text-xs ${
                                        device === 'mobile' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                    }`}
                                >
                                    <Smartphone className="size-3.5" strokeWidth={1.5} />
                                    HP (390px)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDevice('desktop')}
                                    className={`inline-flex cursor-pointer items-center gap-1 rounded-sm px-2.5 py-1 text-xs ${
                                        device === 'desktop' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                    }`}
                                >
                                    <Monitor className="size-3.5" strokeWidth={1.5} />
                                    Laptop
                                </button>
                            </div>
                            <div className="inline-flex rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-0.5">
                                <button
                                    type="button"
                                    onClick={() => setMode('animated')}
                                    className={`cursor-pointer rounded-sm px-2.5 py-1 text-xs ${
                                        mode === 'animated' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                    }`}
                                >
                                    Mode Link
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setMode('static')}
                                    className={`cursor-pointer rounded-sm px-2.5 py-1 text-xs ${
                                        mode === 'static' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                    }`}
                                >
                                    Mode PDF
                                </button>
                            </div>
                        </div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Pratinjau Langsung</span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6">
                        <div
                            className={`mx-auto overflow-hidden border border-[#1C1917]/15 bg-white transition-all ${
                                device === 'mobile' ? 'max-w-[390px]' : 'max-w-3xl'
                            }`}
                        >
                            <TemplateRenderer invitationData={invitation} guestName="Tamu Undangan" mode={mode} isEditorPreview />
                        </div>
                    </div>
                </section>
            </div>

            {/* Mobile Floating Preview Button */}
            <div className="fixed right-4 bottom-4 left-4 z-30 lg:hidden">
                <Button className="w-full" onClick={() => setMobilePreviewOpen(true)}>
                    <Eye className="size-4" strokeWidth={1.5} />
                    Lihat Hasil Undangan
                </Button>
            </div>

            {/* Mobile Fullscreen Preview Overlay */}
            {mobilePreviewOpen && (
                <div className="fixed inset-0 z-50 flex flex-col bg-[#F2EDE4] lg:hidden">
                    <div className="flex h-14 items-center justify-between border-b border-[#E5DFD5] bg-white px-4">
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7F2B2B]">Pratinjau Undangan</span>
                        <Button size="sm" variant="outline" onClick={() => setMobilePreviewOpen(false)}>
                            <X className="size-3.5" strokeWidth={1.5} />
                            Kembali Edit
                        </Button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-3">
                        <div className="mx-auto max-w-[390px] border border-[#1C1917]/15 bg-white">
                            <TemplateRenderer invitationData={invitation} guestName="Tamu Undangan" mode={mode} isEditorPreview />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

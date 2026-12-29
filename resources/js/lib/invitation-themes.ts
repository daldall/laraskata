import type { CSSProperties } from 'react';
import type { IndonesianTimezone, InvitationData, TemplateItem, ThemeFontKey, ThemePaletteKey } from '@/types/invitation';

export interface PaletteDefinition {
    key: Exclude<ThemePaletteKey, 'template_default' | 'custom'>;
    label: string;
    description: string;
    bg: string;
    surface: string;
    text: string;
    muted: string;
    accent: string;
    border: string;
}

export interface FontPresetDefinition {
    key: Exclude<ThemeFontKey, 'template_default'>;
    label: string;
    description: string;
    display: string;
    body: string;
    sampleDisplay: string;
}

export const PALETTE_PRESETS: Record<Exclude<ThemePaletteKey, 'template_default' | 'custom'>, PaletteDefinition> = {
    'ivory-classic': {
        key: 'ivory-classic',
        label: 'Gading Klasik',
        description: 'Krem hangat & merah marun editorial',
        bg: '#FAF8F5',
        surface: '#FFFFFF',
        text: '#1C1917',
        muted: '#57534E',
        accent: '#7F2B2B',
        border: '#E5DFD5',
    },
    'sage-garden': {
        key: 'sage-garden',
        label: 'Taman Sage',
        description: 'Hijau daun lembut & putih alami',
        bg: '#F3F6F2',
        surface: '#FFFFFF',
        text: '#1E2821',
        muted: '#5A6B5D',
        accent: '#4A5D4E',
        border: '#D7E0D5',
    },
    'dusty-mauve': {
        key: 'dusty-mauve',
        label: 'Mawar Senja',
        description: 'Ros lembut & plum romantis',
        bg: '#FBF6F7',
        surface: '#FFFFFF',
        text: '#2A1F24',
        muted: '#6E5961',
        accent: '#8C4A5E',
        border: '#EADCE0',
    },
    'midnight-navy': {
        key: 'midnight-navy',
        label: 'Biru Malam',
        description: 'Biru dongker formal & abu mutiara',
        bg: '#F4F6F9',
        surface: '#FFFFFF',
        text: '#141B29',
        muted: '#4E5B73',
        accent: '#1E3A5F',
        border: '#DCE2EC',
    },
    'warm-terracotta': {
        key: 'warm-terracotta',
        label: 'Terakota Hangat',
        description: 'Cokelat soga & krem gading Nusantara',
        bg: '#FAF4EE',
        surface: '#FFFFFF',
        text: '#2D1E16',
        muted: '#70584B',
        accent: '#9A4A2E',
        border: '#E9DDD0',
    },
};

export const FONT_PRESETS: Record<Exclude<ThemeFontKey, 'template_default'>, FontPresetDefinition> = {
    'editorial-serif': {
        key: 'editorial-serif',
        label: 'Editorial Majalah',
        description: 'Cormorant Garamond & Plus Jakarta Sans',
        display: "'Cormorant Garamond', Georgia, serif",
        body: "'Plus Jakarta Sans', system-ui, sans-serif",
        sampleDisplay: 'Rizky & Nadia',
    },
    'modern-clean': {
        key: 'modern-clean',
        label: 'Modern Bersih',
        description: 'DM Sans & Plus Jakarta Sans',
        display: "'DM Sans', system-ui, sans-serif",
        body: "'Plus Jakarta Sans', system-ui, sans-serif",
        sampleDisplay: 'Rizky & Nadia',
    },
    'romantic-script': {
        key: 'romantic-script',
        label: 'Romantis Kaligrafi',
        description: 'Great Vibes & Lora',
        display: "'Great Vibes', 'Cormorant Garamond', cursive",
        body: "'Lora', Georgia, serif",
        sampleDisplay: 'Rizky & Nadia',
    },
    'classic-heritage': {
        key: 'classic-heritage',
        label: 'Klasik Warisan',
        description: 'Playfair Display & Lora',
        display: "'Playfair Display', Georgia, serif",
        body: "'Lora', Georgia, serif",
        sampleDisplay: 'Rizky & Nadia',
    },
};

export const TIMEZONE_LABELS: Record<IndonesianTimezone, string> = {
    'Asia/Jakarta': 'WIB',
    'Asia/Makassar': 'WITA',
    'Asia/Jayapura': 'WIT',
};

export function resolvePalette(invitation: Pick<InvitationData, 'theme_palette' | 'custom_accent_color' | 'custom_background_color'>, template?: TemplateItem): PaletteDefinition {
    const templateDefault = (template?.default_palette ?? 'ivory-classic') as Exclude<ThemePaletteKey, 'template_default' | 'custom'>;

    if (invitation.theme_palette === 'custom') {
        const base = PALETTE_PRESETS[templateDefault] ?? PALETTE_PRESETS['ivory-classic'];
        const accent = /^#[0-9A-Fa-f]{6}$/.test(invitation.custom_accent_color ?? '') ? (invitation.custom_accent_color as string) : base.accent;
        const bg = /^#[0-9A-Fa-f]{6}$/.test(invitation.custom_background_color ?? '') ? (invitation.custom_background_color as string) : base.bg;
        return {
            ...base,
            accent,
            bg,
        };
    }

    const key = invitation.theme_palette === 'template_default' ? templateDefault : invitation.theme_palette;
    return PALETTE_PRESETS[key as keyof typeof PALETTE_PRESETS] ?? PALETTE_PRESETS['ivory-classic'];
}

export function resolveFontPreset(invitation: Pick<InvitationData, 'theme_font'>, template?: TemplateItem): FontPresetDefinition {
    const templateDefault = (template?.default_font ?? 'editorial-serif') as Exclude<ThemeFontKey, 'template_default'>;
    const key = invitation.theme_font === 'template_default' ? templateDefault : invitation.theme_font;

    return FONT_PRESETS[key as keyof typeof FONT_PRESETS] ?? FONT_PRESETS['editorial-serif'];
}

export function resolveTemplateCssVars(invitation: InvitationData, template?: TemplateItem): CSSProperties {
    const palette = resolvePalette(invitation, template ?? invitation.template);
    const fonts = resolveFontPreset(invitation, template ?? invitation.template);

    return {
        '--tpl-bg': palette.bg,
        '--tpl-surface': palette.surface,
        '--tpl-text': palette.text,
        '--tpl-muted': palette.muted,
        '--tpl-accent': palette.accent,
        '--tpl-border': palette.border,
        '--tpl-font-display': fonts.display,
        '--tpl-font-body': fonts.body,
    } as CSSProperties;
}

export function formatIndonesianDate(dateString: string): string {
    if (!dateString) return 'Tanggal belum diatur';
    const parsed = new Date(`${dateString}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return dateString;

    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(parsed);
}

export function formatShortDate(dateString: string): string {
    if (!dateString) return '—';
    const parsed = new Date(`${dateString}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return dateString;

    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(parsed);
}

export function getSampleInvitation(template: TemplateItem): InvitationData {
    return {
        id: 0,
        user_id: 0,
        template_id: template.id,
        template,
        event_type: 'wedding',
        slug: 'rizky-nadia',
        status: 'published',
        published_at: null,
        theme_palette: 'template_default',
        custom_accent_color: null,
        custom_background_color: null,
        theme_font: 'template_default',
        sections_visibility: {
            couple_photos: true,
            quote: true,
            countdown: true,
            gallery: true,
            gift: true,
            rsvp: true,
        },
        groom_name: 'Rizky Pratama Wijaya, S.T.',
        groom_nickname: 'Rizky',
        groom_parents: 'Putra pertama dari Bapak Hendra Wijaya & Ibu Ratna Sari',
        groom_photo: null,
        bride_name: 'Nadia Kusuma Wardhani, S.Ars.',
        bride_nickname: 'Nadia',
        bride_parents: 'Putri kedua dari Bapak Bambang Kusuma & Ibu Dewi Lestari',
        bride_photo: null,
        cover_photo: null,
        opening_greeting:
            "Assalamu'alaikum Warahmatullahi Wabarakatuh. Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami.",
        quote: '“Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.” — QS. Ar-Rum: 21',
        closing_text: 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu.',
        events: [
            {
                id: 'akad',
                title: 'Akad Nikah',
                date: '2026-06-14',
                start_time: '08:00',
                end_time: '10:00',
                timezone: 'Asia/Jakarta',
                venue_name: 'Masjid Agung Al-Azhar',
                address: 'Jl. Sisingamangaraja No. 1, Kebayoran Baru, Jakarta Selatan',
                maps_url: 'https://maps.google.com/?q=Masjid+Agung+Al+Azhar+Jakarta',
            },
            {
                id: 'resepsi',
                title: 'Resepsi Pernikahan',
                date: '2026-06-14',
                start_time: '11:00',
                end_time: '14:00',
                timezone: 'Asia/Jakarta',
                venue_name: 'Glass House Plataran Menteng',
                address: 'Jl. HOS. Cokroaminoto No. 42, Menteng, Jakarta Pusat',
                maps_url: 'https://maps.google.com/?q=Plataran+Menteng+Jakarta',
            },
        ],
        gallery: [],
        music_enabled: false,
        music_path: null,
        music_title: null,
        gift_accounts: [
            {
                bank: 'BCA',
                account_number: '5240981234',
                account_name: 'Rizky Pratama Wijaya',
            },
        ],
        qris_path: null,
        gift_address: 'Jl. Kemang Timur No. 18, Pasar Minggu, Jakarta Selatan 12510',
    };
}

export type ThemePaletteKey =
    | 'template_default'
    | 'ivory-classic'
    | 'sage-garden'
    | 'dusty-mauve'
    | 'midnight-navy'
    | 'warm-terracotta'
    | 'custom';

export type ThemeFontKey =
    | 'template_default'
    | 'editorial-serif'
    | 'modern-clean'
    | 'romantic-script'
    | 'classic-heritage';

export type IndonesianTimezone = 'Asia/Jakarta' | 'Asia/Makassar' | 'Asia/Jayapura';

export interface SectionsVisibility {
    couple_photos: boolean;
    quote: boolean;
    countdown: boolean;
    gallery: boolean;
    gift: boolean;
    rsvp: boolean;
}

export interface EventItem {
    id: string;
    title: string;
    date: string;
    start_time: string;
    end_time: string;
    timezone: IndonesianTimezone;
    venue_name: string;
    address: string;
    maps_url: string;
}

export interface GiftAccount {
    bank: string;
    account_number: string;
    account_name: string;
}

export interface TemplateItem {
    id: number;
    slug: string;
    name: string;
    category: string;
    description: string;
    component_key: 'editorial-serif' | 'botanical-sage' | 'modern-monochrome' | 'warm-heritage' | string;
    thumbnail_url: string | null;
    default_palette: ThemePaletteKey;
    default_font: ThemeFontKey;
    is_active: boolean;
    tier?: 'free' | 'pro';
    badge_label?: string | null;
    sort_order?: number;
}

export type EventTypeKey = 'wedding' | 'engagement' | 'aqiqah' | 'khitanan' | 'birthday';

export type ClientApprovalStatus = 'none' | 'pending' | 'approved' | 'revision';

export interface MusicTrackItem {
    id: number;
    title: string;
    artist: string | null;
    path: string;
    license_note: string | null;
    duration_label: string | null;
    is_active: boolean;
}

export interface InvitationData {
    id: number;
    user_id: number;
    template_id: number;
    template?: TemplateItem;
    event_type: EventTypeKey | string;
    slug: string;
    status: 'draft' | 'published';
    published_at: string | null;
    theme_palette: ThemePaletteKey;
    custom_accent_color: string | null;
    custom_background_color: string | null;
    theme_font: ThemeFontKey;
    sections_visibility: SectionsVisibility;
    groom_name: string;
    groom_nickname: string;
    groom_parents: string | null;
    groom_photo: string | null;
    bride_name: string;
    bride_nickname: string;
    bride_parents: string | null;
    bride_photo: string | null;
    cover_photo: string | null;
    opening_greeting: string | null;
    quote: string | null;
    closing_text: string | null;
    events: EventItem[];
    gallery: string[] | null;
    music_enabled: boolean;
    music_path: string | null;
    music_title: string | null;
    gift_accounts: GiftAccount[] | null;
    qris_path: string | null;
    gift_address: string | null;
    thank_you_enabled?: boolean;
    thank_you_message?: string | null;
    guest_album_enabled?: boolean;
    hide_watermark?: boolean;
    client_name?: string | null;
    client_review_token?: string | null;
    client_approval_status?: ClientApprovalStatus;
    client_approval_note?: string | null;
    client_approved_at?: string | null;
    updated_at?: string;
}

export type InvitationRole = 'owner' | 'editor' | 'panitia';

export interface GuestPhotoItem {
    id: number;
    invitation_id: number;
    guest_id: number | null;
    uploader_name: string | null;
    caption: string | null;
    path: string;
    is_approved: boolean;
    created_at: string;
    guest?: { id: number; name: string } | null;
}

export interface CollaboratorItem {
    id: number;
    user_id: number;
    name: string;
    email: string;
    role: 'editor' | 'panitia';
    created_at: string | null;
}

export interface GuestData {
    id: number;
    invitation_id: number;
    name: string;
    phone: string | null;
    group_name: string | null;
    session_label: string | null;
    token: string;
    sent_at: string | null;
    opened_at: string | null;
    checked_in_at: string | null;
}

export interface RsvpItem {
    id: number;
    invitation_id: number;
    guest_id: number | null;
    guest_name: string;
    status: 'hadir' | 'tidak_hadir' | 'ragu';
    guest_count: number;
    message: string | null;
    is_hidden: boolean;
    created_at: string;
}

export interface TemplateProps {
    invitationData: InvitationData;
    guestName: string;
    sessionLabel?: string | null;
    mode: 'animated' | 'static';
    isEditorPreview?: boolean;
    onSelectSection?: (sectionKey: string) => void;
    rsvps?: RsvpItem[];
    onOpenInvitation?: () => void;
    onSubmitRsvp?: (payload: {
        guest_name: string;
        status: 'hadir' | 'tidak_hadir' | 'ragu';
        guest_count: number;
        message: string;
    }) => Promise<void>;
    existingRsvp?: RsvpItem | null;
}

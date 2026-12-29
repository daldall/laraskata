import { LucideIcon } from 'lucide-react';

export interface NotificationData {
    invitation_id?: number;
    invitation_title?: string;
    rsvp_id?: number;
    guest_name?: string;
    status?: string;
    status_label?: string;
    guest_count?: number;
    message?: string | null;
    is_updated?: boolean;
    url?: string;
}

export interface NotificationItem {
    id: string;
    data: NotificationData;
    read_at: string | null;
    created_at: string;
}

export interface Auth {
    user: User;
    unread_notifications_count?: number;
    notifications?: NotificationItem[];
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface FlashMessages {
    success?: string | null;
    error?: string | null;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    flash?: FlashMessages;
    activePlan?: PlanSummary;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    google_id?: string | null;
    avatar?: string | null;
    plan?: 'free' | 'pro' | 'vendor';
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    role?: 'user' | 'admin';
    [key: string]: unknown;
}

export interface PlanSummary {
    plan: {
        id: number | null;
        slug: string;
        name: string;
        tagline?: string | null;
        price: number;
        duration_days: number | null;
        is_featured: boolean;
    };
    limits: {
        max_invitations: number;
        max_gallery_photos: number;
        max_events: number;
        allow_music: boolean;
        allow_pdf_export: boolean;
        allow_custom_color: boolean;
        allow_qris_gift: boolean;
        allow_pro_templates: boolean;
        show_watermark: boolean;
    };
}

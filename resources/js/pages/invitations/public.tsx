import { GuestQrPass } from '@/components/GuestQrPass';
import { PostEventPublicSection } from '@/components/PostEventPublicSection';
import { TemplateRenderer } from '@/components/templates/TemplateRenderer';
import { getInvitationDisplayTitle } from '@/lib/event-types';
import { getCsrfHeaders } from '@/lib/greeting-presets';
import type { GuestPhotoItem, InvitationData, RsvpItem } from '@/types/invitation';
import { Head, Link } from '@inertiajs/react';
import { Disc3, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface PublicInvitationProps {
    invitation: InvitationData;
    guestName: string;
    sessionLabel?: string | null;
    guestToken?: string | null;
    existingRsvp?: RsvpItem | null;
    rsvps: RsvpItem[];
    guestPhotos?: GuestPhotoItem[];
    isOwnerPreview: boolean;
    showWatermark?: boolean;
    eventTypeLabel?: string;
}

export default function PublicInvitation({
    invitation,
    guestName,
    sessionLabel,
    guestToken,
    existingRsvp: initialExistingRsvp,
    rsvps: initialRsvps,
    guestPhotos = [],
    isOwnerPreview,
    showWatermark = true,
    eventTypeLabel = 'Pernikahan',
}: PublicInvitationProps) {
    const displayTitle = getInvitationDisplayTitle(invitation);
    const [rsvps, setRsvps] = useState<RsvpItem[]>(initialRsvps);
    const [existingRsvp, setExistingRsvp] = useState<RsvpItem | null>(initialExistingRsvp ?? null);
    const [isOpened, setIsOpened] = useState(false);

    const hasAudio = Boolean(invitation.music_enabled && invitation.music_path);
    const [isPlaying, setIsPlaying] = useState(false);
    const wasPlayingBeforeHideRef = useRef(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const openedTrackedRef = useRef(false);

    // Lightweight 20s polling for new guest wishes
    useEffect(() => {
        if (invitation.status !== 'published') return;

        const interval = window.setInterval(async () => {
            try {
                const response = await fetch(route('public.invitation.rsvps', invitation.slug), {
                    headers: { Accept: 'application/json' },
                });
                if (!response.ok) return;
                const data = await response.json();
                if (Array.isArray(data.rsvps)) {
                    setRsvps(data.rsvps);
                }
            } catch {
                // Ignore silent polling errors
            }
        }, 20000);

        return () => window.clearInterval(interval);
    }, [invitation.slug, invitation.status]);

    // Pause audio when tab is hidden, resume if previously playing
    useEffect(() => {
        if (!hasAudio) return;

        const handleVisibility = () => {
            const audio = audioRef.current;
            if (!audio) return;

            if (document.hidden) {
                wasPlayingBeforeHideRef.current = !audio.paused;
                if (!audio.paused) {
                    audio.pause();
                    setIsPlaying(false);
                }
            } else if (wasPlayingBeforeHideRef.current) {
                audio
                    .play()
                    .then(() => setIsPlaying(true))
                    .catch(() => setIsPlaying(false));
            }
        };

        document.addEventListener('visibilitychange', handleVisibility);
        return () => document.removeEventListener('visibilitychange', handleVisibility);
    }, [hasAudio]);

    const handleOpenInvitation = () => {
        setIsOpened(true);

        // Synchronous play call inside click gesture
        if (hasAudio && audioRef.current) {
            audioRef.current
                .play()
                .then(() => setIsPlaying(true))
                .catch(() => setIsPlaying(false));
        }

        if (!openedTrackedRef.current && guestToken && !isOwnerPreview) {
            openedTrackedRef.current = true;
            void fetch(route('public.invitation.opened', invitation.slug), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    ...getCsrfHeaders(),
                },
                body: JSON.stringify({ token: guestToken }),
            }).catch(() => {});
        }
    };

    const toggleAudio = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (audio.paused) {
            audio
                .play()
                .then(() => setIsPlaying(true))
                .catch(() => setIsPlaying(false));
        } else {
            audio.pause();
            setIsPlaying(false);
            wasPlayingBeforeHideRef.current = false;
        }
    };

    const handleSubmitRsvp = async (payload: {
        guest_name: string;
        status: 'hadir' | 'tidak_hadir' | 'ragu';
        guest_count: number;
        message: string;
    }) => {
        const response = await fetch(route('public.invitation.rsvp', invitation.slug), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                ...getCsrfHeaders(),
            },
            body: JSON.stringify({
                ...payload,
                guest_token: guestToken ?? null,
                website: '', // honeypot field
            }),
        });

        if (!response.ok) {
            throw new Error('RSVP failed');
        }

        const result = await response.json();
        if (Array.isArray(result.rsvps)) {
            setRsvps(result.rsvps);
        }
        if (result.rsvp && guestToken) {
            setExistingRsvp(result.rsvp);
        }
    };

    return (
        <>
            <Head title={`Undangan ${eventTypeLabel} ${displayTitle}`} />

            {/* Owner Draft Preview Banner */}
            {isOwnerPreview && invitation.status === 'draft' && (
                <div className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DFD5] bg-[#1C1917] px-4 py-2 text-xs text-[#FAF8F5]">
                    <span>Mode Pratinjau Pemilik (Belum Tayang — hanya Anda yang bisa melihat halaman ini)</span>
                    <Link href={route('invitations.edit', invitation.id)} className="underline">
                        Kembali ke Editor
                    </Link>
                </div>
            )}

            {/* Pre-mounted audio element for reliable synchronous play on Cover Gate click */}
            {hasAudio && invitation.music_path && <audio ref={audioRef} src={invitation.music_path} loop preload="auto" />}

            <TemplateRenderer
                invitationData={invitation}
                guestName={guestName}
                sessionLabel={sessionLabel}
                mode="animated"
                rsvps={rsvps}
                existingRsvp={existingRsvp}
                onOpenInvitation={handleOpenInvitation}
                onSubmitRsvp={handleSubmitRsvp}
            />

            {/* Fase 2: Personal Check-in QR Pass for attending token guests */}
            {guestToken && existingRsvp?.status === 'hadir' && (
                <GuestQrPass
                    token={guestToken}
                    guestName={guestName}
                    sessionLabel={sessionLabel}
                    coupleTitle={displayTitle}
                />
            )}

            {/* Fase 2: Post-event Thank-You & Guest Photo Album */}
            <PostEventPublicSection invitation={invitation} guestName={guestName} guestToken={guestToken} photos={guestPhotos} />

            {/* Fase 3: Subtle editorial branding footer (hidden on Pro / Vendor when turned off) */}
            {showWatermark && (
                <footer className="border-t border-[#E5DFD5] bg-[#FAF8F5] px-4 py-6 text-center">
                    <Link
                        href={route('home')}
                        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#57534E] transition-colors hover:text-[#1C1917]"
                    >
                        <span>Dibuat dengan</span>
                        <span className="font-serif text-xs font-semibold normal-case tracking-tight text-[#7F2B2B]">LarasKata</span>
                    </Link>
                </footer>
            )}

            {/* Floating Audio Controller */}
            {hasAudio && isOpened && (
                <div className="fixed right-4 bottom-4 z-40">
                    <button
                        type="button"
                        onClick={toggleAudio}
                        title={invitation.music_title || 'Musik Latar'}
                        aria-label={isPlaying ? 'Jeda musik latar' : 'Putar musik latar'}
                        className="group flex cursor-pointer items-center gap-2 rounded-sm border border-[#1C1917]/20 bg-white/95 px-3 py-2 text-xs font-medium text-[#1C1917] backdrop-blur-xs transition-colors hover:bg-[#FAF8F5]"
                    >
                        <Disc3 className={`size-4 text-[#7F2B2B] ${isPlaying ? 'animate-spin' : ''}`} strokeWidth={1.5} />
                        <span className="hidden max-w-[140px] truncate sm:inline">{invitation.music_title || 'Musik Latar'}</span>
                        {isPlaying ? <Pause className="size-3.5" strokeWidth={1.5} /> : <Play className="size-3.5" strokeWidth={1.5} />}
                    </button>
                </div>
            )}
        </>
    );
}

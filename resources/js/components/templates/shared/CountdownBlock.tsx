import { useEffect, useState } from 'react';
import { formatIndonesianDate, TIMEZONE_LABELS } from '@/lib/invitation-themes';
import type { EventItem } from '@/types/invitation';

interface CountdownBlockProps {
    events: EventItem[];
    mode: 'animated' | 'static';
}

interface TimeRemaining {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isPast: boolean;
}

function getTargetTimestamp(event?: EventItem): number | null {
    if (!event?.date) return null;
    const offsetMap: Record<string, string> = {
        'Asia/Jakarta': '+07:00',
        'Asia/Makassar': '+08:00',
        'Asia/Jayapura': '+09:00',
    };
    const offset = offsetMap[event.timezone] ?? '+07:00';
    const time = event.start_time || '08:00';
    const parsed = new Date(`${event.date}T${time}:00${offset}`).getTime();
    return Number.isNaN(parsed) ? null : parsed;
}

function calculateRemaining(targetMs: number | null): TimeRemaining {
    if (!targetMs) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
    }

    const diff = targetMs - Date.now();
    if (diff <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
    }

    return {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        isPast: false,
    };
}

export function CountdownBlock({ events, mode }: CountdownBlockProps) {
    const sortedEvents = [...events].sort((a, b) => `${a.date} ${a.start_time}`.localeCompare(`${b.date} ${b.start_time}`));
    const primaryEvent = sortedEvents[0];
    const targetMs = getTargetTimestamp(primaryEvent);

    const [remaining, setRemaining] = useState<TimeRemaining>(() => calculateRemaining(targetMs));

    useEffect(() => {
        if (mode === 'static') return;
        setRemaining(calculateRemaining(targetMs));
        const interval = window.setInterval(() => {
            setRemaining(calculateRemaining(targetMs));
        }, 1000);
        return () => window.clearInterval(interval);
    }, [mode, targetMs]);

    if (!primaryEvent) return null;

    if (mode === 'static') {
        return (
            <div
                className="break-inside-avoid border px-5 py-4 text-center"
                style={{
                    backgroundColor: 'var(--tpl-surface)',
                    borderColor: 'var(--tpl-border)',
                }}
            >
                <p className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--tpl-accent)' }}>
                    Menuju Hari Bahagia
                </p>
                <p className="mt-1.5 text-lg font-semibold" style={{ fontFamily: 'var(--tpl-font-display)', color: 'var(--tpl-text)' }}>
                    {formatIndonesianDate(primaryEvent.date)}
                </p>
                <p className="mt-1 text-xs" style={{ color: 'var(--tpl-muted)' }}>
                    Pukul {primaryEvent.start_time} {TIMEZONE_LABELS[primaryEvent.timezone] ?? 'WIB'} — {primaryEvent.venue_name}
                </p>
            </div>
        );
    }

    const units = [
        { label: 'Hari', value: remaining.days },
        { label: 'Jam', value: remaining.hours },
        { label: 'Menit', value: remaining.minutes },
        { label: 'Detik', value: remaining.seconds },
    ];

    return (
        <div
            className="border px-4 py-5 text-center"
            style={{
                backgroundColor: 'var(--tpl-surface)',
                borderColor: 'var(--tpl-border)',
            }}
        >
            <p className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--tpl-accent)' }}>
                {remaining.isPast ? 'Acara Telah Berlangsung' : 'Menghitung Hari Menuju Akad'}
            </p>
            <div className="mt-4 grid grid-cols-4 gap-2 @md:gap-4">
                {units.map((unit) => (
                    <div
                        key={unit.label}
                        className="border px-2 py-2.5"
                        style={{
                            borderColor: 'var(--tpl-border)',
                            backgroundColor: 'var(--tpl-bg)',
                        }}
                    >
                        <div className="text-2xl font-semibold @md:text-3xl" style={{ fontFamily: 'var(--tpl-font-display)', color: 'var(--tpl-text)' }}>
                            {String(unit.value).padStart(2, '0')}
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em]" style={{ color: 'var(--tpl-muted)' }}>
                            {unit.label}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

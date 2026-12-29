import { CalendarPlus, Clock, Download, MapPin } from 'lucide-react';
import { formatIndonesianDate, TIMEZONE_LABELS } from '@/lib/invitation-themes';
import type { EventItem } from '@/types/invitation';

interface EventSectionProps {
    events: EventItem[];
    coupleLabel: string;
    mode: 'animated' | 'static';
}

function buildGoogleCalendarUrl(event: EventItem, coupleLabel: string): string {
    const cleanDate = event.date.replace(/-/g, '');
    const start = `${cleanDate}T${(event.start_time || '08:00').replace(':', '')}00`;
    const end = `${cleanDate}T${(event.end_time || '10:00').replace(':', '')}00`;
    const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: `${event.title} — ${coupleLabel}`,
        dates: `${start}/${end}`,
        ctz: event.timezone || 'Asia/Jakarta',
        location: `${event.venue_name}, ${event.address}`,
        details: `Undangan ${coupleLabel}. Peta lokasi: ${event.maps_url || '-'}`,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function downloadIcsFile(event: EventItem, coupleLabel: string) {
    const cleanDate = event.date.replace(/-/g, '');
    const start = `${cleanDate}T${(event.start_time || '08:00').replace(':', '')}00`;
    const end = `${cleanDate}T${(event.end_time || '10:00').replace(':', '')}00`;
    const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//LarasKata//Digital Invitation//ID',
        'BEGIN:VEVENT',
        `UID:${event.id}-${cleanDate}@laraskata.com`,
        `DTSTAMP:${cleanDate}T000000Z`,
        `DTSTART;TZID=${event.timezone || 'Asia/Jakarta'}:${start}`,
        `DTEND;TZID=${event.timezone || 'Asia/Jakarta'}:${end}`,
        `SUMMARY:${event.title} - ${coupleLabel}`,
        `LOCATION:${event.venue_name}, ${event.address}`,
        `DESCRIPTION:Undangan ${coupleLabel}. Lokasi: ${event.maps_url || ''}`,
        'END:VEVENT',
        'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${event.id || 'acara'}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

export function EventSection({ events, coupleLabel, mode }: EventSectionProps) {
    return (
        <div className={`grid gap-4 ${events.length > 1 ? '@md:grid-cols-2' : 'grid-cols-1'}`}>
            {events.map((event, index) => {
                const tzLabel = TIMEZONE_LABELS[event.timezone] ?? 'WIB';

                return (
                    <div
                        key={event.id || index}
                        className="break-inside-avoid flex flex-col justify-between border p-5"
                        style={{
                            backgroundColor: 'var(--tpl-surface)',
                            borderColor: 'var(--tpl-border)',
                        }}
                    >
                        <div>
                            <p className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--tpl-accent)' }}>
                                0{index + 1} / Rangkaian Acara
                            </p>
                            <h3
                                className="mt-1.5 text-2xl font-semibold"
                                style={{ fontFamily: 'var(--tpl-font-display)', color: 'var(--tpl-text)' }}
                            >
                                {event.title}
                            </h3>

                            <div className="mt-4 space-y-2 text-xs leading-relaxed" style={{ color: 'var(--tpl-muted)' }}>
                                <p className="font-medium" style={{ color: 'var(--tpl-text)' }}>
                                    {formatIndonesianDate(event.date)}
                                </p>
                                <p className="flex items-center gap-2">
                                    <Clock className="size-3.5 shrink-0" strokeWidth={1.5} style={{ color: 'var(--tpl-accent)' }} />
                                    <span>
                                        {event.start_time} – {event.end_time} {tzLabel}
                                    </span>
                                </p>
                                <div className="flex items-start gap-2">
                                    <MapPin className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.5} style={{ color: 'var(--tpl-accent)' }} />
                                    <div>
                                        <p className="font-medium" style={{ color: 'var(--tpl-text)' }}>
                                            {event.venue_name}
                                        </p>
                                        <p className="mt-0.5">{event.address}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-2 pt-4" style={{ borderTop: '1px solid var(--tpl-border)' }}>
                            {event.maps_url && (
                                <a
                                    href={event.maps_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-90"
                                    style={{
                                        backgroundColor: 'var(--tpl-accent)',
                                        color: '#FAF8F5',
                                    }}
                                >
                                    <MapPin className="size-3.5" strokeWidth={1.5} />
                                    Buka Google Maps
                                </a>
                            )}

                            {mode === 'animated' && (
                                <>
                                    <a
                                        href={buildGoogleCalendarUrl(event, coupleLabel)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-80"
                                        style={{
                                            borderColor: 'var(--tpl-border)',
                                            color: 'var(--tpl-text)',
                                        }}
                                    >
                                        <CalendarPlus className="size-3.5" strokeWidth={1.5} />
                                        Google Calendar
                                    </a>
                                    <button
                                        type="button"
                                        onClick={() => downloadIcsFile(event, coupleLabel)}
                                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-80"
                                        style={{
                                            borderColor: 'var(--tpl-border)',
                                            color: 'var(--tpl-muted)',
                                        }}
                                    >
                                        <Download className="size-3.5" strokeWidth={1.5} />
                                        .ics
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

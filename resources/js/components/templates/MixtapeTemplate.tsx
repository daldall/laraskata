import type { TemplateProps } from '@/types/invitation';
import { accent, display, Guest, muted, surface, TemplateShell, type TemplateDesign } from './TemplateShell';

/*
 * Mixtape: undangan bergaya pemutar musik. Tombol pemutar hanya hiasan.
 * Saran warna tema: bg #120b1f, text #f5eefe, accent #ff6fae, muted #a99bc0, border #33254d, surface #1d1330
 */

const Equalizer = () => (
    <span aria-hidden="true" className="mx-auto flex h-7 w-fit items-end gap-1">
        {[60, 100, 45, 80, 55, 90, 40].map((height, i) => (
            <span key={i} className="w-1 origin-bottom rounded-full" style={{ height: `${height}%`, backgroundColor: 'var(--tpl-accent)', animation: `tpl-eq ${0.7 + (i % 3) * 0.25}s ease-in-out -${i * 0.17}s infinite` }} />
        ))}
    </span>
);

/** Piringan hitam yang keluar dari balik sampul lalu berputar. */
const Vinyl = ({ animated }: { animated: boolean }) => (
    <div aria-hidden="true" className="absolute top-[4%] right-0 aspect-square h-[92%]" style={animated ? { animation: 'tpl-slide 1.4s ease-out 0.6s both' } : undefined}>
        <div
            className="flex h-full w-full items-center justify-center rounded-full shadow-lg"
            style={{
                background: 'conic-gradient(from 20deg, transparent 0 8%, rgba(255,255,255,.18) 13%, transparent 18% 58%, rgba(255,255,255,.12) 63%, transparent 68%), repeating-radial-gradient(circle, #111 0 3px, #262626 3px 4px)',
                animation: animated ? 'tpl-spin 5s linear infinite' : undefined,
            }}
        >
            <span className="flex h-1/3 w-1/3 items-center justify-center rounded-full text-xl" style={{ backgroundColor: 'var(--tpl-accent)', color: 'var(--tpl-bg)' }}>{'\u2665\uFE0E'}</span>
        </div>
    </div>
);

const Aura = ({ className, color, delay }: { className: string; color: string; delay: string }) => (
    <span aria-hidden="true" className={`pointer-events-none absolute h-72 w-72 rounded-full ${className}`} style={{ background: `radial-gradient(closest-side, ${color}, transparent)`, animation: `tpl-aura 7s ease-in-out ${delay} infinite alternate` }} />
);

const design: TemplateDesign = {
    coverVariant: 'editorial',
    effect: 'notes',
    ornament: <Equalizer />,
    card: 'rounded-2xl border',
    photo: 'rounded-xl',
    galleryItem: () => 'rounded-xl',
    hero: (ctx) => {
        const lines = ctx.isCouple
            ? ['Dari semua cerita yang lewat,', 'kamu yang aku putar terus,', 'nggak pernah aku skip,', 'sampai selamanya.']
            : ['Satu hari yang spesial,', 'satu lagu penuh bahagia,', 'kurang lengkap tanpa kamu,', 'putar bareng kami, ya.'];

        return (
            <div className="relative isolate mx-auto max-w-2xl overflow-hidden px-5 pt-8 pb-2">
                {ctx.animated && (
                    <div className="absolute inset-0 -z-10">
                        <Aura className="-top-10 -left-20" color="rgba(255,111,174,.45)" delay="0s" />
                        <Aura className="top-60 -right-24" color="rgba(150,120,255,.45)" delay="-3s" />
                    </div>
                )}
                <div className="mx-auto max-w-sm rounded-3xl border p-5 shadow-2xl" style={surface}>
                    <p className="text-center text-xs" style={muted}>Sedang diputar {'\u00B7'} {ctx.heading}</p>
                    <div className="relative mt-4">
                        <Vinyl animated={ctx.animated} />
                        <div className="relative z-10 aspect-square w-[82%] overflow-hidden rounded-xl shadow-xl" style={{ backgroundColor: 'var(--tpl-bg)' }}>
                            {ctx.data.cover_photo ? (
                                <img src={ctx.data.cover_photo} alt={ctx.title} className="h-full w-full object-cover" />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center text-5xl" style={{ ...display, ...accent }}>
                                    {ctx.data.groom_nickname.charAt(0)}{ctx.isCouple && `&${ctx.data.bride_nickname.charAt(0)}`}
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="mt-5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <h1 className="text-2xl font-bold" style={display}>
                                {ctx.data.groom_nickname}{ctx.isCouple && ` & ${ctx.data.bride_nickname}`}
                            </h1>
                            <p className="text-sm" style={muted}>{ctx.dateLabel}</p>
                        </div>
                        <span aria-hidden="true" className="text-3xl" style={{ ...accent, animation: ctx.animated ? 'tpl-beat 1.2s ease-in-out infinite' : undefined }}>{'\u2665\uFE0E'}</span>
                    </div>
                    <div aria-hidden="true">
                        <div className="mt-4 h-1 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--tpl-border)' }}>
                            <div className="h-full origin-left" style={{ backgroundColor: 'var(--tpl-accent)', ...(ctx.animated ? { animation: 'tpl-progress 24s linear infinite' } : { transform: 'scaleX(.4)' }) }} />
                        </div>
                        <div className="mt-1 flex justify-between text-xs" style={muted}>
                            <span>0:00</span>
                            <span>{'\u221E'}</span>
                        </div>
                        <div className="mt-1 flex items-center justify-center gap-8">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M5 5h2v14H5zM20 5v14L9 12z" /></svg>
                            <span className="flex h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: 'var(--tpl-text)', color: 'var(--tpl-bg)' }}>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
                            </span>
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M17 5h2v14h-2zM4 5l11 7-11 7z" /></svg>
                        </div>
                    </div>
                </div>
                {/* Lirik menyala baris demi baris ala karaoke */}
                <p className="mx-auto mt-8 max-w-sm text-2xl leading-snug font-bold" style={display}>
                    {lines.map((text, i) => (
                        <span key={text} className="block origin-left" style={ctx.animated ? { animation: `tpl-lyric .8s ease-out ${1.5 + i * 1.6}s both` } : undefined}>
                            {text}
                        </span>
                    ))}
                </p>
                <div className="text-center">
                    <Guest {...ctx} />
                </div>
            </div>
        );
    },
};

export function MixtapeTemplate(props: TemplateProps) {
    return <TemplateShell {...props} design={design} />;
}

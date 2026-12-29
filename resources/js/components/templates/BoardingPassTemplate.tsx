import type { TemplateProps } from '@/types/invitation';
import { accent, line, muted, surface, TemplateShell, type TemplateDesign } from './TemplateShell';

const Stop = ({ name, right = false }: { name: string; right?: boolean }) => (
    <div className={right ? 'text-right' : ''}>
        <p className="text-4xl font-bold uppercase @md:text-5xl">{name.slice(0, 3)}</p>
        <p className="text-xs" style={muted}>{name}</p>
    </div>
);

const Notch = ({ side }: { side: string }) => <span className={`absolute -top-3 h-6 w-6 rounded-full ${side}`} style={{ backgroundColor: 'var(--tpl-bg)' }} />;

const ROUTE = 'M4 40 Q50 2 96 40';

/** Rute terbang: pesawat menyusuri garis putus-putus, hati berdetak di tengah. */
const FlightPath = () => (
    <svg viewBox="0 0 100 50" aria-hidden="true" className="h-14 min-w-12 flex-1" style={accent}>
        <path d={ROUTE} fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 4" />
        <text x="50" y="44" textAnchor="middle" fontSize="16" fill="#e8718d" style={{ transformOrigin: '50px 39px', animation: 'tpl-beat 1.4s ease-in-out infinite' }}>{'\u2665\uFE0E'}</text>
        <path d="M7 0 -6 -6 -2 0 -6 6Z" fill="currentColor">
            <animateMotion dur="4s" repeatCount="indefinite" rotate="auto" path={ROUTE} />
        </path>
    </svg>
);

const design: TemplateDesign = {
    coverVariant: 'editorial',
    effect: 'flight',
    ornament: <span aria-hidden="true" className="block text-xl" style={accent}>✈</span>,
    card: 'rounded-xl border border-dashed',
    photo: 'rounded-lg',
    galleryItem: () => 'rounded-xl',
    hero: (ctx) => (
        <div className="mx-auto max-w-2xl px-4 pt-8">
            <h1 className="sr-only">{ctx.title}</h1>
            <div className="overflow-hidden rounded-2xl border font-mono" style={{ ...surface, animation: ctx.animated ? 'tpl-print 2s ease-out 0.4s both' : undefined }}>
                <div className="flex justify-between gap-3 px-5 py-3 text-xs" style={{ backgroundColor: 'var(--tpl-accent)', color: 'var(--tpl-bg)' }}>
                    <span>Boarding Pass</span>
                    <span>Undangan {ctx.eventLabel}</span>
                </div>
                <div className="flex items-center justify-between gap-3 px-5 py-6">
                    <Stop name={ctx.data.groom_nickname} />
                    {ctx.isCouple && (
                        <>
                            {ctx.animated ? <FlightPath /> : <span aria-hidden="true" className="text-2xl" style={accent}>✈</span>}
                            <Stop name={ctx.data.bride_nickname} right />
                        </>
                    )}
                </div>
                {ctx.data.cover_photo && <img src={ctx.data.cover_photo} alt={ctx.title} className="aspect-video w-full object-cover" />}
                <div className="relative border-t-2 border-dashed" style={line}>
                    <Notch side="-left-3" />
                    <Notch side="-right-3" />
                </div>
                <dl className="grid grid-cols-2 gap-4 p-5 text-sm">
                    <div className="col-span-2"><dt className="text-xs" style={muted}>Penumpang</dt><dd className="font-bold">{ctx.guest}</dd></div>
                    <div><dt className="text-xs" style={muted}>Tanggal</dt><dd>{ctx.dateLabel}</dd></div>
                    {ctx.sessionLabel && <div><dt className="text-xs" style={muted}>Sesi</dt><dd>{ctx.sessionLabel}</dd></div>}
                </dl>
                <div aria-hidden="true" className="relative mx-5 mb-5 h-10" style={{ background: 'repeating-linear-gradient(90deg, var(--tpl-text) 0 2px, transparent 2px 5px, var(--tpl-text) 5px 6px, transparent 6px 9px)' }}>
                    {ctx.animated && <span className="absolute -inset-y-1 w-[3px]" style={{ backgroundColor: 'var(--tpl-accent)', boxShadow: '0 0 12px 4px var(--tpl-accent)', animation: 'tpl-scan 3.5s ease-in-out infinite' }} />}
                </div>
            </div>
        </div>
    ),
};

export function BoardingPassTemplate(props: TemplateProps) {
    return <TemplateShell {...props} design={design} />;
}
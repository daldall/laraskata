import type { TemplateProps } from '@/types/invitation';
import { Guest, Names, accent, display, muted, TemplateShell, type TemplateDesign } from './TemplateShell';

const Frond = ({ side, animated }: { side: string; animated: boolean }) => (
    <div aria-hidden="true" className={`pointer-events-none absolute top-0 ${side}`}>
        <svg width="120" height="180" viewBox="0 0 120 180" className="origin-top-left" style={{ ...accent, animation: animated ? 'tpl-sway 5s ease-in-out infinite alternate' : undefined }}>
            <path d="M0 0Q60 50 90 170" stroke="currentColor" strokeWidth="2" fill="none" />
            {[[23, 23], [43, 51], [61, 85], [77, 125], [87, 155]].map(([x, y]) => (
                <g key={y} fill="currentColor" opacity="0.55">
                    <ellipse cx={x + 15} cy={y} rx="15" ry="6" transform={`rotate(-20 ${x} ${y})`} />
                    <ellipse cx={x - 15} cy={y} rx="15" ry="6" transform={`rotate(-45 ${x} ${y})`} />
                </g>
            ))}
        </svg>
    </div>
);

const design: TemplateDesign = {
    coverVariant: 'botanical',
    effect: 'leaves',
    ornament: <span aria-hidden="true" className="block text-2xl" style={accent}>❦</span>,
    card: 'rounded-t-full border-4 border-double pt-12',
    photo: 'rounded-t-full',
    galleryItem: (i) => `transition duration-500 hover:scale-105 ${i % 2 ? 'rounded-2xl' : 'rounded-t-full'}`,
    hero: (ctx) => (
        <div className="relative overflow-hidden px-6 pt-28 pb-6 text-center">
            <Frond side="left-0" animated={ctx.animated} />
            <Frond side="right-0 -scale-x-100" animated={ctx.animated} />
            <div className="relative mx-auto max-w-2xl">
                <p className="text-sm" style={muted}>{ctx.heading}</p>
                <h1 className="mt-3 text-5xl font-semibold @md:text-6xl" style={display}><Names {...ctx} /></h1>
                <p className="mt-3 text-sm" style={accent}>{ctx.dateLabel}</p>
                {ctx.data.cover_photo && (
                    <div className="mx-auto mt-8 w-64 rounded-t-full border-4 border-double p-2" style={{ borderColor: 'var(--tpl-accent)' }}>
                        <img src={ctx.data.cover_photo} alt={ctx.title} className="aspect-[3/4] w-full rounded-t-full object-cover" />
                    </div>
                )}
                <Guest {...ctx} />
            </div>
        </div>
    ),
};

export function BotanicalSageTemplate(props: TemplateProps) {
    return <TemplateShell {...props} design={design} />;
}
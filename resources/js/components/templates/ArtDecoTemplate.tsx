import type { TemplateProps } from '@/types/invitation';
import type { CSSProperties } from 'react';
import { Guest, Names, display, muted, TemplateShell, type TemplateDesign } from './TemplateShell';

const gold = { borderColor: 'var(--tpl-accent)' };
const octagon = '[clip-path:polygon(20%_0,80%_0,100%_15%,100%_85%,80%_100%,20%_100%,0_85%,0_15%)]';

/** Nama berkilau emas. */
const shimmer: CSSProperties = {
    backgroundImage: 'linear-gradient(100deg, var(--tpl-text) 38%, var(--tpl-accent) 46%, var(--tpl-accent) 54%, var(--tpl-text) 62%)',
    backgroundSize: '200% auto',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    color: 'transparent',
    animation: 'tpl-shimmer 4s linear infinite',
};

/** Garis kipas tergambar dari tengah ke pinggir. */
const draw = (animate: boolean, order: number) => (animate ? { strokeDasharray: 1, animation: `tpl-draw 0.9s ease-out ${0.4 + order * 0.14}s both` } : undefined);

const Fan = ({ className, animate = false }: { className: string; animate?: boolean }) => (
    <svg viewBox="0 0 200 100" className={`mx-auto ${className}`} fill="none" stroke="var(--tpl-accent)" strokeWidth="1.5" aria-hidden="true">
        {Array.from({ length: 13 }, (_, i) => {
            const x = Math.cos((Math.PI * i) / 12);
            const y = Math.sin((Math.PI * i) / 12);
            return <line key={i} pathLength={1} style={draw(animate, Math.abs(i - 6))} x1={100 - 30 * x} y1={99 - 30 * y} x2={100 - 96 * x} y2={99 - 96 * y} />;
        })}
        <path pathLength={1} style={draw(animate, 0)} d="M70 99a30 30 0 0 1 60 0M2 99h196" />
    </svg>
);

const design: TemplateDesign = {
    coverVariant: 'editorial',
    effect: 'deco',
    ornament: <Fan className="w-20" />,
    card: 'border-4 border-double',
    photo: octagon,
    galleryItem: () => octagon,
    hero: (ctx) => (
        <div className="mx-auto max-w-2xl px-4 pt-6 text-center">
            <div className="border-4 border-double p-2" style={gold}>
                <div className="relative overflow-hidden border px-5 py-10" style={gold}>
                    {ctx.animated && <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: 'linear-gradient(115deg, transparent 40%, color-mix(in srgb, var(--tpl-accent) 30%, transparent) 50%, transparent 60%)', animation: 'tpl-sheen 6s ease-in-out 2s infinite both' }} />}
                    <Fan className="w-44" animate={ctx.animated} />
                    <p className="mt-5 text-sm" style={muted}>{ctx.heading}</p>
                    <h1 className="mt-4 text-4xl tracking-[0.1em] uppercase @md:text-6xl" style={display}>
                        {ctx.animated ? (
                            <>
                                <span className="block" style={shimmer}>{ctx.data.groom_nickname}</span>
                                {ctx.isCouple && (
                                    <>
                                        <span className="block text-2xl font-normal italic opacity-70">&amp;</span>
                                        <span className="block" style={shimmer}>{ctx.data.bride_nickname}</span>
                                    </>
                                )}
                            </>
                        ) : (
                            <Names {...ctx} />
                        )}
                    </h1>
                    <p className="mx-auto mt-5 w-fit border-y px-6 py-2 text-sm" style={gold}>{ctx.dateLabel}</p>
                    {ctx.data.cover_photo && <img src={ctx.data.cover_photo} alt={ctx.title} className={`mx-auto mt-6 aspect-[4/5] w-56 object-cover ${octagon}`} />}
                    <Guest {...ctx} />
                </div>
            </div>
        </div>
    ),
};

export function ArtDecoTemplate(props: TemplateProps) {
    return <TemplateShell {...props} design={design} />;
}
import type { TemplateProps } from '@/types/invitation';
import type { CSSProperties } from 'react';
import { Handwritten, ScriptFont, script } from './shared/Effects';
import { Guest, TemplateShell, type TemplateDesign } from './TemplateShell';

// Mawar Senja: warna dikunci agar selalu romantis.
const theme = { '--tpl-bg': '#fdf4f1', '--tpl-surface': '#fffaf8', '--tpl-text': '#3d1220', '--tpl-accent': '#9f2d4e', '--tpl-muted': '#80545d', '--tpl-border': '#e9c4bf' } as CSSProperties;

const Rings = ({ color }: { color: string }) => (
    <svg width="56" height="34" viewBox="0 0 56 34" fill="none" strokeWidth="2.5" className="mx-auto" aria-hidden="true">
        <circle cx="21" cy="19" r="13" stroke={color} />
        <circle cx="35" cy="19" r="13" stroke="#d9a441" />
        <path d="M35 0l4 4-4 4-4-4z" fill="#d9a441" />
    </svg>
);

const Wreath = ({ animated }: { animated: boolean }) => (
    <svg viewBox="-100 -100 200 200" className="absolute inset-0 h-full w-full" style={{ animation: animated ? 'tpl-spin 40s linear infinite' : undefined }} aria-hidden="true">
        <circle r="86" fill="none" stroke="#e9b9a0" />
        {Array.from({ length: 24 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 15}) translate(0 -86)`}>
                <ellipse cx="7" cy="-3" rx="9" ry="4" fill="#e9b9a0" transform="rotate(-25)" />
                {i % 4 === 0 && (
                    <>
                        <circle r="10" fill="#c4385c" />
                        <circle r="5" fill="#f0899f" />
                    </>
                )}
            </g>
        ))}
    </svg>
);

const design: TemplateDesign = {
    coverVariant: 'editorial',
    effect: 'roses',
    ornament: <Rings color="var(--tpl-accent)" />,
    card: 'rounded-t-full border-2 pt-12 shadow-xl transition-transform duration-300 hover:-translate-y-1',
    photo: 'rounded-t-full',
    galleryItem: (i) => `transition duration-500 hover:scale-105 ${i % 3 === 0 ? 'rounded-t-full' : 'rounded-2xl'}`,
    hero: (ctx) => (
        <div className="rounded-b-[3rem] px-5 pt-12 pb-12 text-center text-[#fbeae6] shadow-xl" style={{ background: 'radial-gradient(circle at 50% 30%, #86233f, #2a0813 80%)' }}>
            <ScriptFont />
            <Rings color="#fbeae6" />
            <p className="mt-4 text-sm opacity-85">{ctx.heading}</p>
            <div className="relative mx-auto mt-6 aspect-square w-full max-w-80">
                <Wreath animated={ctx.animated} />
                <div className="absolute inset-[11%] flex items-center justify-center overflow-hidden rounded-full bg-[#4a1023]" style={{ boxShadow: '0 0 50px 8px rgba(240,137,159,.35)' }}>
                    {ctx.data.cover_photo ? (
                        <img src={ctx.data.cover_photo} alt={ctx.title} className="h-full w-full object-cover" />
                    ) : (
                        <span className="text-7xl" style={script}>
                            {ctx.data.groom_nickname.charAt(0)}{ctx.isCouple && ` & ${ctx.data.bride_nickname.charAt(0)}`}
                        </span>
                    )}
                </div>
            </div>
            <h1 className="mt-8 text-6xl leading-tight text-[#f8d5c4]" style={script}>
                <Handwritten animate={ctx.animated} delay={0.5}>{ctx.data.groom_nickname}</Handwritten>
                {ctx.isCouple && (
                    <>
                        <span className="block text-3xl">&amp;</span>
                        <Handwritten animate={ctx.animated} delay={1.7}>{ctx.data.bride_nickname}</Handwritten>
                    </>
                )}
            </h1>
            <p className="mx-auto mt-4 w-fit border-y border-[#e9b9a0]/60 px-6 py-2 text-sm">{ctx.dateLabel}</p>
            <Guest {...ctx} onDark />
        </div>
    ),
};

export function ModernMonochromeTemplate(props: TemplateProps) {
    return (
        <div style={theme}>
            <TemplateShell {...props} design={design} />
        </div>
    );
}
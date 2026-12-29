import type { TemplateProps } from '@/types/invitation';
import { RevealText } from './shared/Effects';
import { Guest, accent, display, muted, TemplateShell, type TemplateDesign } from './TemplateShell';

const Blossom = () => (
    <svg width="34" height="34" viewBox="-17 -17 34 34" className="mx-auto" aria-hidden="true">
        {[0, 72, 144, 216, 288].map((angle) => <ellipse key={angle} cy="-8" rx="5" ry="8" fill="#f4a7b9" transform={`rotate(${angle})`} />)}
        <circle r="3" fill="var(--tpl-accent)" />
    </svg>
);

const design: TemplateDesign = {
    coverVariant: 'botanical',
    effect: 'petals',
    ornament: <Blossom />,
    card: 'rounded-[2rem] border transition-transform duration-300 hover:-translate-y-1',
    photo: 'rounded-full !aspect-square',
    galleryItem: () => 'rounded-[1.5rem] transition-transform duration-500 hover:scale-105',
    hero: (ctx) => (
        <div className="mx-auto max-w-2xl px-6 pt-12 text-center">
            <Blossom />
            <p className="mt-2 text-sm" style={muted}>{ctx.heading}</p>
            <div className="mx-auto mt-6 flex aspect-square w-64 items-center justify-center overflow-hidden rounded-full border-4 border-[#f4a7b9] @md:w-80">
                {ctx.data.cover_photo ? (
                    <img src={ctx.data.cover_photo} alt={ctx.title} className="h-full w-full object-cover" style={{ animation: ctx.animated ? 'tpl-zoom 10s ease-in-out infinite alternate' : undefined }} />
                ) : (
                    <Blossom />
                )}
            </div>
            <h1 className="mt-6 text-5xl font-semibold" style={display}>
                <RevealText text={ctx.data.groom_nickname} animate={ctx.animated} />
                {ctx.isCouple && (
                    <>
                        <span className="block text-2xl" style={accent}>&amp;</span>
                        <RevealText text={ctx.data.bride_nickname} animate={ctx.animated} delay={1} />
                    </>
                )}
            </h1>
            <p className="mt-3 text-sm">{ctx.dateLabel}</p>
            <Guest {...ctx} />
        </div>
    ),
};

export function SakuraBloomTemplate(props: TemplateProps) {
    return <TemplateShell {...props} design={design} />;
}

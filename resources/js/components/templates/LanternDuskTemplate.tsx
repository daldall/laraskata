import type { TemplateProps } from '@/types/invitation';
import { Guest, Names, display, TemplateShell, type TemplateDesign } from './TemplateShell';

const Lantern = () => (
    <span aria-hidden="true" className="mx-auto block h-8 w-6 rounded-t-full rounded-b-lg" style={{ background: 'linear-gradient(#ffd27a, #f0762b)', boxShadow: '0 0 16px rgba(255,160,60,.7)' }} />
);

const design: TemplateDesign = {
    coverVariant: 'editorial',
    effect: 'lanterns',
    ornament: <Lantern />,
    card: 'rounded-t-full border pt-12 shadow-xl transition-transform duration-300 hover:-translate-y-1',
    photo: 'rounded-t-full',
    galleryItem: (i) => `transition duration-500 hover:scale-105 ${i % 2 ? 'rounded-t-full' : 'rounded-b-full'}`,
    hero: (ctx) => (
        <div className="px-6 pt-14 pb-12 text-center text-white" style={{ background: 'linear-gradient(#1b1035, #4a1d3f 60%, #7a2e2a)' }}>
            <div className="mx-auto max-w-2xl">
                <Lantern />
                <p className="mt-5 text-sm opacity-80">{ctx.heading}</p>
                <h1
                    className="mt-3 py-2 text-5xl font-semibold @md:text-6xl"
                    style={{
                        ...display,
                        backgroundImage: 'linear-gradient(90deg, #d9a441, #fff1c1, #d9a441, #fff1c1, #d9a441)',
                        backgroundSize: '200% auto',
                        WebkitBackgroundClip: 'text',
                        backgroundClip: 'text',
                        color: 'transparent',
                        animation: ctx.animated ? 'tpl-shimmer 4s linear infinite' : undefined,
                    }}
                >
                    <Names {...ctx} />
                </h1>
                <p className="mt-3 text-sm">{ctx.dateLabel}</p>
                {ctx.data.cover_photo && <img src={ctx.data.cover_photo} alt={ctx.title} className="mx-auto mt-8 aspect-[3/4] w-60 rounded-t-full border-2 border-[#d9a441] object-cover p-2" />}
                <Guest {...ctx} onDark />
            </div>
        </div>
    ),
};

export function LanternDuskTemplate(props: TemplateProps) {
    return <TemplateShell {...props} design={design} />;
}

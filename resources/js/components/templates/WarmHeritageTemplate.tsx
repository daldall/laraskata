import type { TemplateProps } from '@/types/invitation';
import { Guest, Names, display, TemplateShell, type TemplateDesign } from './TemplateShell';

const Gunungan = ({ className }: { className: string }) => (
    <svg viewBox="0 0 100 130" className={`mx-auto ${className}`} fill="none" stroke="#d9a441" strokeWidth="2.5" aria-hidden="true">
        <path d="M50 3C58 30 95 52 95 90C95 106 80 112 62 112H38C20 112 5 106 5 90C5 52 42 30 50 3Z" />
        <path d="M50 35V128M50 55L30 75M50 55L70 75M50 80L25 98M50 80L75 98" />
    </svg>
);

const Kawung = () => (
    <svg aria-hidden="true" className="absolute inset-0 h-full w-full opacity-15">
        <pattern id="tpl-kawung" width="48" height="48" patternUnits="userSpaceOnUse">
            {[45, 135, 225, 315].map((angle) => <ellipse key={angle} cx="24" cy="10" rx="7" ry="13" fill="none" stroke="#d9a441" transform={`rotate(${angle} 24 24)`} />)}
        </pattern>
        <rect width="100%" height="100%" fill="url(#tpl-kawung)" />
    </svg>
);

const design: TemplateDesign = {
    coverVariant: 'editorial',
    effect: 'gold',
    ornament: <Gunungan className="w-10" />,
    card: 'rounded-t-full border-4 border-double pt-12',
    photo: 'rounded-t-full',
    galleryItem: () => 'rounded-t-3xl border-4 border-[#d9a441] transition duration-500 hover:scale-105',
    hero: (ctx) => (
        <div className="relative overflow-hidden px-6 pt-12 pb-14 text-center text-[#f8ecd4]" style={{ background: 'linear-gradient(#2a1608, #5a3214)' }}>
            <Kawung />
            <div className="relative mx-auto max-w-2xl">
                <Gunungan className="w-20" />
                <p className="mt-5 text-sm opacity-85">{ctx.heading}</p>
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
                {ctx.data.cover_photo && <img src={ctx.data.cover_photo} alt={ctx.title} className="mx-auto mt-8 aspect-[3/4] w-64 object-cover [clip-path:polygon(50%_0,64%_13%,86%_30%,100%_55%,100%_82%,88%_97%,70%_100%,30%_100%,12%_97%,0_82%,0_55%,14%_30%,36%_13%)]" />}
                <Guest {...ctx} onDark />
            </div>
        </div>
    ),
};

export function WarmHeritageTemplate(props: TemplateProps) {
    return <TemplateShell {...props} design={design} />;
}
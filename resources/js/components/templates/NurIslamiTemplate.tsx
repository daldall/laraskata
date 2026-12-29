import type { TemplateProps } from '@/types/invitation';
import { Guest, Names, accent, display, line, muted, TemplateShell, type TemplateDesign } from './TemplateShell';

const Star = () => (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="var(--tpl-accent)" strokeWidth="1.2" className="mx-auto" aria-hidden="true">
        <rect x="6" y="6" width="16" height="16" />
        <rect x="6" y="6" width="16" height="16" transform="rotate(45 14 14)" />
    </svg>
);

/** Lentera fanous yang menggantung dan berayun pelan. */
const Lantern = ({ className, string, delay }: { className: string; string: string; delay: string }) => (
    <div aria-hidden="true" className={`pointer-events-none absolute top-0 z-10 flex origin-top flex-col items-center ${className}`} style={{ animation: `tpl-swing 3.6s ease-in-out ${delay} infinite alternate` }}>
        <span className={`w-px ${string}`} style={{ backgroundColor: 'var(--tpl-accent)' }} />
        <svg width="26" height="42" viewBox="0 0 26 42" fill="none" stroke="var(--tpl-accent)" strokeWidth="1.3" style={{ filter: 'drop-shadow(0 0 8px #ffc45e)' }}>
            <path d="M13 0v4M8 10c0-4 2-6 5-6s5 2 5 6M6 10h14M13 36v6M8 32h10l-2 4h-6Z" />
            <path d="M6 10 2 21l6 11h10l6-11-4-11Z" fill="#ffd27a" fillOpacity=".55" />
            <path d="M10 10 8 21l3 11M16 10l2 11-3 11M2 21h22" />
        </svg>
    </div>
);

/** Muncul perlahan dari samar ke jelas, hanya saat animasi aktif. */
const appear = (animated: boolean, delay: number) => (animated ? { animation: `tpl-appear 1.6s ease-out ${delay}s both` } : undefined);

const design: TemplateDesign = {
    coverVariant: 'botanical',
    effect: 'nur',
    ornament: <Star />,
    card: 'rounded-t-full border pt-12',
    photo: 'rounded-t-full',
    galleryItem: () => 'rounded-t-full',
    hero: (ctx) => (
        <div className="relative mx-auto max-w-2xl px-4 pt-6 text-center">
            {ctx.animated && (
                <>
                    <Lantern className="left-5" string="h-10" delay="0s" />
                    <Lantern className="right-5" string="h-10" delay="-2s" />
                </>
            )}
            <div className="rounded-t-full border p-2" style={line}>
                <div className="rounded-t-full border px-5 pt-20 pb-8" style={{ borderColor: 'var(--tpl-accent)', animation: ctx.animated ? 'tpl-glow 5s ease-in-out infinite' : undefined }}>
                    <Star />
                    <div className="relative mt-4">
                        {ctx.animated && (
                            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 -inset-y-6" style={{ background: 'radial-gradient(closest-side, color-mix(in srgb, var(--tpl-accent) 38%, transparent), transparent)', animation: 'tpl-halo 4s ease-in-out infinite' }} />
                        )}
                        <div style={appear(ctx.animated, 0.6)}>
                            <p lang="ar" dir="rtl" className="relative text-2xl leading-loose" style={accent}>بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</p>
                        </div>
                    </div>
                    <p className="mt-4 text-sm" style={muted}>{ctx.heading}</p>
                    <h1 className="mt-3 text-4xl font-semibold @md:text-5xl" style={{ ...display, ...appear(ctx.animated, 1.4) }}><Names {...ctx} /></h1>
                    <p className="mt-3 text-sm" style={appear(ctx.animated, 2)}>{ctx.dateLabel}</p>
                    {ctx.data.cover_photo && <img src={ctx.data.cover_photo} alt={ctx.title} className="mx-auto mt-6 aspect-[3/4] w-52 rounded-t-full object-cover" style={appear(ctx.animated, 2.4)} />}
                    <Guest {...ctx} />
                </div>
            </div>
        </div>
    ),
};

export function NurIslamiTemplate(props: TemplateProps) {
    return <TemplateShell {...props} design={design} />;
}
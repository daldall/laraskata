import type { TemplateProps } from '@/types/invitation';
import { Names, display, TemplateShell, type TemplateDesign } from './TemplateShell';

const appear = (animated: boolean, delay: number) => (animated ? { animation: `tpl-appear 1.6s ease-out ${delay}s both` } : undefined);

/** Tirai hitam atas-bawah yang membuka seperti awal film. */
const Curtain = ({ side }: { side: string }) => <span aria-hidden="true" className={`pointer-events-none absolute inset-x-0 z-10 h-1/2 bg-black ${side}`} style={{ animation: 'tpl-curtain 1.8s cubic-bezier(.7,0,.2,1) 0.5s both' }} />;

const design: TemplateDesign = {
    coverVariant: 'editorial',
    effect: 'bokeh',
    filmstrip: true,
    ornament: <span aria-hidden="true" className="mx-auto block h-10 w-px" style={{ backgroundColor: 'var(--tpl-accent)' }} />,
    card: 'border-t-2',
    photo: '!w-full',
    galleryItem: () => '',
    hero: (ctx) => (
        <div className="relative flex min-h-[38rem] flex-col justify-end overflow-hidden" style={{ backgroundColor: 'var(--tpl-text)', color: ctx.data.cover_photo ? '#fff' : 'var(--tpl-bg)' }}>
            {ctx.data.cover_photo && (
                <>
                    <img src={ctx.data.cover_photo} alt={ctx.title} className="absolute inset-0 h-full w-full object-cover" style={ctx.animated ? { animation: 'tpl-kenburns 16s ease-in-out infinite alternate' } : undefined} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                </>
            )}
            {ctx.animated && (
                <>
                    {/* Kebocoran cahaya hangat ala kamera analog */}
                    <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: 'linear-gradient(105deg, transparent 25%, rgba(255,150,90,.32) 45%, rgba(255,110,140,.22) 55%, transparent 75%)', animation: 'tpl-sheen 9s ease-in-out 2s infinite both' }} />
                    <Curtain side="top-0 origin-top" />
                    <Curtain side="bottom-0 origin-bottom" />
                </>
            )}
            <div className="relative mx-auto w-full max-w-2xl p-6 @md:p-10">
                <p className="text-sm opacity-80">{ctx.heading}</p>
                <h1 className="mt-2 text-5xl leading-none font-semibold @md:text-7xl" style={{ ...display, ...appear(ctx.animated, 1.8) }}><Names {...ctx} /></h1>
                <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-t border-current/30 pt-4 text-sm" style={appear(ctx.animated, 2.4)}>
                    <p>{ctx.dateLabel}</p>
                    <p>Kepada Yth. <strong>{ctx.guest}</strong>{ctx.sessionLabel && <span className="block">{ctx.sessionLabel}</span>}</p>
                </div>
            </div>
        </div>
    ),
};

export function CinematicPortraitTemplate(props: TemplateProps) {
    return <TemplateShell {...props} design={design} />;
}
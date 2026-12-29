import type { TemplateProps } from '@/types/invitation';
import { Particles } from './shared/Effects';
import { Guest, Names, display, TemplateShell, type TemplateDesign } from './TemplateShell';

const design: TemplateDesign = {
    coverVariant: 'editorial',
    ornament: <span aria-hidden="true" className="block text-2xl" style={{ color: 'var(--tpl-accent)' }}>☾</span>,
    card: 'rounded-2xl border shadow-xl transition-transform duration-300 hover:-translate-y-1',
    photo: 'rounded-t-full',
    galleryItem: () => 'rounded-xl transition duration-500 hover:scale-105 hover:brightness-110',
    hero: (ctx) => (
        <div className="relative overflow-hidden px-6 pt-16 pb-14 text-center text-white" style={{ background: 'linear-gradient(#050b1f, #1b2a55)' }}>
            <Particles kind="stars" still={!ctx.animated} />
            {ctx.animated && <span aria-hidden="true" className="absolute top-8 left-2 h-px w-28 bg-gradient-to-r from-transparent to-white opacity-0" style={{ animation: 'tpl-shoot 6s ease-out 1s infinite' }} />}
            <div className="relative mx-auto max-w-2xl">
                <div className="mx-auto aspect-square w-56 overflow-hidden rounded-full bg-[#f6e7b0]" style={{ boxShadow: '0 0 70px 14px rgba(255,236,180,.35)' }}>
                    {ctx.data.cover_photo && <img src={ctx.data.cover_photo} alt={ctx.title} className="h-full w-full object-cover" />}
                </div>
                <p className="mt-10 text-sm opacity-80">{ctx.heading}</p>
                <h1 className="mt-3 text-5xl font-semibold" style={{ ...display, textShadow: '0 0 24px rgba(255,236,180,.6)' }}><Names {...ctx} /></h1>
                <p className="mt-4 text-sm">{ctx.dateLabel}</p>
                <Guest {...ctx} onDark />
            </div>
        </div>
    ),
};

export function StarryNightTemplate(props: TemplateProps) {
    return <TemplateShell {...props} design={design} />;
}

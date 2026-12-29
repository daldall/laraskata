import type { TemplateProps } from '@/types/invitation';
import { motion } from 'motion/react';
import type { CSSProperties } from 'react';
import { Handwritten, ScriptFont, script } from './shared/Effects';
import { Guest, TemplateShell, accent, muted, surface, type TemplateDesign } from './TemplateShell';

// Surat Cinta: warna dikunci agar selalu romantis.
const theme = { '--tpl-bg': '#fff5f3', '--tpl-surface': '#fffdfb', '--tpl-text': '#4a2330', '--tpl-accent': '#b84462', '--tpl-muted': '#85606b', '--tpl-border': '#f0cfd4' } as CSSProperties;

const design: TemplateDesign = {
    coverVariant: 'botanical',
    effect: 'hearts',
    ornament: (
        <span aria-hidden="true" className="flex items-center justify-center gap-3" style={accent}>
            <span className="h-px w-12 bg-current" />♥︎<span className="h-px w-12 bg-current" />
        </span>
    ),
    card: 'rounded-3xl border shadow-xl transition-transform duration-300 hover:-translate-y-1',
    photo: '!aspect-square rounded-full border-4 border-white shadow-md',
    galleryItem: (i) => `rounded-2xl border-4 border-white shadow-lg transition duration-500 hover:rotate-0 hover:scale-105 ${i % 2 ? 'rotate-1' : '-rotate-1'}`,
    hero: (ctx) => (
        <div className="px-5 pt-10 pb-6 text-center" style={{ background: 'radial-gradient(circle at 50% 0%, #ffdde4, #fff5f3 70%)' }}>
            <ScriptFont />
            <p className="text-sm" style={muted}>{ctx.heading}</p>
            <div className="relative mx-auto mt-6 max-w-sm overflow-hidden">
                <motion.div
                    key={String(ctx.animated)}
                    initial={ctx.animated ? { y: 220 } : false}
                    animate={{ y: 0 }}
                    transition={{ delay: 0.4, duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
                    className="relative mx-4 rounded-t-2xl border px-4 pt-7 pb-28"
                    style={surface}
                >
                    {ctx.data.cover_photo && <img src={ctx.data.cover_photo} alt={ctx.title} className="mx-auto mb-4 aspect-[3/4] w-44 rounded-[50%] border-4 border-[#f0cfd4] object-cover" />}
                    <h1 className="text-6xl leading-tight" style={{ ...script, ...accent }}>
                        <Handwritten animate={ctx.animated} delay={1.6}>{ctx.data.groom_nickname}</Handwritten>
                        {ctx.isCouple && (
                            <>
                                <span className="block text-3xl">&amp;</span>
                                <Handwritten animate={ctx.animated} delay={2.8}>{ctx.data.bride_nickname}</Handwritten>
                            </>
                        )}
                    </h1>
                    <p className="mt-3 text-sm">{ctx.dateLabel}</p>
                    <Guest {...ctx} />
                </motion.div>
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-32" style={{ background: 'linear-gradient(160deg, #dc7890, #ad3b5a)', clipPath: 'polygon(0 0, 50% 58%, 100% 0, 100% 100%, 0 100%)' }} />
                <span aria-hidden="true" className="absolute bottom-7 left-1/2 -ml-7 flex h-14 w-14 items-center justify-center rounded-full text-2xl text-white shadow-lg" style={{ background: 'radial-gradient(circle at 35% 35%, #d23a58, #7d1128)', animation: ctx.animated ? 'tpl-beat 1.6s ease-in-out infinite' : undefined }}>
                    ♥︎
                </span>
            </div>
        </div>
    ),
};

export function EditorialSerifTemplate(props: TemplateProps) {
    return (
        <div style={theme}>
            <TemplateShell {...props} design={design} />
        </div>
    );
}
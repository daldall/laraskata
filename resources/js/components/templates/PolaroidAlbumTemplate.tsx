import type { TemplateProps } from '@/types/invitation';
import { Handwritten, ScriptFont, script } from './shared/Effects';
import { Guest, accent, display, muted, TemplateShell, type TemplateDesign } from './TemplateShell';

const Tape = () => <span aria-hidden="true" className="mx-auto block h-6 w-24 -rotate-3 opacity-40" style={{ backgroundColor: 'var(--tpl-accent)' }} />;

const design: TemplateDesign = {
    coverVariant: 'editorial',
    ornament: <Tape />,
    effect: 'memories',
    card: 'border shadow-lg odd:-rotate-1 even:rotate-1',
    photo: 'border-8 border-b-[28px] border-white shadow-md',
    galleryItem: (i) => `border-8 border-b-[28px] border-white shadow-lg ${i % 2 ? 'rotate-2' : '-rotate-2'}`,
    hero: (ctx) => {
        const names = `${ctx.data.groom_nickname}${ctx.isCouple ? ` & ${ctx.data.bride_nickname}` : ''}`;
        // Foto "tercetak" perlahan seperti film polaroid.
        const develop = ctx.animated ? { animation: 'tpl-develop 3.5s ease-out 1s both' } : undefined;

        return (
            <div className="mx-auto max-w-2xl px-6 pt-10 text-center">
                {ctx.animated && <ScriptFont />}
                {/* Pembungkus luar: jatuh lalu berayun, supaya kemiringan kartu asli tetap utuh */}
                <div style={ctx.animated ? { animation: 'tpl-drop 1.2s cubic-bezier(.2,1.4,.4,1) 0.3s both' } : undefined}>
                    <div className="origin-top" style={ctx.animated ? { animation: 'tpl-swing 4s ease-in-out infinite alternate' } : undefined}>
                        <div className="mx-auto max-w-sm -rotate-2 bg-white p-4 pb-6 text-neutral-800 shadow-xl">
                            <div className="-mt-7 mb-3"><Tape /></div>
                            {ctx.data.cover_photo ? (
                                <img src={ctx.data.cover_photo} alt={ctx.title} className="aspect-square w-full object-cover" style={develop} />
                            ) : (
                                <div className="flex aspect-square w-full items-center justify-center bg-neutral-100 text-6xl" style={{ ...display, ...accent, ...develop }}>
                                    {ctx.data.groom_nickname.charAt(0)}{ctx.isCouple && `&${ctx.data.bride_nickname.charAt(0)}`}
                                </div>
                            )}
                            <h1 className={`mt-4 ${ctx.animated ? 'text-5xl' : 'text-4xl'}`} style={ctx.animated ? script : display}>
                                <Handwritten animate={ctx.animated} delay={3}>{names}</Handwritten>
                            </h1>
                            <p className="mt-1 text-sm text-neutral-500">{ctx.dateLabel}</p>
                        </div>
                    </div>
                </div>
                <p className="mt-8 text-sm" style={muted}>{ctx.heading}</p>
                <Guest {...ctx} />
            </div>
        );
    },
};

export function PolaroidAlbumTemplate(props: TemplateProps) {
    return <TemplateShell {...props} design={design} />;
}
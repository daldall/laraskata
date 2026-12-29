import type { TemplateProps } from '@/types/invitation';
import type { CSSProperties, ReactNode } from 'react';
import { accent, display, muted, surface, TemplateShell, type HeroContext, type TemplateDesign } from './TemplateShell';

/*
 * Chat Cinta: undangan bergaya obrolan.
 * Saran warna tema: bg #fff1f6, text #3d1f2e, accent #e5487e, muted #9c6b80, border #f6cfdd, surface #ffffff
 */

interface Message {
    mine?: boolean;
    photo?: boolean;
    content: ReactNode;
}

const mineStyle: CSSProperties = { backgroundColor: 'var(--tpl-accent)', color: 'var(--tpl-bg)' };
const theirStyle: CSSProperties = { backgroundColor: 'var(--tpl-bg)', borderColor: 'var(--tpl-border)' };

const pop = (animated: boolean, delay: number): CSSProperties => (animated ? { animation: `tpl-pop .45s cubic-bezier(.2,1.5,.4,1) ${delay}s both` } : {});

/** Tiga titik "sedang mengetik" yang hilang begitu pesannya muncul. */
const Typing = ({ start, mine }: { start: number; mine?: boolean }) => (
    <span aria-hidden="true" className={`absolute bottom-0 flex gap-1 rounded-full border px-3 py-3 ${mine ? 'right-0' : 'left-0'}`} style={{ ...theirStyle, animation: `tpl-typing .9s linear ${start}s both` }}>
        {[0, 1, 2].map((i) => (
            <span key={i} className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--tpl-muted)', animation: `tpl-dot .6s ease-in-out ${i * 0.15}s infinite` }} />
        ))}
    </span>
);

function script({ data, isCouple, heading, title, dateLabel, guest, sessionLabel }: HeroContext): Message[] {
    const photo: Message[] = data.cover_photo ? [{ photo: true, content: <img src={data.cover_photo} alt={title} className="aspect-[3/4] w-44 rounded-xl object-cover" /> }] : [];
    const invite: ReactNode = (
        <>
            <span className="block text-xs opacity-70">Kepada Yth.</span>
            <strong className="block">{guest}</strong>
            {sessionLabel && <span className="block text-xs">{sessionLabel}</span>}
            Kami tunggu kehadirannya ya {'\u{1F48C}'}
        </>
    );

    if (!isCouple) {
        return [{ content: 'Halo! Ada kabar bahagia nih \u2728' }, { content: heading }, ...photo, { content: `Catat tanggalnya: ${dateLabel} \u{1F4C5}` }, { content: invite }];
    }

    return [
        { content: 'Kita jadi nih? \u{1F97A}' },
        { mine: true, content: 'Jadi dong. Selamanya, ya \u{1F90D}' },
        ...photo,
        { mine: true, content: `${dateLabel}. Udah aku tandain \u{1F4C5}` },
        { content: invite },
    ];
}

const Badge = () => (
    <span aria-hidden="true" className="mx-auto block w-fit rounded-2xl rounded-bl-sm px-4 py-1.5 text-sm tracking-widest" style={mineStyle}>
        {'\u2665\uFE0E\u2665\uFE0E\u2665\uFE0E'}
    </span>
);

const design: TemplateDesign = {
    coverVariant: 'editorial',
    effect: 'reactions',
    ornament: <Badge />,
    card: 'rounded-3xl border shadow-sm',
    photo: 'rounded-3xl',
    galleryItem: (i) => `rounded-3xl ${i % 2 ? 'rounded-br-sm' : 'rounded-bl-sm'}`,
    hero: (ctx) => {
        const messages = script(ctx);
        const names = `${ctx.data.groom_nickname}${ctx.isCouple ? ` & ${ctx.data.bride_nickname}` : ''}`;
        const at = (i: number) => 1 + i * 1.3;

        return (
            <div className="mx-auto max-w-2xl px-4 pt-8">
                <div className="text-center">
                    <p className="text-sm" style={muted}>{ctx.heading}</p>
                    <h1 className="mt-1 text-4xl font-bold @md:text-5xl" style={{ ...display, ...accent }}>{names}</h1>
                </div>
                <div className="mx-auto mt-5 max-w-sm overflow-hidden rounded-[2rem] border shadow-xl" style={surface}>
                    <div className="flex items-center gap-3 border-b px-4 py-3" style={{ borderColor: 'var(--tpl-border)' }}>
                        <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full text-sm font-bold" style={mineStyle}>
                            {ctx.data.cover_photo ? <img src={ctx.data.cover_photo} alt="" className="h-full w-full object-cover" /> : ctx.data.groom_nickname.charAt(0)}
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{names}</p>
                            <p className="flex items-center gap-1 text-xs" style={muted}>
                                <span className="h-2 w-2 rounded-full bg-emerald-500" style={ctx.animated ? { animation: 'tpl-pulse 1.6s ease-in-out infinite' } : undefined} />
                                online
                            </p>
                        </div>
                    </div>
                    <ul className="space-y-3 p-4 pb-6">
                        {messages.map((message, i) => (
                            <li key={i} className={`relative flex ${message.mine ? 'justify-end' : 'justify-start'}`}>
                                {ctx.animated && <Typing start={at(i) - 0.9} mine={message.mine} />}
                                <div
                                    className={`relative max-w-[82%] rounded-2xl text-sm leading-relaxed ${message.photo ? 'p-1.5' : 'px-4 py-2'} ${message.mine ? 'rounded-br-sm' : 'rounded-bl-sm border'}`}
                                    style={{ ...(message.mine ? mineStyle : theirStyle), transformOrigin: message.mine ? 'bottom right' : 'bottom left', ...pop(ctx.animated, at(i)) }}
                                >
                                    {message.content}
                                    {i === messages.length - 1 && (
                                        <span aria-hidden="true" className="absolute -right-3 -bottom-3 rounded-full border px-1.5 py-0.5 text-xs" style={{ ...surface, ...pop(ctx.animated, at(i) + 0.9) }}>
                                            {'\u2764\uFE0F'}
                                        </span>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        );
    },
};

export function LoveChatTemplate(props: TemplateProps) {
    return <TemplateShell {...props} design={design} />;
}

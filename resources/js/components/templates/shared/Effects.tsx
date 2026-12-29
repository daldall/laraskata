import { motion } from 'motion/react';
import type { CSSProperties, ReactNode } from 'react';

export const KEYFRAMES = `
@keyframes tpl-fall { from { transform: translate3d(0,-10vh,0) rotate(0) } to { transform: translate3d(12vw,110vh,0) rotate(540deg) } }
@keyframes tpl-rise { from { transform: translate3d(0,110vh,0) } 50% { transform: translate3d(24px,50vh,0) } to { transform: translate3d(-12px,-15vh,0) } }
@keyframes tpl-twinkle { 50% { opacity: .15; transform: scale(.5) } }
@keyframes tpl-shoot { 0% { opacity: 0; transform: translate(0,0) rotate(25deg) } 5% { opacity: 1 } 20%, 100% { opacity: 0; transform: translate(280px,130px) rotate(25deg) } }
@keyframes tpl-shimmer { to { background-position: 200% center } }
@keyframes tpl-sway { from { transform: rotate(-4deg) } to { transform: rotate(6deg) } }
@keyframes tpl-marquee { to { transform: translateX(-50%) } }
@keyframes tpl-beat { 50% { transform: scale(1.15) } }
@keyframes tpl-spin { to { transform: rotate(360deg) } }
@keyframes tpl-zoom { to { transform: scale(1.15) } }
@keyframes tpl-drift { from { transform: translate3d(0,-10vh,0) rotate(0) } 50% { transform: translate3d(28px,50vh,0) rotate(120deg) } to { transform: translate3d(-10px,110vh,0) rotate(240deg) } }
@keyframes tpl-fly { from { transform: translate3d(-40%,0,0) } to { transform: translate3d(110%,-70px,0) } }
@keyframes tpl-bob { 50% { transform: translateY(8px) rotate(3deg) } }
@keyframes tpl-pulse { 50% { opacity: .25 } }
@keyframes tpl-glint { 0%, 100% { opacity: 0; transform: scale(.2) rotate(0) } 50% { opacity: .95; transform: scale(1.2) rotate(45deg) } }
@keyframes tpl-flip { from { transform: translate3d(0,-10vh,0) rotate(-20deg) rotateY(0) } to { transform: translate3d(8vw,110vh,0) rotate(40deg) rotateY(720deg) } }
@keyframes tpl-swing { from { transform: rotate(-2.5deg) } to { transform: rotate(2.5deg) } }
@keyframes tpl-drop { from { opacity: 0; transform: translateY(-48px) rotate(-9deg) } to { opacity: 1; transform: none } }
@keyframes tpl-appear { from { opacity: 0; filter: blur(10px); transform: translateY(18px) } to { opacity: 1; filter: blur(0); transform: none } }
@keyframes tpl-glow { 50% { box-shadow: 0 0 32px 4px color-mix(in srgb, var(--tpl-accent) 45%, transparent), inset 0 0 40px color-mix(in srgb, var(--tpl-accent) 20%, transparent) } }
@keyframes tpl-halo { 50% { opacity: .35; transform: scale(1.2) } }
@keyframes tpl-draw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
@keyframes tpl-sheen { 0% { transform: translateX(-100%) } 60%, 100% { transform: translateX(100%) } }
@keyframes tpl-print { from { clip-path: inset(0 0 100% 0) } to { clip-path: inset(0 0 0 0) } }
@keyframes tpl-scan { 0%, 100% { left: 0 } 50% { left: calc(100% - 3px) } }
@keyframes tpl-kenburns { to { transform: scale(1.14) translate(-1.5%,-1.5%) } }
@keyframes tpl-curtain { to { transform: scaleY(0) } }
@keyframes tpl-pop { from { opacity: 0; transform: translateY(14px) scale(.6) } to { opacity: 1; transform: none } }
@keyframes tpl-typing { 0%, 100% { opacity: 0 } 1%, 99% { opacity: 1 } }
@keyframes tpl-dot { 50% { transform: translateY(-4px); opacity: .4 } }
@keyframes tpl-react { 0% { opacity: 0; transform: translate3d(0,105vh,0) scale(.4) } 10% { opacity: 1 } 50% { transform: translate3d(18px,55vh,0) scale(1) } 80% { opacity: .9 } 100% { opacity: 0; transform: translate3d(-10px,5vh,0) scale(1.3) } }
@keyframes tpl-note { 0% { transform: translate3d(0,110vh,0) rotate(-20deg) } 25% { transform: translate3d(26px,80vh,0) rotate(15deg) } 50% { transform: translate3d(-20px,50vh,0) rotate(-15deg) } 75% { transform: translate3d(24px,20vh,0) rotate(18deg) } 100% { transform: translate3d(-10px,-10vh,0) rotate(-10deg) } }
@keyframes tpl-eq { 50% { transform: scaleY(.25) } }
@keyframes tpl-progress { from { transform: scaleX(0) } to { transform: scaleX(1) } }
@keyframes tpl-lyric { from { opacity: .2; transform: scale(.96) } to { opacity: 1; transform: none } }
@keyframes tpl-slide { from { transform: translateX(-35%) } to { transform: none } }
@keyframes tpl-aura { to { transform: translate(40px,-30px) scale(1.3) } }
@keyframes tpl-develop { from { filter: sepia(1) brightness(1.8) contrast(.6) blur(6px) } to { filter: none } }
`;

export type ParticleKind = 'petals' | 'lanterns' | 'stars' | 'leaves' | 'gold' | 'hearts' | 'roses' | 'nur' | 'flight' | 'bokeh' | 'deco' | 'memories' | 'reactions' | 'notes';

const BOKEH = ['rgba(255,184,108,.6)', 'rgba(255,138,128,.5)', 'rgba(255,214,140,.55)'];
const PASTEL = ['#f4a7b9', '#f6c6a8', '#c9b6e4'];
const REACTIONS = ['\u2764\uFE0F', '\u{1F970}', '\u{1F48C}', '\u2728', '\u{1F60D}'];
const NOTES = ['\u266A', '\u266B', '\u2665\uFE0E', '\u266C'];
const NEON = ['#ff6fae', '#b49bff', '#5fd0f0'];

/** Isi partikel untuk efek yang butuh bentuk khusus. */
function particleShape(kind: ParticleKind, i: number, delay: string): ReactNode {
    switch (kind) {
        case 'hearts':
            return '\u2665\uFE0E';
        // Bintang delapan sudut, senada dengan ornamen Nur Islami.
        case 'nur':
            return (
                <svg viewBox="0 0 28 28" className="h-full w-full" fill="currentColor" fillOpacity={i % 3 === 0 ? 0.45 : 0} stroke="currentColor" strokeWidth="1.6" style={{ animation: `tpl-twinkle ${3 + (i % 3)}s ease-in-out ${delay} infinite` }}>
                    <rect x="6" y="6" width="16" height="16" />
                    <rect x="6" y="6" width="16" height="16" transform="rotate(45 14 14)" />
                </svg>
            );
        // Pesawat kertas berjejak (genap) dan awan (ganjil).
        case 'flight':
            return i % 2 === 0 ? (
                <svg width="112" height="26" viewBox="0 0 112 26" className="block" style={{ animation: `tpl-bob ${2.5 + (i % 3) * 0.5}s ease-in-out infinite` }}>
                    <path d="M14 18C30 6 46 26 62 16S80 12 88 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="4 5" />
                    <text x="0" y="23" fontSize="12" fill="#e8718d">{'\u2665\uFE0E'}</text>
                    <path d="M110 10 84 2 92 12Z" fill="currentColor" />
                    <path d="M110 10 92 12 90 22Z" fill="currentColor" opacity=".6" />
                </svg>
            ) : (
                <svg width="90" height="42" viewBox="0 0 90 42" className="block" fill="currentColor">
                    <path d="M20 40a18 18 0 0 1 0-32 20 20 0 0 1 36-2 16 16 0 0 1 20 16 10 10 0 0 1-4 18Z" />
                </svg>
            );
        // Polaroid mini (genap) dan hati garis (ganjil).
        case 'memories':
            return i % 2 === 0 ? (
                <span className="flex h-full w-full items-center justify-center text-[10px] text-white" style={{ backgroundColor: PASTEL[(i / 2) % PASTEL.length] }}>{'\u2665\uFE0E'}</span>
            ) : (
                '\u2661\uFE0E'
            );
        // Balon reaksi emoji ala chat.
        case 'reactions':
            return REACTIONS[i % REACTIONS.length];
        case 'notes':
            return NOTES[i % NOTES.length];
        default:
            return null;
    }
}

export function Particles({ kind, still = false }: { kind: ParticleKind; still?: boolean }) {
    const count = { petals: 18, lanterns: 9, stars: 45, leaves: 14, gold: 28, hearts: 14, roses: 16, nur: 18, flight: 9, bokeh: 16, deco: 34, memories: 16, reactions: 10, notes: 16 }[kind];

    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: count }, (_, i) => {
                const left = `${(i * 37 + 11) % 100}%`;
                const seconds = 8 + ((i * 7) % 9);
                const delay = `-${(i * 13) % 17}s`;
                const size = 8 + ((i * 5) % 9);
                // Sebar posisi awal merata untuk animasi yang durasinya panjang.
                const spread = (duration: number) => `-${(((i * 0.618) % 1) * duration).toFixed(2)}s`;
                const orb = 22 + ((i * 17) % 54);

                const styles: Record<typeof kind, CSSProperties> = {
                    petals: { left, top: 0, width: size, height: size * 1.3, borderRadius: '100% 0 100% 0', backgroundColor: '#f4a7b9', opacity: 0.75, animation: `tpl-fall ${seconds}s linear ${delay} infinite` },
                    lanterns: { left, top: 0, width: size + 6, height: (size + 6) * 1.35, borderRadius: '45% 45% 25% 25%', background: 'linear-gradient(#ffd27a, #f0762b)', boxShadow: '0 0 18px 4px rgba(255,160,60,.5)', opacity: 0.7, animation: `tpl-rise ${seconds * 2}s linear ${delay} infinite` },
                    leaves: { left, top: 0, width: size * 1.6, height: size * 0.9, borderRadius: '100% 0 100% 0', backgroundColor: 'var(--tpl-accent)', opacity: 0.45, animation: `tpl-fall ${seconds + 3}s linear ${delay} infinite` },
                    gold: { left, top: 0, width: 3 + (i % 4), height: 3 + (i % 4), borderRadius: '50%', backgroundColor: '#e8b94f', boxShadow: '0 0 8px 2px rgba(232,185,79,.6)', animation: `tpl-rise ${seconds + 6}s linear ${delay} infinite` },
                    hearts: { left, top: 0, fontSize: size + 6, lineHeight: 1, color: '#e8718d', opacity: 0.7, animation: `tpl-rise ${seconds + 8}s linear ${delay} infinite` },
                    roses: { left, top: 0, width: size + 4, height: size + 4, borderRadius: '60% 0 60% 60%', background: 'linear-gradient(135deg, #f0718f, #9f1239)', opacity: 0.8, animation: `tpl-fall ${seconds + 2}s linear ${delay} infinite` },
                    stars: { left, top: `${(i * 53 + 7) % 100}%`, width: 1 + (i % 3), height: 1 + (i % 3), borderRadius: '50%', backgroundColor: '#fff', animation: still ? undefined : `tpl-twinkle ${2 + (i % 3)}s ease-in-out ${delay} infinite` },
                    nur: { left, top: 0, width: size + 8, height: size + 8, color: 'var(--tpl-accent)', filter: 'drop-shadow(0 0 5px var(--tpl-accent))', opacity: 0.8, animation: `tpl-drift ${seconds + 12}s linear ${spread(seconds + 12)} infinite` },
                    flight:
                        i % 2 === 0
                            ? { left: 0, width: '100%', top: `${8 + ((i * 11) % 82)}%`, color: 'var(--tpl-accent)', opacity: 0.75, animation: `tpl-fly ${seconds + 7}s linear ${spread(seconds + 7)} infinite` }
                            : { left: 0, width: '100%', top: `${(i * 23 + 4) % 84}%`, color: 'var(--tpl-muted)', opacity: 0.16, animation: `tpl-fly ${seconds * 3 + 20}s linear ${spread(seconds * 3 + 20)} infinite` },
                    bokeh: { left, top: 0, width: orb, height: orb, borderRadius: '50%', background: `radial-gradient(circle, ${BOKEH[i % 3]} 0%, ${BOKEH[i % 3]} 30%, transparent 70%)`, opacity: 0.7, animation: `tpl-rise ${seconds * 2 + 10}s linear ${spread(seconds * 2 + 10)} infinite, tpl-pulse ${3 + (i % 4)}s ease-in-out ${delay} infinite` },
                    deco:
                        i % 4 === 0
                            ? { left, top: 0, width: 5, height: 14, backgroundColor: 'var(--tpl-accent)', clipPath: 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)', opacity: 0.8, animation: `tpl-fall ${seconds + 4}s linear ${spread(seconds + 4)} infinite` }
                            : { left, top: `${(i * 53 + 7) % 100}%`, width: size + 4, height: size + 4, backgroundColor: 'var(--tpl-accent)', clipPath: 'polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%)', opacity: 0, animation: `tpl-glint ${2.5 + (i % 4) * 0.7}s ease-in-out ${delay} infinite` },
                    memories:
                        i % 2 === 0
                            ? { left, top: 0, width: size + 14, height: (size + 14) * 1.2, padding: '2px 2px 6px', backgroundColor: '#fff', boxShadow: '0 3px 8px rgba(0,0,0,.18)', opacity: 0.9, animation: `tpl-flip ${seconds + 7}s linear ${spread(seconds + 7)} infinite` }
                            : { left, top: 0, fontSize: size + 10, lineHeight: 1, color: '#e8718d', animation: `tpl-flip ${seconds + 10}s linear ${spread(seconds + 10)} infinite` },
                    reactions: { left: `${(i % 2 === 0 ? 1 : 84) + ((i * 3) % 8)}%`, top: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', width: size * 2 + 10, height: size * 2 + 10, fontSize: size + 4, borderRadius: '50% 50% 50% 4px', backgroundColor: 'rgba(255,255,255,.92)', boxShadow: '0 4px 12px rgba(120,30,70,.18)', animation: `tpl-react ${seconds + 5}s ease-in-out ${spread(seconds + 5)} infinite` },
                    notes: { left, top: 0, fontSize: size + 10, lineHeight: 1, color: NEON[i % NEON.length], textShadow: '0 0 10px currentColor', opacity: 0.85, animation: `tpl-note ${seconds + 9}s linear ${spread(seconds + 9)} infinite` },
                };

                return <span key={i} className="absolute" style={styles[kind]}>{particleShape(kind, i, delay)}</span>;
            })}
        </div>
    );
}

/** Nama muncul huruf demi huruf. */
export function RevealText({ text, animate, delay = 0.3 }: { text: string; animate: boolean; delay?: number }) {
    if (!animate) return <>{text}</>;

    return (
        <>
            <span className="sr-only">{text}</span>
            {Array.from(text).map((char, i) => (
                <motion.span
                    key={i}
                    aria-hidden="true"
                    className="inline-block whitespace-pre"
                    initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ delay: delay + i * 0.09, duration: 0.6 }}
                >
                    {char}
                </motion.span>
            ))}
        </>
    );
}

export const script: CSSProperties = { fontFamily: "'Great Vibes', var(--tpl-font-display), cursive" };

export function ScriptFont() {
    return <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap" />;
}

/** Teks tersingkap dari kiri ke kanan seperti sedang ditulis. */
export function Handwritten({ children, animate, delay }: { children: string; animate: boolean; delay: number }) {
    if (!animate) return <span className="block px-2">{children}</span>;

    return (
        <motion.span className="block px-2" initial={{ clipPath: 'inset(-20% 100% -20% 0%)' }} animate={{ clipPath: 'inset(-20% -5% -20% 0%)' }} transition={{ delay, duration: 1.4, ease: 'easeInOut' }}>
            {children}
        </motion.span>
    );
}
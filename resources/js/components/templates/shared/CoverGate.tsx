import { AnimatePresence, motion } from 'motion/react';
import { MailOpen } from 'lucide-react';

interface CoverGateProps {
    isOpen: boolean;
    onOpen: () => void;
    groomNickname: string;
    brideNickname: string;
    eventDateLabel: string;
    guestName: string;
    sessionLabel?: string | null;
    coverPhoto?: string | null;
    variant?: 'editorial' | 'botanical';
    headingLabel?: string;
    isCouple?: boolean;
}

export function CoverGate({
    isOpen,
    onOpen,
    groomNickname,
    brideNickname,
    eventDateLabel,
    guestName,
    sessionLabel,
    coverPhoto,
    variant = 'editorial',
    headingLabel = 'Undangan Pernikahan',
    isCouple = true,
}: CoverGateProps) {
    return (
        <AnimatePresence>
            {!isOpen && (
                <motion.div
                    initial={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -32 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-y-auto px-6 py-10 text-center"
                    style={{
                        backgroundColor: 'var(--tpl-bg)',
                        color: 'var(--tpl-text)',
                        fontFamily: 'var(--tpl-font-body)',
                    }}
                >
                    {coverPhoto && (
                        <div
                            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-15"
                            style={{ backgroundImage: `url(${coverPhoto})` }}
                        />
                    )}

                    <div
                        className="relative z-10 w-full max-w-md border px-6 py-10 sm:px-10 sm:py-12"
                        style={{
                            backgroundColor: 'var(--tpl-surface)',
                            borderColor: 'var(--tpl-border)',
                        }}
                    >
                        {variant === 'botanical' && (
                            <div className="mx-auto mb-4 flex justify-center" style={{ color: 'var(--tpl-accent)' }}>
                                <svg width="42" height="22" viewBox="0 0 42 22" fill="none" aria-hidden="true">
                                    <path d="M21 20C21 12 14 5 4 4C8 12 14 18 21 20Z" stroke="currentColor" strokeWidth="1.2" />
                                    <path d="M21 20C21 12 28 5 38 4C34 12 28 18 21 20Z" stroke="currentColor" strokeWidth="1.2" />
                                    <line x1="21" y1="2" x2="21" y2="21" stroke="currentColor" strokeWidth="1.1" />
                                </svg>
                            </div>
                        )}

                        <p className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: 'var(--tpl-accent)' }}>
                            {headingLabel}
                        </p>

                        <h1
                            className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl"
                            style={{ fontFamily: 'var(--tpl-font-display)', color: 'var(--tpl-text)' }}
                        >
                            {isCouple ? (
                                <>
                                    {groomNickname} <span className="italic font-normal">&amp;</span> {brideNickname}
                                </>
                            ) : (
                                groomNickname
                            )}
                        </h1>

                        <p className="mt-3 text-xs uppercase tracking-[0.16em]" style={{ color: 'var(--tpl-muted)' }}>
                            {eventDateLabel}
                        </p>

                        <div className="my-7 h-px w-full" style={{ backgroundColor: 'var(--tpl-border)' }} />

                        <p className="text-xs leading-relaxed" style={{ color: 'var(--tpl-muted)' }}>
                            Kepada Yth. Bapak/Ibu/Saudara/i
                        </p>
                        <p className="mt-1.5 text-lg font-semibold" style={{ color: 'var(--tpl-text)' }}>
                            {guestName || 'Tamu Undangan'}
                        </p>
                        {sessionLabel && (
                            <p
                                className="mt-2 inline-block border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]"
                                style={{ borderColor: 'var(--tpl-border)', color: 'var(--tpl-accent)' }}
                            >
                                {sessionLabel}
                            </p>
                        )}

                        <div className="mt-8">
                            <button
                                type="button"
                                onClick={onOpen}
                                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition-opacity hover:opacity-90"
                                style={{
                                    backgroundColor: 'var(--tpl-accent)',
                                    color: '#FAF8F5',
                                }}
                            >
                                <MailOpen className="size-4" strokeWidth={1.5} />
                                Buka Undangan
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

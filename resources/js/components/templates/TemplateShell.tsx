import { getEventTypeConfig, getInvitationDisplayTitle } from '@/lib/event-types';
import { formatShortDate } from '@/lib/invitation-themes';
import type { TemplateProps } from '@/types/invitation';
import { motion, useReducedMotion } from 'motion/react';
import { type CSSProperties, type ReactNode, useState } from 'react';
import { CountdownBlock } from './shared/CountdownBlock';
import { CoverGate } from './shared/CoverGate';
import { KEYFRAMES, type ParticleKind, Particles } from './shared/Effects';
import { EventSection } from './shared/EventSection';
import { GiftSection } from './shared/GiftSection';
import { RsvpSection } from './shared/RsvpSection';

export const display: CSSProperties = { fontFamily: 'var(--tpl-font-display)' };
export const accent: CSSProperties = { color: 'var(--tpl-accent)' };
export const muted: CSSProperties = { color: 'var(--tpl-muted)' };
export const line: CSSProperties = { borderColor: 'var(--tpl-border)' };
export const surface: CSSProperties = { borderColor: 'var(--tpl-border)', backgroundColor: 'var(--tpl-surface)' };

export interface HeroContext {
    data: TemplateProps['invitationData'];
    isCouple: boolean;
    eventLabel: string;
    heading: string;
    title: string;
    dateLabel: string;
    guest: string;
    sessionLabel: TemplateProps['sessionLabel'];
    animated: boolean;
}

export interface TemplateDesign {
    hero: (ctx: HeroContext) => ReactNode;
    ornament: ReactNode;
    coverVariant: 'editorial' | 'botanical';
    card: string;
    photo: string;
    galleryItem: (index: number) => string;
    filmstrip?: boolean;
    effect?: ParticleKind;
}

export function Names({ data, isCouple }: HeroContext) {
    if (!isCouple) return <>{data.groom_nickname}</>;

    return (
        <>
            {data.groom_nickname}
            <span className="block text-2xl font-normal italic opacity-70">&amp;</span>
            {data.bride_nickname}
        </>
    );
}

export function Guest({ guest, sessionLabel, onDark }: HeroContext & { onDark?: boolean }) {
    return (
        <div className="mt-6 text-sm">
            <p className="text-xs" style={onDark ? undefined : muted}>Kepada Yth.</p>
            <p className="font-semibold">{guest}</p>
            {sessionLabel && <p className="text-xs" style={onDark ? undefined : accent}>{sessionLabel}</p>}
        </div>
    );
}

export function TemplateShell({ design, ...props }: TemplateProps & { design: TemplateDesign }) {
    const { invitationData: data, guestName, sessionLabel, mode, isEditorPreview = false, onSelectSection, rsvps = [], onOpenInvitation, onSubmitRsvp, existingRsvp } = props;
    const [opened, setOpened] = useState(isEditorPreview || mode === 'static');

    const visibility = data.sections_visibility;
    const isAnimated = mode === 'animated';
    const config = getEventTypeConfig(data.event_type);
    const title = getInvitationDisplayTitle(data);
    const dateLabel = formatShortDate(data.events?.[0]?.date ?? '');
    const photos = data.gallery ?? [];
    const strip = design.filmstrip && isAnimated;
    const reducedMotion = useReducedMotion();
    const animated = isAnimated && opened && !reducedMotion;

    const people = [
        { name: data.groom_name, nick: data.groom_nickname, parents: data.groom_parents, photo: data.groom_photo, role: config.isCouple ? 'Mempelai Pria' : config.sectionTitle },
        { name: data.bride_name, nick: data.bride_nickname, parents: data.bride_parents, photo: data.bride_photo, role: config.isCouple ? 'Mempelai Wanita' : 'Keluarga / Tuan Rumah' },
    ].filter((person) => person.name);

    const reveal = isAnimated
        ? { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.15 }, transition: { duration: 0.55 } }
        : { initial: false as const };

    const section = (key: string, children: ReactNode, className = 'break-inside-avoid') => {
        const editable = isEditorPreview && onSelectSection;

        return (
            <motion.section
                {...reveal}
                onClick={editable ? () => onSelectSection(key) : undefined}
                className={`${className} ${editable ? 'cursor-pointer hover:outline hover:outline-1 hover:outline-[var(--tpl-accent)]' : ''}`}
            >
                {children}
            </motion.section>
        );
    };

    const heading = (text: string) => (
        <div className="mb-6 text-center">
            {design.ornament}
            <h3 className="mt-2 text-2xl font-semibold" style={display}>{text}</h3>
        </div>
    );

    return (
        <div className="min-h-full w-full" style={{ backgroundColor: 'var(--tpl-bg)', color: 'var(--tpl-text)', fontFamily: 'var(--tpl-font-body)' }}>
            {animated && <style>{KEYFRAMES}</style>}
            {animated && design.effect && (
                <div className="pointer-events-none sticky top-0 z-20 h-0">
                    <div className="relative h-[100dvh]">
                        <Particles kind={design.effect} />
                    </div>
                </div>
            )}
            {isAnimated && !isEditorPreview && (
                <CoverGate
                    isOpen={opened}
                    onOpen={() => {
                        setOpened(true);
                        onOpenInvitation?.();
                    }}
                    groomNickname={data.groom_nickname}
                    brideNickname={data.bride_nickname}
                    eventDateLabel={dateLabel}
                    guestName={guestName}
                    sessionLabel={sessionLabel}
                    coverPhoto={data.cover_photo}
                    variant={design.coverVariant}
                    headingLabel={`Undangan ${config.label}`}
                    isCouple={config.isCouple}
                />
            )}

            {section('couple', design.hero({ data, isCouple: config.isCouple, eventLabel: config.label, heading: config.invitationHeading, title, dateLabel, guest: guestName || 'Tamu Undangan', sessionLabel, animated }))}

            <div className="mx-auto max-w-2xl space-y-12 px-5 py-10 @md:px-10">
                {data.opening_greeting && (
                    <p className="text-center text-sm leading-relaxed whitespace-pre-line" style={muted}>{data.opening_greeting}</p>
                )}

                {visibility.quote && data.quote && section('quote', <blockquote className="text-center text-lg leading-relaxed italic" style={display}>{data.quote}</blockquote>)}

                {section('couple', (
                    <>
                        {heading(config.sectionTitle)}
                        <div className={`grid gap-6 ${people.length > 1 ? '@md:grid-cols-2' : ''}`}>
                            {people.map((person) => (
                                <div key={person.role} className={`p-5 text-center ${design.card}`} style={surface}>
                                    {visibility.couple_photos && (person.photo ? (
                                        <img src={person.photo} alt={person.name} className={`mx-auto mb-4 aspect-[4/5] w-40 object-cover ${design.photo}`} />
                                    ) : (
                                        <div className={`mx-auto mb-4 flex aspect-[4/5] w-40 items-center justify-center text-4xl ${design.photo}`} style={{ ...display, ...accent, backgroundColor: 'var(--tpl-bg)' }}>
                                            {(person.nick || person.name).charAt(0)}
                                        </div>
                                    ))}
                                    <p className="text-xs" style={accent}>{person.role}</p>
                                    <h2 className="mt-1 text-2xl font-semibold" style={display}>{person.name}</h2>
                                    {person.parents && <p className="mt-2 text-xs leading-relaxed" style={muted}>{person.parents}</p>}
                                </div>
                            ))}
                        </div>
                    </>
                ))}

                {visibility.countdown && data.events.length > 0 && section('events', <CountdownBlock events={data.events} mode={mode} />)}

                {data.events.length > 0 && section('events', (
                    <>
                        {heading('Rangkaian Acara')}
                        <EventSection events={data.events} coupleLabel={title} mode={mode} />
                    </>
                ), '')}

                {visibility.gallery && photos.length > 0 && section('gallery', (
                    <>
                        {heading('Galeri Momen')}
                        <div className={strip ? 'flex snap-x snap-mandatory gap-2 overflow-x-auto pb-3' : 'grid grid-cols-2 gap-4 @md:grid-cols-3'}>
                            {photos.map((url, index) => (
                                <img key={`${url}-${index}`} src={url} alt={`Momen ${index + 1}`} className={`aspect-[4/5] object-cover ${strip ? 'w-3/4 shrink-0 snap-center' : 'w-full'} ${design.galleryItem(index)}`} />
                            ))}
                        </div>
                    </>
                ))}

                {visibility.gift && section('gift', <GiftSection giftAccounts={data.gift_accounts} qrisPath={data.qris_path} giftAddress={data.gift_address} mode={mode} />)}

                {visibility.rsvp && isAnimated && section('rsvp', (
                    <RsvpSection guestName={guestName} mode={mode} isEditorPreview={isEditorPreview} rsvps={rsvps} existingRsvp={existingRsvp} onSubmitRsvp={onSubmitRsvp} />
                ), '')}

                <motion.footer {...reveal} className="break-inside-avoid text-center">
                    {data.closing_text && <p className="mb-4 text-sm leading-relaxed" style={muted}>{data.closing_text}</p>}
                    {design.ornament}
                    <p className="mt-3 text-2xl font-semibold" style={display}>{title}</p>
                </motion.footer>
            </div>
        </div>
    );
}
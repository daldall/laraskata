import { AmbientMusicPlayer } from '@/components/AmbientMusicPlayer';
import AppLogo from '@/components/app-logo';
import { TemplateRenderer } from '@/components/templates/TemplateRenderer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FONT_PRESETS, getSampleInvitation, PALETTE_PRESETS } from '@/lib/invitation-themes';
import type { SharedData } from '@/types';
import type { TemplateItem, ThemeFontKey, ThemePaletteKey } from '@/types/invitation';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, Eye, FileText, Monitor, Palette, Smartphone, Sparkles, Type } from 'lucide-react';
import { useMemo, useState } from 'react';

interface WelcomeProps {
    templates: TemplateItem[];
}

export default function Welcome({ templates }: WelcomeProps) {
    const { auth } = usePage<SharedData>().props;
    const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
    const [demoTemplate, setDemoTemplate] = useState<TemplateItem | null>(null);
    const [demoDevice, setDemoDevice] = useState<'mobile' | 'desktop'>('mobile');
    const [demoMode, setDemoMode] = useState<'animated' | 'static'>('animated');
    const [demoPalette, setDemoPalette] = useState<ThemePaletteKey>('template_default');
    const [demoAccentColor, setDemoAccentColor] = useState('#7F2B2B');
    const [demoBackgroundColor, setDemoBackgroundColor] = useState('#FAF8F5');
    const [demoFont, setDemoFont] = useState<ThemeFontKey>('template_default');
    const [creatingTemplateId, setCreatingTemplateId] = useState<number | null>(null);

    const categories = useMemo(() => {
        const unique = Array.from(new Set(templates.map((item) => item.category)));
        return ['Semua', ...unique];
    }, [templates]);

    const filteredTemplates = useMemo(() => {
        if (selectedCategory === 'Semua') return templates;
        return templates.filter((item) => item.category === selectedCategory);
    }, [selectedCategory, templates]);

    const heroTemplate = templates[0];
    const heroInvitation = useMemo(() => (heroTemplate ? getSampleInvitation(heroTemplate) : null), [heroTemplate]);

    const demoInvitation = useMemo(() => {
        if (!demoTemplate) return null;
        return {
            ...getSampleInvitation(demoTemplate),
            theme_palette: demoPalette,
            custom_accent_color: demoAccentColor,
            custom_background_color: demoBackgroundColor,
            theme_font: demoFont,
        };
    }, [demoTemplate, demoPalette, demoAccentColor, demoBackgroundColor, demoFont]);

    const handleOpenDemo = (template: TemplateItem) => {
        setDemoTemplate(template);
        setDemoPalette('template_default');
        setDemoAccentColor(
            template.default_palette === 'sage-garden'
                ? '#4A5D4E'
                : template.default_palette === 'dusty-mauve'
                ? '#8C4A5E'
                : template.default_palette === 'midnight-navy'
                ? '#1E3A5F'
                : template.default_palette === 'warm-terracotta'
                ? '#9A4A2E'
                : '#7F2B2B',
        );
        setDemoBackgroundColor(
            template.default_palette === 'sage-garden'
                ? '#F3F6F2'
                : template.default_palette === 'dusty-mauve'
                ? '#FBF6F7'
                : template.default_palette === 'midnight-navy'
                ? '#F4F6F9'
                : template.default_palette === 'warm-terracotta'
                ? '#FAF4EE'
                : '#FAF8F5',
        );
        setDemoFont('template_default');
        setDemoDevice('mobile');
        setDemoMode('animated');
    };

    const handleUseTemplate = (template: TemplateItem) => {
        if (!auth.user) {
            router.visit(route('register'));
            return;
        }

        setCreatingTemplateId(template.id);
        router.post(
            route('invitations.store'),
            { template_id: template.id },
            {
                onFinish: () => setCreatingTemplateId(null),
            },
        );
    };

    return (
        <>
            <Head title="Undangan Pernikahan Digital Bergaya Editorial" />

            <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917]">
                {/* Editorial Top Header */}
                <header className="sticky top-0 z-30 border-b border-[#E5DFD5] bg-[#FAF8F5]/95 backdrop-blur-xs">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
                        <Link href={route('home')} className="inline-flex items-center">
                            <AppLogo />
                        </Link>

                        <nav className="flex items-center gap-3 sm:gap-5">
                            <a
                                href="#katalog"
                                className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-[#57534E] transition-colors hover:text-[#1C1917] sm:inline"
                            >
                                Katalog Templat
                            </a>
                            <a
                                href="#alur"
                                className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-[#57534E] transition-colors hover:text-[#1C1917] md:inline"
                            >
                                Cara Kerja
                            </a>
                            <Link
                                href={route('pricing')}
                                className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-[#57534E] transition-colors hover:text-[#1C1917] md:inline"
                            >
                                Paket
                            </Link>

                            {auth.user ? (
                                <Button asChild size="sm">
                                    <Link href={route('dashboard')}>Buka Dashboard</Link>
                                </Button>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Button asChild variant="ghost" size="sm">
                                        <Link href={route('login')}>Masuk</Link>
                                    </Button>
                                    <Button asChild size="sm">
                                        <Link href={route('register')}>Buat Undangan</Link>
                                    </Button>
                                </div>
                            )}
                        </nav>
                    </div>
                </header>

                {/* Magazine Cover Hero */}
                <section className="border-b border-[#E5DFD5]">
                    <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-12 lg:py-20">
                        <div className="lg:col-span-6">
                            <div className="inline-flex items-center gap-2 border border-[#E5DFD5] bg-white px-3 py-1">
                                <span className="size-1.5 rounded-full bg-[#7F2B2B]" />
                                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#57534E]">
                                    Edisi Pernikahan Digital &amp; Cetak
                                </span>
                            </div>

                            <h1 className="mt-6 font-serif text-4xl font-semibold leading-[1.06] tracking-tight text-[#1C1917] sm:text-5xl lg:text-6xl">
                                Undangan pernikahan setenang <span className="italic text-[#7F2B2B]">lembaran majalah</span>, siap dibagikan dalam hitungan menit.
                            </h1>

                            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#57534E]">
                                Pilih templat terkurasi, sesuaikan palet warna, gaya huruf, musik latar MP3, dan daftar tamu. Bagikan lewat link personal WhatsApp maupun PDF statis yang tajam untuk dicetak.
                            </p>

                            <div className="mt-8 flex flex-wrap items-center gap-3">
                                <Button asChild size="lg">
                                    <Link href={auth.user ? route('dashboard') : route('try-editor')}>
                                        {auth.user ? 'Kelola Undangan Saya' : 'Coba Editor Tanpa Daftar'}
                                        <ArrowRight className="size-4" strokeWidth={1.5} />
                                    </Link>
                                </Button>
                                <Button asChild variant="outline" size="lg">
                                    <a href="#katalog">Lihat Katalog Templat</a>
                                </Button>
                            </div>

                            <div className="mt-6 flex flex-wrap items-center gap-2">
                                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Jenis Acara:</span>
                                {['Pernikahan', 'Lamaran', 'Aqiqah', 'Khitanan', 'Ulang Tahun'].map((eventLabel) => (
                                    <span
                                        key={eventLabel}
                                        className="rounded-sm border border-[#E5DFD5] bg-white px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#1C1917]"
                                    >
                                        {eventLabel}
                                    </span>
                                ))}
                            </div>

                            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#E5DFD5] pt-6">
                                <div>
                                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">01 / Format Ganda</p>
                                    <p className="mt-1 text-xs text-[#57534E]">Link web interaktif &amp; PDF A5 siap cetak</p>
                                </div>
                                <div>
                                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">02 / Ramah HP</p>
                                    <p className="mt-1 text-xs text-[#57534E]">Edit mudah langsung dari genggaman</p>
                                </div>
                                <div>
                                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">03 / Tamu &amp; RSVP</p>
                                    <p className="mt-1 text-xs text-[#57534E]">Link personal &amp; rekap kehadiran</p>
                                </div>
                            </div>
                        </div>

                        {/* Device Mockup Frame */}
                        <div className="lg:col-span-6">
                            <div className="rounded-sm border border-[#E5DFD5] bg-[#F2EDE4] p-4 sm:p-7">
                                <div className="mb-3 flex items-center justify-between">
                                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#57534E]">
                                        Pratinjau Langsung · 390px Mobile
                                    </span>
                                    {heroTemplate && (
                                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7F2B2B]">
                                            {heroTemplate.name}
                                        </span>
                                    )}
                                </div>

                                <div className="mx-auto max-w-[360px] overflow-hidden rounded-sm border border-[#1C1917]/15 bg-white">
                                    <div className="flex items-center justify-between border-b border-[#E5DFD5] bg-[#FAF8F5] px-3 py-2">
                                        <span className="font-mono text-[10px] text-[#57534E]">laraskata.com/u/rizky-nadia</span>
                                        <span className="size-1.5 rounded-full bg-[#166534]" />
                                    </div>
                                    <div className="max-h-[470px] overflow-y-auto">
                                        {heroTemplate && heroInvitation && (
                                            <TemplateRenderer
                                                template={heroTemplate}
                                                invitationData={heroInvitation}
                                                guestName="Bapak Arifin & Ibu Sari"
                                                mode="animated"
                                                isEditorPreview
                                            />
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Editorial 3-Step Flow */}
                <section id="alur" className="border-b border-[#E5DFD5] bg-white">
                    <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
                        <div className="flex flex-col justify-between gap-4 border-b border-[#E5DFD5] pb-6 sm:flex-row sm:items-end">
                            <div>
                                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7F2B2B]">Cara Kerja</p>
                                <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#1C1917]">
                                    Tiga langkah menuju hari bahagia
                                </h2>
                            </div>
                            <p className="max-w-md text-sm text-[#57534E]">
                                Tanpa perlu keahlian desain. Tata letak tetap rapi otomatis apa pun palet warna atau gaya huruf yang Anda pilih.
                            </p>
                        </div>

                        <div className="mt-8 grid gap-6 md:grid-cols-3">
                            {[
                                {
                                    index: '01 / PILIH TEMPLAT',
                                    title: 'Mulai dengan struktur majalah yang matang',
                                    desc: 'Setiap templat sudah terisi contoh teks bahasa Indonesia yang rapi. Ganti templat kapan saja tanpa kehilangan data.',
                                },
                                {
                                    index: '02 / SESUAIKAN ISI',
                                    title: 'Atur warna, huruf, acara, dan musik MP3',
                                    desc: 'Nyalakan atau matikan bagian sesuai kebutuhan, pakai preset salam berbagai agama, dan lihat hasilnya seketika.',
                                },
                                {
                                    index: '03 / BAGIKAN',
                                    title: 'Kirim link personal & unduh PDF statis',
                                    desc: 'Sebar undangan interaktif lewat WhatsApp dengan nama tamu otomatis, plus PDF A5 dengan tautan Maps aktif.',
                                },
                            ].map((step) => (
                                <div key={step.index} className="rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-6">
                                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7F2B2B]">{step.index}</p>
                                    <h3 className="mt-3 font-serif text-2xl font-semibold text-[#1C1917]">{step.title}</h3>
                                    <p className="mt-2 text-sm leading-relaxed text-[#57534E]">{step.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Template Catalog */}
                <section id="katalog" className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
                    <div className="flex flex-col justify-between gap-6 border-b border-[#E5DFD5] pb-6 md:flex-row md:items-end">
                        <div>
                            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7F2B2B]">Katalog Terkurasi</p>
                            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl">
                                Pilih karakter undangan Anda
                            </h2>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {categories.map((category) => (
                                <button
                                    key={category}
                                    type="button"
                                    onClick={() => setSelectedCategory(category)}
                                    className={`cursor-pointer rounded-sm border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                                        selectedCategory === category
                                            ? 'border-[#1C1917] bg-[#1C1917] text-[#FAF8F5]'
                                            : 'border-[#E5DFD5] bg-white text-[#57534E] hover:border-[#1C1917] hover:text-[#1C1917]'
                                    }`}
                                >
                                    {category}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mt-10 grid gap-8 md:grid-cols-2">
                        {filteredTemplates.map((template, index) => {
                            const sample = getSampleInvitation(template);
                            const defaultPaletteInfo = PALETTE_PRESETS[template.default_palette as keyof typeof PALETTE_PRESETS];

                            return (
                                <article key={template.id} className="flex flex-col justify-between rounded-sm border border-[#E5DFD5] bg-white">
                                    <div>
                                        {/* Live Miniature Preview Frame */}
                                        <div className="relative h-72 overflow-hidden border-b border-[#E5DFD5] bg-[#F2EDE4] p-4">
                                            <div className="mx-auto h-full max-w-[300px] overflow-hidden border border-[#1C1917]/15 bg-white">
                                                <div className="origin-top scale-[0.72]" style={{ width: '138.8%' }}>
                                                    <TemplateRenderer
                                                        template={template}
                                                        invitationData={sample}
                                                        guestName="Bapak/Ibu Tamu"
                                                        mode="static"
                                                        isEditorPreview
                                                    />
                                                </div>
                                            </div>
                                            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#F2EDE4] to-transparent" />
                                        </div>

                                        <div className="p-6">
                                            <div className="flex items-center justify-between gap-2">
                                                <Badge variant="burgundy">
                                                    0{index + 1} / {template.category}
                                                </Badge>
                                                {defaultPaletteInfo && (
                                                    <span className="inline-flex items-center gap-1.5 text-xs text-[#57534E]">
                                                        <span
                                                            className="size-3 rounded-full border border-[#1C1917]/20"
                                                            style={{ backgroundColor: defaultPaletteInfo.accent }}
                                                        />
                                                        {defaultPaletteInfo.label}
                                                    </span>
                                                )}
                                            </div>

                                            <h3 className="mt-3 font-serif text-3xl font-semibold text-[#1C1917]">{template.name}</h3>
                                            <p className="mt-2 text-sm leading-relaxed text-[#57534E]">{template.description}</p>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3 border-t border-[#E5DFD5] px-6 py-4">
                                        <Button type="button" variant="outline" onClick={() => handleOpenDemo(template)}>
                                            <Eye className="size-4" strokeWidth={1.5} />
                                            Lihat Demo
                                        </Button>
                                        <Button
                                            type="button"
                                            disabled={creatingTemplateId === template.id}
                                            onClick={() => handleUseTemplate(template)}
                                            className="flex-1 sm:flex-none"
                                        >
                                            <Sparkles className="size-4" strokeWidth={1.5} />
                                            {creatingTemplateId === template.id ? 'Menyiapkan...' : 'Gunakan Templat Ini'}
                                        </Button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>

                {/* Editorial Footer */}
                <footer className="border-t border-[#E5DFD5] bg-white">
                    <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 py-8 sm:flex-row sm:items-center sm:px-8">
                        <AppLogo />
                        <p className="text-xs text-[#57534E]">
                            LarasKata — Platform undangan pernikahan digital bergaya editorial dengan URL interaktif &amp; PDF statis.
                        </p>
                    </div>
                </footer>
            </div>

            {/* Interactive Template Demo Modal */}
            <Dialog open={Boolean(demoTemplate)} onOpenChange={(open) => !open && setDemoTemplate(null)}>
                <DialogContent className="flex h-[90vh] max-w-5xl flex-col gap-0 overflow-hidden rounded-sm border-[#E5DFD5] bg-[#FAF8F5] p-0">
                    <DialogHeader className="border-b border-[#E5DFD5] bg-white px-5 py-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-3 pr-8">
                            <div>
                                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7F2B2B]">Demo Interaktif Templat</p>
                                <DialogTitle className="font-serif text-2xl font-semibold text-[#1C1917]">
                                    {demoTemplate?.name}
                                </DialogTitle>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <div className="inline-flex rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-0.5">
                                    <button
                                        type="button"
                                        onClick={() => setDemoDevice('mobile')}
                                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs ${
                                            demoDevice === 'mobile' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                        }`}
                                    >
                                        <Smartphone className="size-3.5" strokeWidth={1.5} />
                                        HP (390px)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDemoDevice('desktop')}
                                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs ${
                                            demoDevice === 'desktop' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                        }`}
                                    >
                                        <Monitor className="size-3.5" strokeWidth={1.5} />
                                        Laptop
                                    </button>
                                </div>

                                <div className="inline-flex rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-0.5">
                                    <button
                                        type="button"
                                        onClick={() => setDemoMode('animated')}
                                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs ${
                                            demoMode === 'animated' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                        }`}
                                    >
                                        Mode Link
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDemoMode('static')}
                                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs ${
                                            demoMode === 'static' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                        }`}
                                    >
                                        <FileText className="size-3.5" strokeWidth={1.5} />
                                        Mode PDF
                                    </button>
                                </div>

                                {demoTemplate && (
                                    <Button size="sm" onClick={() => handleUseTemplate(demoTemplate)}>
                                        Gunakan Templat Ini
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Palette & Font Bar */}
                        <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-[#E5DFD5] pt-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#57534E]">
                                    <Palette className="size-3" strokeWidth={1.5} />
                                    Palet:
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setDemoPalette('template_default')}
                                    className={`cursor-pointer rounded-sm border px-2 py-0.5 text-[11px] ${
                                        demoPalette === 'template_default'
                                            ? 'border-[#7F2B2B] bg-[#7F2B2B]/10 text-[#7F2B2B]'
                                            : 'border-[#E5DFD5] text-[#57534E]'
                                    }`}
                                >
                                    Bawaan
                                </button>
                                {Object.values(PALETTE_PRESETS).map((palette) => (
                                    <button
                                        key={palette.key}
                                        type="button"
                                        onClick={() => setDemoPalette(palette.key)}
                                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[11px] ${
                                            demoPalette === palette.key
                                                ? 'border-[#7F2B2B] bg-[#7F2B2B]/10 text-[#7F2B2B]'
                                                : 'border-[#E5DFD5] text-[#57534E]'
                                        }`}
                                    >
                                        <span className="size-2.5 rounded-full" style={{ backgroundColor: palette.accent }} />
                                        {palette.label}
                                    </button>
                                ))}
                                <button
                                    type="button"
                                    onClick={() => setDemoPalette('custom')}
                                    className={`cursor-pointer rounded-sm border px-2 py-0.5 text-[11px] ${
                                        demoPalette === 'custom'
                                            ? 'border-[#7F2B2B] bg-[#7F2B2B]/10 text-[#7F2B2B]'
                                            : 'border-[#E5DFD5] text-[#57534E]'
                                    }`}
                                >
                                    Warna Sendiri
                                </button>
                                {demoPalette === 'custom' && (
                                    <span className="flex items-center gap-2 rounded-sm border border-[#E5DFD5] bg-white px-2 py-1">
                                        <label className="flex items-center gap-1.5 text-[10px] text-[#57534E]">
                                            <span>Background</span>
                                            <input
                                                type="color"
                                                aria-label="Warna background demo"
                                                value={demoBackgroundColor}
                                                onChange={(e) => setDemoBackgroundColor(e.target.value)}
                                                className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0"
                                            />
                                        </label>
                                        <label className="flex items-center gap-1.5 text-[10px] text-[#57534E]">
                                            <span>Aksen</span>
                                            <input
                                                type="color"
                                                aria-label="Warna aksen demo"
                                                value={demoAccentColor}
                                                onChange={(e) => setDemoAccentColor(e.target.value)}
                                                className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0"
                                            />
                                        </label>
                                    </span>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#57534E]">
                                    <Type className="size-3" strokeWidth={1.5} />
                                    Huruf:
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setDemoFont('template_default')}
                                    className={`cursor-pointer rounded-sm border px-2 py-0.5 text-[11px] ${
                                        demoFont === 'template_default'
                                            ? 'border-[#7F2B2B] bg-[#7F2B2B]/10 text-[#7F2B2B]'
                                            : 'border-[#E5DFD5] text-[#57534E]'
                                    }`}
                                >
                                    Bawaan
                                </button>
                                {Object.values(FONT_PRESETS).map((font) => (
                                    <button
                                        key={font.key}
                                        type="button"
                                        onClick={() => setDemoFont(font.key)}
                                        className={`cursor-pointer rounded-sm border px-2 py-0.5 text-[11px] ${
                                            demoFont === font.key
                                                ? 'border-[#7F2B2B] bg-[#7F2B2B]/10 text-[#7F2B2B]'
                                                : 'border-[#E5DFD5] text-[#57534E]'
                                        }`}
                                    >
                                        {font.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </DialogHeader>

                    <div className="flex-1 overflow-y-auto bg-[#F2EDE4] p-4 sm:p-8">
                        {demoTemplate && demoInvitation && (
                            <div
                                className={`mx-auto overflow-hidden border border-[#1C1917]/15 bg-white transition-all ${
                                    demoDevice === 'mobile' ? 'max-w-[390px]' : 'max-w-3xl'
                                }`}
                            >
                                <TemplateRenderer
                                    template={demoTemplate}
                                    invitationData={demoInvitation}
                                    guestName="Bapak Arifin & Ibu Sari"
                                    mode={demoMode}
                                    isEditorPreview
                                />
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            <AmbientMusicPlayer src="/audio/laraskata-ambient.mp3" />
        </>
    );
}

import AppLogo from '@/components/app-logo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Check, Minus } from 'lucide-react';

interface PlanLimits {
    max_invitations?: number;
    max_gallery_photos?: number;
    max_events?: number;
    allow_music?: boolean;
    allow_pdf_export?: boolean;
    allow_custom_color?: boolean;
    allow_qris_gift?: boolean;
    allow_pro_templates?: boolean;
    show_watermark?: boolean;
}

interface PricingPlan {
    id: number;
    slug: string;
    name: string;
    tagline: string | null;
    price: number;
    duration_days: number | null;
    limits: PlanLimits;
    is_featured: boolean;
}

interface PricingProps {
    plans: PricingPlan[];
    currentPlanSlug: string | null;
    currentPlanName: string | null;
    planExpiresAt: string | null;
}

function buildFeatureList(limits: PlanLimits): Array<{ label: string; included: boolean }> {
    return [
        { label: `Maksimal ${limits.max_invitations ?? 1} undangan aktif`, included: true },
        { label: `Maksimal ${limits.max_gallery_photos ?? 0} foto galeri`, included: (limits.max_gallery_photos ?? 0) > 0 },
        { label: `Maksimal ${limits.max_events ?? 1} jadwal acara`, included: true },
        { label: 'Amplop digital & QRIS', included: Boolean(limits.allow_qris_gift) },
        { label: 'Musik latar MP3 & pustaka bawaan', included: Boolean(limits.allow_music) },
        { label: 'Ekspor PDF statis A5 / A4', included: Boolean(limits.allow_pdf_export) },
        { label: 'Warna background & aksen kustom', included: Boolean(limits.allow_custom_color) },
        { label: 'Akses semua templat Pro', included: Boolean(limits.allow_pro_templates) },
        { label: 'Hilangkan footer "Dibuat dengan LarasKata"', included: !Boolean(limits.show_watermark) },
    ];
}

export default function Pricing({ plans, currentPlanSlug, currentPlanName, planExpiresAt }: PricingProps) {
    const { auth } = usePage<SharedData>().props;
    const isLoggedIn = Boolean(auth?.user);

    return (
        <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917]">
            <Head title="Paket & Fitur — LarasKata" />

            <header className="sticky top-0 z-30 border-b border-[#E5DFD5] bg-[#FAF8F5]/95 backdrop-blur-xs">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link href={route('home')} className="inline-flex items-center">
                        <AppLogo />
                    </Link>

                    <div className="flex items-center gap-3">
                        <Button asChild variant="ghost" size="sm">
                            <Link href={isLoggedIn ? route('dashboard') : route('home')}>
                                <ArrowLeft className="size-3.5" strokeWidth={1.5} />
                                {isLoggedIn ? 'Dashboard' : 'Beranda'}
                            </Link>
                        </Button>
                        {!isLoggedIn && (
                            <Button asChild size="sm">
                                <Link href={route('try-editor')}>Coba Tanpa Daftar</Link>
                            </Button>
                        )}
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div className="max-w-2xl">
                        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7F2B2B]">Paket &amp; Layanan</p>
                        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-[#1C1917] sm:text-5xl">
                            Pilih paket sesuai kebutuhan <span className="italic font-normal text-[#7F2B2B]">acara Anda</span>
                        </h1>
                        <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
                            Daftar paket di bawah disinkronkan langsung dari pengaturan Admin LarasKata. Naikkan paket saat Anda membutuhkan lebih
                            banyak foto, musik latar, ekspor PDF, atau menghapus watermark.
                        </p>
                    </div>

                    {isLoggedIn && currentPlanName && (
                        <div className="shrink-0 rounded-sm border border-[#7F2B2B]/30 bg-white px-4 py-3 text-left sm:text-right">
                            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7F2B2B]">Paket Aktif Anda</p>
                            <p className="mt-0.5 font-serif text-2xl font-semibold text-[#1C1917]">{currentPlanName}</p>
                            <p className="text-[11px] text-[#57534E]">
                                {planExpiresAt ? `Berlaku s/d ${new Date(planExpiresAt).toLocaleDateString('id-ID')}` : 'Aktif selamanya'}
                            </p>
                        </div>
                    )}
                </div>

                {plans.length === 0 ? (
                    <div className="mt-10 rounded-sm border border-[#E5DFD5] bg-white p-10 text-center text-sm text-[#57534E]">
                        Belum ada paket aktif yang tersedia saat ini.
                    </div>
                ) : (
                    <div className="mt-10 grid gap-6 lg:grid-cols-3">
                        {plans.map((plan, index) => {
                            const isCurrent = isLoggedIn && currentPlanSlug === plan.slug;
                            const features = buildFeatureList(plan.limits);
                            const stepNumber = String(index + 1).padStart(2, '0');

                            return (
                                <article
                                    key={plan.id}
                                    className={`flex flex-col justify-between rounded-sm border bg-white p-6 sm:p-7 ${
                                        isCurrent
                                            ? 'border-[#166534] ring-1 ring-[#166534]/20'
                                            : plan.is_featured
                                              ? 'border-[#7F2B2B]'
                                              : 'border-[#E5DFD5]'
                                    }`}
                                >
                                    <div>
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7F2B2B]">
                                                {stepNumber} / {plan.name}
                                            </span>
                                            {isCurrent && <Badge variant="published">Paket Aktif</Badge>}
                                            {!isCurrent && plan.is_featured && <Badge variant="burgundy">Rekomendasi</Badge>}
                                        </div>

                                        <div className="mt-5 flex flex-wrap items-baseline gap-2">
                                            <span className="font-serif text-4xl font-semibold text-[#1C1917]">
                                                {plan.price === 0 ? 'Gratis' : `Rp ${plan.price.toLocaleString('id-ID')}`}
                                            </span>
                                            <span className="text-xs text-[#57534E]">
                                                / {plan.duration_days ? `${plan.duration_days} hari` : 'selamanya'}
                                            </span>
                                        </div>

                                        <p className="mt-2 text-xs leading-relaxed text-[#57534E]">
                                            {plan.tagline || 'Paket undangan digital LarasKata.'}
                                        </p>

                                        <ul className="mt-6 space-y-2.5 border-t border-[#E5DFD5] pt-5">
                                            {features.map((feature) => (
                                                <li key={feature.label} className="flex items-start gap-2.5 text-xs leading-relaxed">
                                                    {feature.included ? (
                                                        <Check className="mt-0.5 size-3.5 shrink-0 text-[#166534]" strokeWidth={1.75} />
                                                    ) : (
                                                        <Minus className="mt-0.5 size-3.5 shrink-0 text-[#57534E]/40" strokeWidth={1.5} />
                                                    )}
                                                    <span className={feature.included ? 'text-[#1C1917]' : 'text-[#57534E]/60 line-through'}>
                                                        {feature.label}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <div className="mt-8 pt-4">
                                        {isCurrent ? (
                                            <Button asChild variant="outline" className="w-full">
                                                <Link href={route('dashboard')}>Buka Dashboard</Link>
                                            </Button>
                                        ) : plan.price === 0 ? (
                                            <Button asChild variant="outline" className="w-full">
                                                <Link href={isLoggedIn ? route('dashboard') : route('try-editor')}>
                                                    {isLoggedIn ? 'Kembali ke Dashboard' : 'Mulai Gratis'}
                                                </Link>
                                            </Button>
                                        ) : (
                                            <Button asChild variant={plan.is_featured ? 'default' : 'outline'} className="w-full">
                                                <a
                                                    href={`mailto:halo@laraskata.com?subject=${encodeURIComponent(`Aktivasi Paket ${plan.name} LarasKata`)}`}
                                                >
                                                    Pilih Paket {plan.name}
                                                </a>
                                            </Button>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}

                <div className="mt-10 rounded-sm border border-[#E5DFD5] bg-[#F2EDE4] p-5 text-xs leading-relaxed text-[#57534E] sm:p-6">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7F2B2B]">Catatan Paket</p>
                    <p className="mt-1.5">
                        Pembayaran dilakukan melalui tim LarasKata; payment gateway otomatis belum diaktifkan. Admin dapat mengaktifkan atau
                        memperbarui paket akun kapan saja melalui menu <strong>Panel Admin → Pengguna</strong>.
                    </p>
                </div>
            </main>
        </div>
    );
}

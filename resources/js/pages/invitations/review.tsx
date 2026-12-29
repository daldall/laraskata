import AppLogo from '@/components/app-logo';
import { TemplateRenderer } from '@/components/templates/TemplateRenderer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { getInvitationDisplayTitle } from '@/lib/event-types';
import type { SharedData } from '@/types';
import type { InvitationData } from '@/types/invitation';
import { Head, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, MessageSquareWarning, Monitor, Smartphone } from 'lucide-react';
import { useState } from 'react';

interface ReviewPageProps {
    invitation: InvitationData;
    reviewToken: string;
    eventTypeLabel: string;
}

const APPROVAL_META = {
    none: { label: 'Menunggu Review', variant: 'secondary' as const },
    pending: { label: 'Menunggu Persetujuan Anda', variant: 'burgundy' as const },
    approved: { label: 'Sudah Disetujui', variant: 'published' as const },
    revision: { label: 'Perlu Revisi', variant: 'outline' as const },
};

export default function ClientReview({ invitation, reviewToken, eventTypeLabel }: ReviewPageProps) {
    const { flash } = usePage<SharedData>().props;
    const [device, setDevice] = useState<'mobile' | 'desktop'>('mobile');
    const [mode, setMode] = useState<'animated' | 'static'>('animated');
    const title = getInvitationDisplayTitle(invitation);
    const statusKey = invitation.client_approval_status ?? 'pending';
    const statusMeta = APPROVAL_META[statusKey] ?? APPROVAL_META.pending;

    const { data, setData, post, processing, errors } = useForm({
        decision: 'approved' as 'approved' | 'revision',
        note: invitation.client_approval_note ?? '',
    });

    const handleSubmit = (decision: 'approved' | 'revision') => {
        setData('decision', decision);
        post(route('client-review.submit', reviewToken), {
            preserveScroll: true,
        });
    };

    return (
        <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917]">
            <Head title={`Persetujuan Desain — ${title}`} />

            <header className="sticky top-0 z-30 border-b border-[#E5DFD5] bg-white/95 backdrop-blur-xs">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3">
                        <AppLogo />
                        <span className="hidden h-5 w-px bg-[#E5DFD5] sm:block" />
                        <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-[#57534E] sm:inline">
                            Tinjauan Klien · {eventTypeLabel}
                        </span>
                    </div>
                    <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
                {flash?.success && (
                    <div className="mb-6 rounded-sm border border-[#166534]/30 bg-[#166534]/10 px-4 py-3 text-sm text-[#166534]">
                        {flash.success}
                    </div>
                )}

                <div className="grid gap-6 lg:grid-cols-12">
                    {/* Approval Panel */}
                    <aside className="space-y-5 lg:col-span-4">
                        <div className="rounded-sm border border-[#E5DFD5] bg-white p-6">
                            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7F2B2B]">Konfirmasi Desain</p>
                            <h1 className="mt-1.5 font-serif text-3xl font-semibold text-[#1C1917]">{title}</h1>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#57534E]">
                                Halo <strong>{invitation.client_name || 'Klien'}</strong>, silakan periksa seluruh nama, tanggal, alamat, dan tampilan
                                undangan di sebelah kanan sebelum memberikan persetujuan.
                            </p>

                            <div className="mt-5 space-y-3 border-t border-[#E5DFD5] pt-5">
                                <div>
                                    <Label htmlFor="review_note" className="text-xs font-medium text-[#1C1917]">
                                        Catatan / Permintaan Revisi (Opsional)
                                    </Label>
                                    <Textarea
                                        id="review_note"
                                        rows={4}
                                        value={data.note}
                                        onChange={(e) => setData('note', e.target.value)}
                                        placeholder="Contoh: Mohon ubah jam resepsi menjadi 11:30 WIB, sisanya sudah sesuai."
                                        className="mt-1.5"
                                    />
                                    {errors.note && <p className="mt-1 text-xs text-[#B91C1C]">{errors.note}</p>}
                                </div>

                                <div className="grid gap-2.5 pt-2">
                                    <Button type="button" disabled={processing} onClick={() => handleSubmit('approved')} className="w-full">
                                        <CheckCircle2 className="size-4" strokeWidth={1.5} />
                                        Setujui Desain Ini
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={processing}
                                        onClick={() => handleSubmit('revision')}
                                        className="w-full"
                                    >
                                        <MessageSquareWarning className="size-4" strokeWidth={1.5} />
                                        Minta Revisi
                                    </Button>
                                </div>
                            </div>

                            {invitation.client_approved_at && (
                                <p className="mt-4 border-t border-[#E5DFD5] pt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#166534]">
                                    Disetujui pada {new Date(invitation.client_approved_at).toLocaleString('id-ID')}
                                </p>
                            )}
                        </div>
                    </aside>

                    {/* Preview Canvas */}
                    <section className="lg:col-span-8">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-[#E5DFD5] bg-white px-4 py-2.5">
                            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Pratinjau Undangan</span>
                            <div className="flex items-center gap-2">
                                <div className="inline-flex rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-0.5">
                                    <button
                                        type="button"
                                        onClick={() => setDevice('mobile')}
                                        className={`inline-flex cursor-pointer items-center gap-1 rounded-sm px-2.5 py-1 text-xs ${
                                            device === 'mobile' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                        }`}
                                    >
                                        <Smartphone className="size-3.5" strokeWidth={1.5} />
                                        HP
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDevice('desktop')}
                                        className={`inline-flex cursor-pointer items-center gap-1 rounded-sm px-2.5 py-1 text-xs ${
                                            device === 'desktop' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                        }`}
                                    >
                                        <Monitor className="size-3.5" strokeWidth={1.5} />
                                        Laptop
                                    </button>
                                </div>
                                <div className="inline-flex rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-0.5">
                                    <button
                                        type="button"
                                        onClick={() => setMode('animated')}
                                        className={`cursor-pointer rounded-sm px-2.5 py-1 text-xs ${
                                            mode === 'animated' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                        }`}
                                    >
                                        Link
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setMode('static')}
                                        className={`cursor-pointer rounded-sm px-2.5 py-1 text-xs ${
                                            mode === 'static' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                        }`}
                                    >
                                        PDF
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-sm border border-[#E5DFD5] bg-[#F2EDE4] p-4 sm:p-6">
                            <div
                                className={`mx-auto overflow-hidden border border-[#1C1917]/15 bg-white transition-all ${
                                    device === 'mobile' ? 'max-w-[390px]' : 'max-w-3xl'
                                }`}
                            >
                                <TemplateRenderer
                                    invitationData={invitation}
                                    guestName="Tamu Undangan"
                                    mode={mode}
                                    isEditorPreview
                                />
                            </div>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
}

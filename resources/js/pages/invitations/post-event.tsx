import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, SharedData } from '@/types';
import type { GuestPhotoItem, InvitationData } from '@/types/invitation';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Camera, Check, ExternalLink, EyeOff, Heart, Save, Trash2 } from 'lucide-react';

interface PostEventPageProps {
    invitation: InvitationData;
    photos: GuestPhotoItem[];
    hasLastEventPassed: boolean;
}

export default function PostEventPage({ invitation, photos, hasLastEventPassed }: PostEventPageProps) {
    const { flash } = usePage<SharedData>().props;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Undangan Saya', href: route('dashboard') },
        { title: `${invitation.groom_nickname} & ${invitation.bride_nickname}`, href: route('invitations.edit', invitation.id) },
        { title: 'Setelah Acara', href: route('invitations.post-event.index', invitation.id) },
    ];

    const { data, setData, patch, processing, errors } = useForm({
        thank_you_enabled: Boolean(invitation.thank_you_enabled),
        thank_you_message:
            invitation.thank_you_message ??
            `Terima kasih yang tulus atas kehadiran, doa restu, dan kehangatan Bapak/Ibu/Saudara/i pada hari bahagia kami.\nSemoga Allah SWT / Tuhan Yang Maha Esa membalas segala kebaikan Anda.`,
        guest_album_enabled: Boolean(invitation.guest_album_enabled),
    });

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        patch(route('invitations.post-event.update', invitation.id), { preserveScroll: true });
    };

    const handleToggleApprove = (photo: GuestPhotoItem) => {
        router.patch(
            route('invitations.post-event.photos.toggle-approve', { invitation: invitation.id, photo: photo.id }),
            {},
            { preserveScroll: true },
        );
    };

    const handleDeletePhoto = (photo: GuestPhotoItem) => {
        router.delete(route('invitations.post-event.photos.destroy', { invitation: invitation.id, photo: photo.id }), {
            preserveScroll: true,
        });
    };

    const approvedCount = photos.filter((p) => p.is_approved).length;
    const pendingCount = photos.length - approvedCount;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Setelah Acara — ${invitation.groom_nickname} & ${invitation.bride_nickname}`} />

            {flash?.success && (
                <div className="mb-6 rounded-sm border border-[#166534]/30 bg-[#166534]/10 px-4 py-3 text-sm text-[#166534]">{flash.success}</div>
            )}
            {flash?.error && (
                <div className="mb-6 rounded-sm border border-[#B91C1C]/30 bg-[#B91C1C]/10 px-4 py-3 text-sm text-[#B91C1C]">{flash.error}</div>
            )}

            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5DFD5] pb-6">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7F2B2B]">Setelah Acara / Ucapan &amp; Album</p>
                    <h1 className="mt-1.5 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl">
                        {invitation.groom_nickname} &amp; {invitation.bride_nickname}
                    </h1>
                    <p className="mt-1 text-sm text-[#57534E]">
                        Aktifkan halaman ucapan terima kasih dan album foto kiriman tamu. Foto tamu hanya tampil publik setelah Anda setujui.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Button asChild variant="outline">
                        <a href={route('public.invitation.show', invitation.slug)} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="size-4" strokeWidth={1.5} />
                            Lihat Halaman Publik
                        </a>
                    </Button>
                    <Button asChild variant="outline">
                        <Link href={route('dashboard')}>
                            <ArrowLeft className="size-4" strokeWidth={1.5} />
                            Dashboard
                        </Link>
                    </Button>
                </div>
            </div>

            {!hasLastEventPassed && (
                <div className="mt-6 rounded-sm border border-[#E5DFD5] bg-[#F2EDE4] px-4 py-3 text-xs text-[#57534E]">
                    Catatan: Jadwal acara terakhir Anda belum lewat. Anda tetap dapat menyiapkan pesan terima kasih dan mengaktifkan album kapan saja sebelum maupun sesudah acara selesai.
                </div>
            )}

            <form onSubmit={handleSave} className="mt-8 space-y-6 rounded-sm border border-[#E5DFD5] bg-white p-6">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">01 / Pengaturan Halaman Setelah Acara</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <label className="flex cursor-pointer items-start gap-3 rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-4">
                        <input
                            type="checkbox"
                            checked={data.thank_you_enabled}
                            onChange={(e) => setData('thank_you_enabled', e.target.checked)}
                            className="mt-1 size-4 accent-[#7F2B2B]"
                        />
                        <div>
                            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C1917]">
                                <Heart className="size-3.5 text-[#7F2B2B]" strokeWidth={1.5} />
                                Tampilkan Ucapan Terima Kasih
                            </span>
                            <p className="mt-0.5 text-xs text-[#57534E]">Menampilkan kartu ucapan terima kasih di bagian akhir halaman undangan publik.</p>
                        </div>
                    </label>

                    <label className="flex cursor-pointer items-start gap-3 rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-4">
                        <input
                            type="checkbox"
                            checked={data.guest_album_enabled}
                            onChange={(e) => setData('guest_album_enabled', e.target.checked)}
                            className="mt-1 size-4 accent-[#7F2B2B]"
                        />
                        <div>
                            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C1917]">
                                <Camera className="size-3.5 text-[#7F2B2B]" strokeWidth={1.5} />
                                Buka Album Foto Kiriman Tamu
                            </span>
                            <p className="mt-0.5 text-xs text-[#57534E]">Tamu dapat mengunggah foto kenangan. Wajib Anda setujui sebelum tampil publik.</p>
                        </div>
                    </label>
                </div>

                <div>
                    <Label htmlFor="thank_you_message" className="text-xs">
                        Isi Pesan Ucapan Terima Kasih
                    </Label>
                    <textarea
                        id="thank_you_message"
                        rows={4}
                        value={data.thank_you_message}
                        onChange={(e) => setData('thank_you_message', e.target.value)}
                        className="mt-1 w-full rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-2 text-sm leading-relaxed text-[#1C1917] focus:border-[#7F2B2B] focus:outline-none"
                    />
                    {errors.thank_you_message && <p className="mt-1 text-xs text-[#B91C1C]">{errors.thank_you_message}</p>}
                </div>

                <Button type="submit" disabled={processing}>
                    <Save className="size-4" strokeWidth={1.5} />
                    {processing ? 'Menyimpan...' : 'Simpan Pengaturan'}
                </Button>
            </form>

            {/* Moderation Grid */}
            <section className="mt-8 rounded-sm border border-[#E5DFD5] bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DFD5] px-6 py-4">
                    <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">02 / Moderasi Album Foto Tamu</p>
                        <p className="mt-0.5 text-xs text-[#57534E]">
                            Total: {photos.length} · Disetujui: {approvedCount} · Menunggu Persetujuan: {pendingCount}
                        </p>
                    </div>
                </div>

                {photos.length === 0 ? (
                    <div className="p-10 text-center text-sm text-[#57534E]">
                        Belum ada foto yang diunggah tamu. Saat album foto aktif, kiriman tamu akan muncul di sini untuk Anda setujui.
                    </div>
                ) : (
                    <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
                        {photos.map((photo) => (
                            <article key={photo.id} className="flex flex-col justify-between overflow-hidden rounded-sm border border-[#E5DFD5] bg-[#FAF8F5]">
                                <div>
                                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#F2EDE4]">
                                        <img
                                            src={photo.path}
                                            alt={photo.caption || `Foto dari ${photo.uploader_name || 'Tamu'}`}
                                            className="size-full object-cover"
                                        />
                                    </div>
                                    <div className="p-4">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="truncate text-sm font-semibold text-[#1C1917]">
                                                {photo.uploader_name || photo.guest?.name || 'Tamu Undangan'}
                                            </span>
                                            <Badge variant={photo.is_approved ? 'published' : 'secondary'}>
                                                {photo.is_approved ? 'Tampil' : 'Menunggu'}
                                            </Badge>
                                        </div>
                                        {photo.caption && <p className="mt-1 text-xs text-[#57534E]">{photo.caption}</p>}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-2 border-t border-[#E5DFD5] bg-white px-4 py-2.5">
                                    <Button size="sm" variant={photo.is_approved ? 'outline' : 'default'} onClick={() => handleToggleApprove(photo)}>
                                        {photo.is_approved ? (
                                            <>
                                                <EyeOff className="size-3.5" strokeWidth={1.5} />
                                                Sembunyikan
                                            </>
                                        ) : (
                                            <>
                                                <Check className="size-3.5" strokeWidth={1.5} />
                                                Setujui
                                            </>
                                        )}
                                    </Button>

                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        aria-label="Hapus foto"
                                        onClick={() => handleDeletePhoto(photo)}
                                        className="text-[#57534E] hover:bg-[#B91C1C]/10 hover:text-[#B91C1C]"
                                    >
                                        <Trash2 className="size-4" strokeWidth={1.5} />
                                    </Button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </AppLayout>
    );
}

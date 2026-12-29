import { getCsrfHeaders } from '@/lib/greeting-presets';
import type { GuestPhotoItem, InvitationData } from '@/types/invitation';
import { Camera, Heart, Loader2, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';

interface PostEventPublicSectionProps {
    invitation: InvitationData;
    guestName: string;
    guestToken?: string | null;
    photos: GuestPhotoItem[];
}

export function PostEventPublicSection({ invitation, guestName, guestToken, photos }: PostEventPublicSectionProps) {
    const showThankYou = Boolean(invitation.thank_you_enabled);
    const showAlbum = Boolean(invitation.guest_album_enabled);

    const [uploaderName, setUploaderName] = useState(guestName !== 'Tamu Undangan' ? guestName : '');
    const [caption, setCaption] = useState('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [lightboxPhoto, setLightboxPhoto] = useState<GuestPhotoItem | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    if (!showThankYou && !showAlbum) {
        return null;
    }

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedFile) {
            setErrorMessage('Pilih foto terlebih dahulu.');
            return;
        }

        setUploading(true);
        setSuccessMessage(null);
        setErrorMessage(null);

        try {
            const formData = new FormData();
            formData.append('photo', selectedFile);
            formData.append('uploader_name', uploaderName.trim());
            formData.append('caption', caption.trim());
            if (guestToken) formData.append('guest_token', guestToken);
            formData.append('website', ''); // honeypot

            const response = await fetch(route('public.invitation.photos.store', invitation.slug), {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    ...getCsrfHeaders(),
                },
                body: formData,
            });

            const json = await response.json().catch(() => ({}));
            if (!response.ok) {
                const firstErr = json?.errors ? Object.values(json.errors).flat()[0] : null;
                setErrorMessage((firstErr as string) || json?.message || 'Gagal mengunggah foto. Coba lagi.');
                return;
            }

            setSuccessMessage(json?.message || 'Foto berhasil dikirim dan menunggu persetujuan mempelai.');
            setSelectedFile(null);
            setCaption('');
            if (fileInputRef.current) fileInputRef.current.value = '';
        } catch {
            setErrorMessage('Koneksi bermasalah. Silakan coba lagi.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="border-t border-[#E5DFD5] bg-[#FAF8F5]">
            <div className="mx-auto max-w-2xl space-y-12 px-5 py-14">
                {showThankYou && (
                    <section className="rounded-sm border border-[#E5DFD5] bg-white p-8 text-center">
                        <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7F2B2B]">
                            <Heart className="size-3.5" strokeWidth={1.5} />
                            Ucapan Terima Kasih
                        </div>
                        <h2 className="mt-3 font-serif text-3xl font-semibold text-[#1C1917]">
                            Terima Kasih Atas Kehadiran &amp; Doa Restu
                        </h2>
                        <p className="mx-auto mt-4 max-w-lg whitespace-pre-line text-sm leading-relaxed text-[#57534E]">
                            {invitation.thank_you_message?.trim() ||
                                `Merupakan kebahagiaan tak terhingga bagi kami atas kehadiran, doa restu, dan kehangatan yang telah Bapak/Ibu/Saudara/i berikan pada hari bahagia ${invitation.groom_nickname} & ${invitation.bride_nickname}. Semoga kebaikan Anda dibalas dengan keberkahan berlipat ganda.`}
                        </p>
                        <p className="mt-6 font-serif text-xl italic text-[#7F2B2B]">
                            {invitation.groom_nickname} &amp; {invitation.bride_nickname}
                        </p>
                    </section>
                )}

                {showAlbum && (
                    <section className="space-y-6">
                        <div className="text-center">
                            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7F2B2B]">
                                <Camera className="size-3.5" strokeWidth={1.5} />
                                Kenangan Bersama
                            </div>
                            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917]">Album Foto Tamu</h2>
                            <p className="mt-1.5 text-sm text-[#57534E]">
                                Bagikan momen terbaik yang Anda abadikan selama acara. Foto akan tampil setelah disetujui mempelai.
                            </p>
                        </div>

                        <form onSubmit={handleUpload} className="space-y-4 rounded-sm border border-[#E5DFD5] bg-white p-6">
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="guest-photo-name" className="block text-xs font-medium text-[#1C1917]">
                                        Nama Anda
                                    </label>
                                    <input
                                        id="guest-photo-name"
                                        type="text"
                                        maxLength={80}
                                        value={uploaderName}
                                        onChange={(e) => setUploaderName(e.target.value)}
                                        placeholder="Contoh: Raka Pratama"
                                        className="mt-1 w-full rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C1917] focus:border-[#7F2B2B] focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="guest-photo-caption" className="block text-xs font-medium text-[#1C1917]">
                                        Keterangan Singkat (Opsional)
                                    </label>
                                    <input
                                        id="guest-photo-caption"
                                        type="text"
                                        maxLength={200}
                                        value={caption}
                                        onChange={(e) => setCaption(e.target.value)}
                                        placeholder="Contoh: Foto bareng di pelaminan"
                                        className="mt-1 w-full rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C1917] focus:border-[#7F2B2B] focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="guest-photo-file" className="block text-xs font-medium text-[#1C1917]">
                                    Pilih Foto (JPG / PNG / WebP, maks. 10MB)
                                </label>
                                <input
                                    ref={fileInputRef}
                                    id="guest-photo-file"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                                    className="mt-1 block w-full cursor-pointer rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1C1917] file:mr-3 file:rounded-sm file:border-0 file:bg-[#1C1917] file:px-3 file:py-1 file:text-xs file:font-medium file:text-[#FAF8F5]"
                                />
                            </div>

                            {successMessage && (
                                <div className="rounded-sm border border-[#166534]/30 bg-[#166534]/10 px-3 py-2 text-xs text-[#166534]">
                                    {successMessage}
                                </div>
                            )}
                            {errorMessage && (
                                <div className="rounded-sm border border-[#B91C1C]/30 bg-[#B91C1C]/10 px-3 py-2 text-xs text-[#B91C1C]">
                                    {errorMessage}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={uploading || !selectedFile}
                                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#1C1917] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#FAF8F5] transition-colors hover:bg-[#332E2A] disabled:opacity-50"
                            >
                                {uploading ? <Loader2 className="size-4 animate-spin" strokeWidth={1.5} /> : <Upload className="size-4" strokeWidth={1.5} />}
                                {uploading ? 'Mengunggah Foto...' : 'Kirim Foto ke Album'}
                            </button>
                        </form>

                        {photos.length === 0 ? (
                            <div className="rounded-sm border border-[#E5DFD5] bg-white p-8 text-center text-sm text-[#57534E]">
                                Belum ada foto yang ditampilkan. Jadilah yang pertama membagikan momen bahagia ini.
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                {photos.map((photo) => (
                                    <button
                                        key={photo.id}
                                        type="button"
                                        onClick={() => setLightboxPhoto(photo)}
                                        className="group cursor-pointer overflow-hidden rounded-sm border border-[#E5DFD5] bg-white text-left"
                                    >
                                        <div className="aspect-square w-full overflow-hidden bg-[#F2EDE4]">
                                            <img
                                                src={photo.path}
                                                alt={photo.caption || `Foto dari ${photo.uploader_name || 'Tamu'}`}
                                                className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                loading="lazy"
                                            />
                                        </div>
                                        <div className="p-2.5">
                                            <p className="truncate text-xs font-medium text-[#1C1917]">{photo.uploader_name || 'Tamu Undangan'}</p>
                                            {photo.caption && <p className="mt-0.5 truncate text-[11px] text-[#57534E]">{photo.caption}</p>}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </section>
                )}
            </div>

            {lightboxPhoto && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/85 p-4"
                    onClick={() => setLightboxPhoto(null)}
                >
                    <div className="relative max-h-[90vh] max-w-2xl overflow-hidden rounded-sm bg-white" onClick={(e) => e.stopPropagation()}>
                        <button
                            type="button"
                            onClick={() => setLightboxPhoto(null)}
                            aria-label="Tutup pratinjau"
                            className="absolute top-3 right-3 flex size-8 cursor-pointer items-center justify-center rounded-sm bg-white/90 text-[#1C1917] hover:bg-white"
                        >
                            <X className="size-4" strokeWidth={1.5} />
                        </button>
                        <img
                            src={lightboxPhoto.path}
                            alt={lightboxPhoto.caption || 'Foto tamu'}
                            className="max-h-[75vh] w-full object-contain bg-[#F2EDE4]"
                        />
                        <div className="p-4">
                            <p className="text-sm font-semibold text-[#1C1917]">{lightboxPhoto.uploader_name || 'Tamu Undangan'}</p>
                            {lightboxPhoto.caption && <p className="mt-1 text-xs text-[#57534E]">{lightboxPhoto.caption}</p>}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

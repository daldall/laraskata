import { TemplateRenderer } from '@/components/templates/TemplateRenderer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { DRAFT_STORAGE_KEY, EVENT_TYPE_LIST, getEventTypeConfig, getInvitationDisplayTitle } from '@/lib/event-types';
import { getCsrfHeaders } from '@/lib/greeting-presets';
import { PALETTE_PRESETS } from '@/lib/invitation-themes';
import type { BreadcrumbItem, SharedData } from '@/types';
import type { EventTypeKey, InvitationData, InvitationRole, TemplateItem } from '@/types/invitation';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    Camera,
    Check,
    Copy,
    CopyPlus,
    ExternalLink,
    Eye,
    FileDown,
    Globe,
    Monitor,
    Music,
    Pencil,
    Plus,
    QrCode,
    Smartphone,
    Trash2,
    UserPlus,
    Users,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface DashboardInvitation extends InvitationData {
    user_role?: InvitationRole;
    owner_plan?: 'free' | 'pro' | 'vendor';
    has_last_event_passed?: boolean;
    guests_count: number;
    sent_guests_count: number;
    opened_guests_count: number;
    unreplied_guests_count: number;
    checked_in_guests_count: number;
    collaborators_count: number;
    pending_guest_photos_count: number;
    hadir_count: number;
    tidak_hadir_count: number;
    ragu_count: number;
    total_attending_people: number | null;
}

interface DashboardProps {
    invitations: DashboardInvitation[];
    templates: TemplateItem[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Undangan Saya',
        href: '/dashboard',
    },
];

export default function Dashboard({ invitations, templates }: DashboardProps) {
    const { flash } = usePage<SharedData>().props;
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [previewInvitation, setPreviewInvitation] = useState<DashboardInvitation | null>(null);
    const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('mobile');
    const [previewMode, setPreviewMode] = useState<'animated' | 'static'>('animated');
    const [deleteTarget, setDeleteTarget] = useState<DashboardInvitation | null>(null);
    const [copiedId, setCopiedId] = useState<number | null>(null);
    const [importingDraft, setImportingDraft] = useState(false);
    const [draftImportError, setDraftImportError] = useState<string | null>(null);
    const draftImportTriggeredRef = useRef(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        template_id: templates[0]?.id ?? 0,
        event_type: 'wedding' as EventTypeKey,
        groom_nickname: '',
        bride_nickname: '',
    });

    const selectedEventConfig = getEventTypeConfig(data.event_type);

    // Auto-import localStorage draft after login/register from /coba
    useEffect(() => {
        if (draftImportTriggeredRef.current) return;
        const params = new URLSearchParams(window.location.search);
        if (params.get('import_draft') !== '1') return;

        const rawDraft = window.localStorage.getItem(DRAFT_STORAGE_KEY);
        if (!rawDraft) return;

        draftImportTriggeredRef.current = true;
        setImportingDraft(true);

        let parsed: Record<string, unknown>;
        try {
            parsed = JSON.parse(rawDraft);
        } catch {
            setImportingDraft(false);
            setDraftImportError('Draft di browser tidak terbaca. Draft tetap disimpan; silakan kembali ke halaman coba editor.');
            return;
        }

        void fetch(route('invitations.import-draft'), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                ...getCsrfHeaders(),
            },
            body: JSON.stringify(parsed),
        })
            .then(async (res) => {
                if (!res.ok) throw new Error('Import failed');
                const result = await res.json();
                window.localStorage.removeItem(DRAFT_STORAGE_KEY);
                if (result.redirect_url) {
                    window.location.href = result.redirect_url;
                } else {
                    router.reload();
                }
            })
            .catch(() => {
                setImportingDraft(false);
                setDraftImportError('Draft belum berhasil dipindahkan. Isian masih tersimpan di browser ini; muat ulang halaman untuk mencoba lagi.');
            });
    }, []);

    const handleDuplicate = (invitation: DashboardInvitation) => {
        router.post(route('invitations.duplicate', invitation.id), {}, { preserveScroll: true });
    };

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('invitations.store'), {
            onSuccess: () => {
                setCreateModalOpen(false);
                reset('groom_nickname', 'bride_nickname');
            },
        });
    };

    const handleCopyLink = async (invitation: DashboardInvitation) => {
        const publicUrl = `${window.location.origin}/u/${invitation.slug}`;
        try {
            await navigator.clipboard.writeText(publicUrl);
            setCopiedId(invitation.id);
            window.setTimeout(() => setCopiedId(null), 2000);
        } catch {
            // Clipboard fallback ignored
        }
    };

    const handleToggleStatus = (invitation: DashboardInvitation) => {
        router.patch(route('invitations.status', invitation.id), {}, { preserveScroll: true });
    };

    const handleDeleteConfirm = () => {
        if (!deleteTarget) return;
        router.delete(route('invitations.destroy', deleteTarget.id), {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard Undangan" />

            {/* Draft Import Banner */}
            {importingDraft && (
                <div className="mb-6 rounded-sm border border-[#7F2B2B]/30 bg-[#7F2B2B]/5 px-4 py-3 text-sm text-[#7F2B2B]">
                    Memindahkan draft undangan Anda dari browser ke akun...
                </div>
            )}
            {draftImportError && (
                <div role="alert" className="mb-6 rounded-sm border border-[#B91C1C]/30 bg-[#B91C1C]/10 px-4 py-3 text-sm text-[#B91C1C]">
                    {draftImportError}
                </div>
            )}

            {/* Flash Banner */}
            {flash?.success && (
                <div className="mb-6 rounded-sm border border-[#166534]/30 bg-[#166534]/10 px-4 py-3 text-sm text-[#166534]">
                    {flash.success}
                </div>
            )}
            {flash?.error && (
                <div className="mb-6 rounded-sm border border-[#B91C1C]/30 bg-[#B91C1C]/10 px-4 py-3 text-sm text-[#B91C1C]">
                    {flash.error}
                </div>
            )}

            {/* Page Header */}
            <div className="flex flex-col justify-between gap-4 border-b border-[#E5DFD5] pb-6 sm:flex-row sm:items-end">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7F2B2B]">01 / Koleksi Undangan</p>
                    <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl">
                        Undangan Pernikahan Anda
                    </h1>
                    <p className="mt-1.5 text-sm text-[#57534E]">
                        Kelola status tayang, pratinjau tampilan link maupun PDF, dan pantau konfirmasi tamu.
                    </p>
                </div>

                <Button onClick={() => setCreateModalOpen(true)}>
                    <Plus className="size-4" strokeWidth={1.5} />
                    Buat Undangan Baru
                </Button>
            </div>

            {/* Empty State vs Invitation List */}
            {invitations.length === 0 ? (
                <div className="mt-8 rounded-sm border border-[#E5DFD5] bg-white p-8 text-center sm:p-12">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7F2B2B]">Mulai Dari Sini</p>
                    <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917]">Belum ada undangan yang dibuat</h2>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#57534E]">
                        Pilih salah satu templat editorial di bawah ini. Kami sudah menyiapkan contoh kalimat berbahasa Indonesia agar Anda tinggal menyesuaikannya.
                    </p>

                    <div className="mx-auto mt-8 grid max-w-3xl gap-4 text-left sm:grid-cols-2">
                        {templates.map((template) => (
                            <div key={template.id} className="flex flex-col justify-between rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-5">
                                <div>
                                    <Badge variant="burgundy">{template.category}</Badge>
                                    <h3 className="mt-2.5 font-serif text-2xl font-semibold text-[#1C1917]">{template.name}</h3>
                                    <p className="mt-1.5 text-xs leading-relaxed text-[#57534E]">{template.description}</p>
                                </div>
                                <Button
                                    className="mt-5 w-full"
                                    onClick={() => {
                                        setData('template_id', template.id);
                                        setCreateModalOpen(true);
                                    }}
                                >
                                    Pilih {template.name}
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="mt-8 grid gap-6 md:grid-cols-2">
                    {invitations.map((invitation) => {
                        const isPublished = invitation.status === 'published';
                        const totalPeople = invitation.total_attending_people ?? 0;
                        const role = invitation.user_role ?? 'owner';
                        const canEdit = role === 'owner' || role === 'editor';
                        const isOwner = role === 'owner';
                        const canUseProFeatures = invitation.owner_plan === 'pro' || invitation.owner_plan === 'vendor';
                        const isVendor = invitation.owner_plan === 'vendor';

                        return (
                            <article key={invitation.id} className="flex flex-col justify-between rounded-sm border border-[#E5DFD5] bg-white">
                                <div className="p-6">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge variant={isPublished ? 'published' : 'secondary'}>
                                                {isPublished ? 'Sudah Tayang' : 'Belum Tayang'}
                                            </Badge>
                                            <Badge variant="outline">{getEventTypeConfig(invitation.event_type).label}</Badge>
                                            <Badge variant="outline">{invitation.template?.name ?? 'Templat'}</Badge>
                                            {!isOwner && (
                                                <Badge variant="burgundy">{role === 'editor' ? 'Kolaborator · Editor' : 'Kolaborator · Panitia'}</Badge>
                                            )}
                                            {invitation.client_approval_status === 'pending' && (
                                                <Badge variant="burgundy">Menunggu Klien</Badge>
                                            )}
                                            {invitation.client_approval_status === 'approved' && (
                                                <Badge variant="published">Disetujui Klien</Badge>
                                            )}
                                            {invitation.client_approval_status === 'revision' && (
                                                <Badge variant="outline">Perlu Revisi</Badge>
                                            )}
                                        </div>

                                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#57534E]">
                                            <Music className="size-3.5" strokeWidth={1.5} />
                                            {invitation.music_enabled ? 'Musik Aktif' : 'Tanpa Musik'}
                                        </span>
                                    </div>

                                    <h2 className="mt-4 font-serif text-3xl font-semibold tracking-tight text-[#1C1917]">
                                        {getEventTypeConfig(invitation.event_type).isCouple ? (
                                            <>
                                                {invitation.groom_nickname}{' '}
                                                <span className="italic font-normal text-[#7F2B2B]">&amp;</span> {invitation.bride_nickname}
                                            </>
                                        ) : (
                                            getInvitationDisplayTitle(invitation)
                                        )}
                                    </h2>
                                    {invitation.client_name && (
                                        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#7F2B2B]">
                                            Klien: {invitation.client_name}
                                        </p>
                                    )}

                                    <p className="mt-1.5 font-mono text-xs text-[#57534E]">
                                        Alamat Link Undangan: <span className="text-[#1C1917]">laraskata.com/u/{invitation.slug}</span>
                                    </p>

                                    {/* Detailed Fase 2 Guest & Catering Stats */}
                                    <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[#E5DFD5] py-3.5 sm:grid-cols-4">
                                        <div>
                                            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Terkirim</p>
                                            <p className="mt-0.5 text-sm font-semibold text-[#1C1917]">
                                                {invitation.sent_guests_count ?? 0} / {invitation.guests_count}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Dibuka</p>
                                            <p className="mt-0.5 text-sm font-semibold text-[#7F2B2B]">{invitation.opened_guests_count ?? 0} tamu</p>
                                        </div>
                                        <div>
                                            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Belum Balas</p>
                                            <p className="mt-0.5 text-sm font-semibold text-[#1C1917]">{invitation.unreplied_guests_count ?? 0} tamu</p>
                                        </div>
                                        <div>
                                            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Total Hadir</p>
                                            <p className="mt-0.5 text-sm font-semibold text-[#166534]">{totalPeople} orang</p>
                                        </div>
                                    </div>

                                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#57534E]">
                                        <span>
                                            Check-in Hari-H: <strong className="text-[#1C1917]">{invitation.checked_in_guests_count ?? 0}</strong> tamu
                                        </span>
                                        <span>
                                            Ragu: {invitation.ragu_count} · Batal: {invitation.tidak_hadir_count}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAF8F5] px-6 py-3.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        {canEdit && (
                                            <Button asChild size="sm">
                                                <Link href={route('invitations.edit', invitation.id)}>
                                                    <Pencil className="size-3.5" strokeWidth={1.5} />
                                                    Edit
                                                </Link>
                                            </Button>
                                        )}
                                        <Button asChild size="sm" variant={canEdit ? 'outline' : 'default'}>
                                            <Link href={route('invitations.guests.index', invitation.id)}>
                                                <Users className="size-3.5" strokeWidth={1.5} />
                                                Tamu
                                            </Link>
                                        </Button>
                                        {canUseProFeatures && (
                                            <Button asChild size="sm" variant="outline">
                                                <Link href={route('invitations.check-in.index', invitation.id)}>
                                                    <QrCode className="size-3.5" strokeWidth={1.5} />
                                                    Check-in
                                                </Link>
                                            </Button>
                                        )}
                                        {canUseProFeatures && canEdit && (
                                            <Button asChild size="sm" variant="outline">
                                                <Link href={route('invitations.post-event.index', invitation.id)}>
                                                    <Camera className="size-3.5" strokeWidth={1.5} />
                                                    Album
                                                    {(invitation.pending_guest_photos_count ?? 0) > 0 && (
                                                        <span className="ml-1 rounded-sm bg-[#7F2B2B] px-1 font-mono text-[9px] text-[#FAF8F5]">
                                                            {invitation.pending_guest_photos_count}
                                                        </span>
                                                    )}
                                                </Link>
                                            </Button>
                                        )}
                                        {canUseProFeatures && isOwner && (
                                            <Button asChild size="sm" variant="outline">
                                                <Link href={route('invitations.collaborators.index', invitation.id)}>
                                                    <UserPlus className="size-3.5" strokeWidth={1.5} />
                                                    Tim
                                                </Link>
                                            </Button>
                                        )}
                                        <Button size="sm" variant="outline" onClick={() => setPreviewInvitation(invitation)}>
                                            <Eye className="size-3.5" strokeWidth={1.5} />
                                        </Button>
                                        <Button size="sm" variant="outline" onClick={() => handleCopyLink(invitation)}>
                                            {copiedId === invitation.id ? (
                                                <Check className="size-3.5 text-[#166534]" strokeWidth={1.5} />
                                            ) : (
                                                <Copy className="size-3.5" strokeWidth={1.5} />
                                            )}
                                        </Button>
                                        <Button asChild size="sm" variant="outline">
                                            <a href={route('invitations.pdf', invitation.id)}>
                                                <FileDown className="size-3.5" strokeWidth={1.5} />
                                                PDF
                                            </a>
                                        </Button>
                                        <Button asChild size="sm" variant="outline">
                                            <a href={route('public.invitation.show', invitation.slug)} target="_blank" rel="noopener noreferrer">
                                                <ExternalLink className="size-3.5" strokeWidth={1.5} />
                                            </a>
                                        </Button>
                                        {isVendor && isOwner && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                title="Duplikat undangan sebagai draft baru"
                                                onClick={() => handleDuplicate(invitation)}
                                            >
                                                <CopyPlus className="size-3.5" strokeWidth={1.5} />
                                                Duplikat
                                            </Button>
                                        )}
                                        {canEdit && (
                                            <Button size="sm" variant={isPublished ? 'secondary' : 'outline'} onClick={() => handleToggleStatus(invitation)}>
                                                <Globe className="size-3.5" strokeWidth={1.5} />
                                                {isPublished ? 'Draft' : 'Tayangkan'}
                                            </Button>
                                        )}
                                    </div>

                                    {isOwner && (
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            aria-label="Hapus undangan"
                                            onClick={() => setDeleteTarget(invitation)}
                                            className="text-[#57534E] hover:bg-[#B91C1C]/10 hover:text-[#B91C1C]"
                                        >
                                            <Trash2 className="size-4" strokeWidth={1.5} />
                                        </Button>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {/* Create Invitation Modal */}
            <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
                <DialogContent className="max-w-lg rounded-sm border-[#E5DFD5] bg-white">
                    <DialogHeader>
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7F2B2B]">Undangan Baru</p>
                        <DialogTitle className="font-serif text-2xl font-semibold text-[#1C1917]">Pilih Templat &amp; Nama Panggilan</DialogTitle>
                        <DialogDescription className="text-xs text-[#57534E]">
                            Anda bisa mengganti templat, warna, dan seluruh teks kapan saja setelah undangan dibuat.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleCreate} className="space-y-4">
                        <div>
                            <Label className="text-xs font-medium text-[#1C1917]">Jenis Acara</Label>
                            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                                {EVENT_TYPE_LIST.map((ev) => (
                                    <button
                                        key={ev.key}
                                        type="button"
                                        onClick={() => setData('event_type', ev.key)}
                                        className={`cursor-pointer rounded-sm border px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                                            data.event_type === ev.key
                                                ? 'border-[#7F2B2B] bg-[#FAF8F5] text-[#1C1917]'
                                                : 'border-[#E5DFD5] bg-white text-[#57534E] hover:bg-[#FAF8F5]'
                                        }`}
                                    >
                                        {ev.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <Label className="text-xs font-medium text-[#1C1917]">Pilih Templat</Label>
                            <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                                {templates.map((tpl) => {
                                    const palette = PALETTE_PRESETS[tpl.default_palette as keyof typeof PALETTE_PRESETS];
                                    const active = data.template_id === tpl.id;

                                    return (
                                        <button
                                            key={tpl.id}
                                            type="button"
                                            onClick={() => setData('template_id', tpl.id)}
                                            className={`cursor-pointer rounded-sm border p-3 text-left transition-colors ${
                                                active ? 'border-[#7F2B2B] bg-[#FAF8F5]' : 'border-[#E5DFD5] bg-white hover:bg-[#FAF8F5]'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="font-serif text-lg font-semibold text-[#1C1917]">{tpl.name}</span>
                                                {palette && (
                                                    <span
                                                        className="size-3 rounded-full border border-[#1C1917]/20"
                                                        style={{ backgroundColor: palette.accent }}
                                                    />
                                                )}
                                            </div>
                                            <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#57534E]">{tpl.category}</p>
                                        </button>
                                    );
                                })}
                            </div>
                            {errors.template_id && <p className="mt-1 text-xs text-[#B91C1C]">{errors.template_id}</p>}
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <Label htmlFor="groom_nickname" className="text-xs font-medium text-[#1C1917]">
                                    {selectedEventConfig.primaryNicknameLabel}
                                </Label>
                                <Input
                                    id="groom_nickname"
                                    value={data.groom_nickname}
                                    onChange={(e) => setData('groom_nickname', e.target.value)}
                                    placeholder={selectedEventConfig.isCouple ? 'Contoh: Rizky' : 'Contoh: Rayyan'}
                                    className="mt-1"
                                />
                                <p className="mt-1 text-[11px] text-[#57534E]">Opsional, otomatis membentuk alamat link.</p>
                            </div>
                            <div>
                                <Label htmlFor="bride_nickname" className="text-xs font-medium text-[#1C1917]">
                                    {selectedEventConfig.secondaryNicknameLabel}
                                </Label>
                                <Input
                                    id="bride_nickname"
                                    value={data.bride_nickname}
                                    onChange={(e) => setData('bride_nickname', e.target.value)}
                                    placeholder={selectedEventConfig.isCouple ? 'Contoh: Nadia' : 'Contoh: Aqiqah'}
                                    className="mt-1"
                                />
                            </div>
                        </div>

                        <DialogFooter className="pt-2">
                            <Button type="button" variant="outline" onClick={() => setCreateModalOpen(false)}>
                                Batal
                            </Button>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Membuat...' : 'Buat Undangan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Preview Modal */}
            <Dialog open={Boolean(previewInvitation)} onOpenChange={(open) => !open && setPreviewInvitation(null)}>
                <DialogContent className="flex h-[90vh] max-w-5xl flex-col gap-0 overflow-hidden rounded-sm border-[#E5DFD5] bg-[#FAF8F5] p-0">
                    <DialogHeader className="border-b border-[#E5DFD5] bg-white px-5 py-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-3 pr-8">
                            <div>
                                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7F2B2B]">Pratinjau Undangan</p>
                                <DialogTitle className="font-serif text-2xl font-semibold text-[#1C1917]">
                                    {previewInvitation?.groom_nickname} &amp; {previewInvitation?.bride_nickname}
                                </DialogTitle>
                            </div>

                            <div className="flex items-center gap-2">
                                <div className="inline-flex rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-0.5">
                                    <button
                                        type="button"
                                        onClick={() => setPreviewDevice('mobile')}
                                        className={`inline-flex cursor-pointer items-center gap-1 rounded-sm px-2.5 py-1 text-xs ${
                                            previewDevice === 'mobile' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                        }`}
                                    >
                                        <Smartphone className="size-3.5" strokeWidth={1.5} />
                                        HP
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPreviewDevice('desktop')}
                                        className={`inline-flex cursor-pointer items-center gap-1 rounded-sm px-2.5 py-1 text-xs ${
                                            previewDevice === 'desktop' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                        }`}
                                    >
                                        <Monitor className="size-3.5" strokeWidth={1.5} />
                                        Laptop
                                    </button>
                                </div>

                                <div className="inline-flex rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-0.5">
                                    <button
                                        type="button"
                                        onClick={() => setPreviewMode('animated')}
                                        className={`cursor-pointer rounded-sm px-2.5 py-1 text-xs ${
                                            previewMode === 'animated' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                        }`}
                                    >
                                        Mode Link
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPreviewMode('static')}
                                        className={`cursor-pointer rounded-sm px-2.5 py-1 text-xs ${
                                            previewMode === 'static' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#57534E]'
                                        }`}
                                    >
                                        Mode PDF
                                    </button>
                                </div>
                            </div>
                        </div>
                    </DialogHeader>

                    <div className="flex-1 overflow-y-auto bg-[#F2EDE4] p-4 sm:p-8">
                        {previewInvitation && (
                            <div
                                className={`mx-auto overflow-hidden border border-[#1C1917]/15 bg-white transition-all ${
                                    previewDevice === 'mobile' ? 'max-w-[390px]' : 'max-w-3xl'
                                }`}
                            >
                                <TemplateRenderer
                                    invitationData={previewInvitation}
                                    guestName="Tamu Undangan"
                                    mode={previewMode}
                                    isEditorPreview
                                />
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Modal */}
            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent className="max-w-md rounded-sm border-[#E5DFD5] bg-white">
                    <DialogHeader>
                        <DialogTitle className="font-serif text-2xl font-semibold text-[#1C1917]">Hapus Undangan?</DialogTitle>
                        <DialogDescription className="text-sm text-[#57534E]">
                            Undangan <strong>{deleteTarget?.groom_nickname} &amp; {deleteTarget?.bride_nickname}</strong> beserta daftar tamu dan RSVP-nya akan dihapus permanen.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                            Batal
                        </Button>
                        <Button variant="destructive" onClick={handleDeleteConfirm}>
                            Ya, Hapus Undangan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}

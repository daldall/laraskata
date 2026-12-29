import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, SharedData } from '@/types';
import type { CollaboratorItem, InvitationData } from '@/types/invitation';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, ShieldCheck, Trash2, UserPlus } from 'lucide-react';

interface CollaboratorsPageProps {
    invitation: InvitationData;
    owner: { id: number; name: string; email: string };
    collaborators: CollaboratorItem[];
}

export default function CollaboratorsPage({ invitation, owner, collaborators }: CollaboratorsPageProps) {
    const { flash } = usePage<SharedData>().props;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Undangan Saya', href: route('dashboard') },
        { title: `${invitation.groom_nickname} & ${invitation.bride_nickname}`, href: route('invitations.edit', invitation.id) },
        { title: 'Kolaborator', href: route('invitations.collaborators.index', invitation.id) },
    ];

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        role: 'editor' as 'editor' | 'panitia',
    });

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('invitations.collaborators.store', invitation.id), {
            preserveScroll: true,
            onSuccess: () => reset('email'),
        });
    };

    const handleRoleChange = (collaborator: CollaboratorItem, nextRole: 'editor' | 'panitia') => {
        router.patch(
            route('invitations.collaborators.update', { invitation: invitation.id, collaborator: collaborator.id }),
            { role: nextRole },
            { preserveScroll: true },
        );
    };

    const handleRemove = (collaborator: CollaboratorItem) => {
        router.delete(route('invitations.collaborators.destroy', { invitation: invitation.id, collaborator: collaborator.id }), {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Kolaborator — ${invitation.groom_nickname} & ${invitation.bride_nickname}`} />

            {flash?.success && (
                <div className="mb-6 rounded-sm border border-[#166534]/30 bg-[#166534]/10 px-4 py-3 text-sm text-[#166534]">{flash.success}</div>
            )}
            {flash?.error && (
                <div className="mb-6 rounded-sm border border-[#B91C1C]/30 bg-[#B91C1C]/10 px-4 py-3 text-sm text-[#B91C1C]">{flash.error}</div>
            )}

            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5DFD5] pb-6">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7F2B2B]">Kolaborasi / Akses Tim</p>
                    <h1 className="mt-1.5 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl">
                        {invitation.groom_nickname} &amp; {invitation.bride_nickname}
                    </h1>
                    <p className="mt-1 text-sm text-[#57534E]">
                        Undang pasangan atau panitia menggunakan email yang sudah terdaftar di LarasKata untuk mengelola undangan bersama.
                    </p>
                </div>

                <Button asChild variant="outline">
                    <Link href={route('dashboard')}>
                        <ArrowLeft className="size-4" strokeWidth={1.5} />
                        Kembali ke Dashboard
                    </Link>
                </Button>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-12">
                <form onSubmit={handleAdd} className="space-y-4 rounded-sm border border-[#E5DFD5] bg-white p-6 lg:col-span-5">
                    <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">01 / Undang Kolaborator</p>
                        <p className="mt-1 text-xs text-[#57534E]">Hanya pemilik utama yang dapat menambahkan kolaborator atau menghapus undangan.</p>
                    </div>

                    <div>
                        <Label htmlFor="collab-email" className="text-xs">
                            Alamat Email Terdaftar
                        </Label>
                        <Input
                            id="collab-email"
                            type="email"
                            required
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="pasangan@email.com"
                            className="mt-1"
                        />
                        {errors.email && <p className="mt-1 text-xs text-[#B91C1C]">{errors.email}</p>}
                    </div>

                    <div>
                        <Label htmlFor="collab-role" className="text-xs">
                            Peran Akses
                        </Label>
                        <select
                            id="collab-role"
                            value={data.role}
                            onChange={(e) => setData('role', e.target.value as 'editor' | 'panitia')}
                            className="mt-1 h-9 w-full rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] px-3 text-sm text-[#1C1917] focus:border-[#7F2B2B] focus:outline-none"
                        >
                            <option value="editor">Editor (Edit undangan, tamu, check-in, album)</option>
                            <option value="panitia">Panitia (Kelola tamu &amp; check-in hari-H saja)</option>
                        </select>
                        {errors.role && <p className="mt-1 text-xs text-[#B91C1C]">{errors.role}</p>}
                    </div>

                    <div className="space-y-1.5 rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] p-3 text-xs text-[#57534E]">
                        <p>
                            <strong className="text-[#1C1917]">Editor:</strong> Cocok untuk pasangan — dapat mengubah tampilan, acara, media, tamu, check-in, dan moderasi foto.
                        </p>
                        <p>
                            <strong className="text-[#1C1917]">Panitia:</strong> Cocok untuk tim penerima tamu — hanya dapat mengelola daftar tamu dan melakukan QR check-in.
                        </p>
                    </div>

                    <Button type="submit" className="w-full" disabled={processing}>
                        <UserPlus className="size-4" strokeWidth={1.5} />
                        {processing ? 'Menambahkan...' : 'Tambahkan Kolaborator'}
                    </Button>
                </form>

                <section className="rounded-sm border border-[#E5DFD5] bg-white lg:col-span-7">
                    <div className="border-b border-[#E5DFD5] px-6 py-4">
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">02 / Daftar Pengelola Aktif</p>
                    </div>

                    <div className="divide-y divide-[#E5DFD5]">
                        {/* Owner Row */}
                        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF8F5]/60 px-6 py-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-semibold text-[#1C1917]">{owner.name}</span>
                                    <Badge variant="burgundy">Pemilik Utama</Badge>
                                </div>
                                <p className="mt-0.5 text-xs text-[#57534E]">{owner.email}</p>
                            </div>
                            <ShieldCheck className="size-4 text-[#7F2B2B]" strokeWidth={1.5} />
                        </div>

                        {collaborators.length === 0 ? (
                            <div className="p-8 text-center text-sm text-[#57534E]">
                                Belum ada kolaborator. Tambahkan email pasangan atau panitia di formulir di samping.
                            </div>
                        ) : (
                            collaborators.map((collab) => (
                                <div key={collab.id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
                                    <div>
                                        <span className="text-sm font-semibold text-[#1C1917]">{collab.name}</span>
                                        <p className="mt-0.5 text-xs text-[#57534E]">{collab.email}</p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <select
                                            aria-label={`Ubah peran ${collab.name}`}
                                            value={collab.role}
                                            onChange={(e) => handleRoleChange(collab, e.target.value as 'editor' | 'panitia')}
                                            className="h-8 rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] px-2.5 text-xs text-[#1C1917] focus:border-[#7F2B2B] focus:outline-none"
                                        >
                                            <option value="editor">Editor</option>
                                            <option value="panitia">Panitia</option>
                                        </select>
                                        <Button
                                            type="button"
                                            size="icon"
                                            variant="ghost"
                                            aria-label={`Hapus ${collab.name}`}
                                            onClick={() => handleRemove(collab)}
                                            className="text-[#57534E] hover:bg-[#B91C1C]/10 hover:text-[#B91C1C]"
                                        >
                                            <Trash2 className="size-4" strokeWidth={1.5} />
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AdminLayout from '@/layouts/admin-layout';
import { Link, router, useForm } from '@inertiajs/react';
import { Settings } from 'lucide-react';
import { useState } from 'react';

interface UserItem {
    id: number;
    name: string;
    email: string;
    role: string;
    plan_id: number | null;
    plan_name: string;
    plan_expires_at: string | null;
    invitations_count: number;
}
interface PlanItem {
    id: number;
    name: string;
    slug: string;
    duration_days: number | null;
}
interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export default function AdminUsers({
    users,
    plans,
    filters,
}: {
    users: { data: UserItem[]; links: PaginationLink[] };
    plans: PlanItem[];
    filters: { search?: string; plan_id?: string };
}) {
    const [target, setTarget] = useState<UserItem | null>(null);
    const [searchText, setSearchText] = useState(filters.search ?? '');
    const { data, setData, patch, processing } = useForm({ plan_id: 0, plan_expires_at: '' });

    const applyFilter = (key: 'search' | 'plan_id', value: string) => {
        const p = new URLSearchParams(window.location.search);
        if (value) p.set(key, value);
        else p.delete(key);
        p.delete('page');
        router.get(`${window.location.pathname}?${p.toString()}`, {}, { preserveState: true, replace: true });
    };

    const openAssign = (user: UserItem) => {
        setTarget(user);
        const plan = plans.find((p) => p.id === user.plan_id) ?? plans.find((p) => p.slug === 'gratis');
        setData({
            plan_id: plan?.id ?? 0,
            plan_expires_at: user.plan_expires_at ? new Date(user.plan_expires_at).toISOString().slice(0, 16) : '',
        });
    };

    const submitAssign = (event: React.FormEvent) => {
        event.preventDefault();
        if (!target) return;
        patch(route('admin.users.assign-plan', target.id), {
            preserveScroll: true,
            onSuccess: () => setTarget(null),
        });
    };

    return (
        <AdminLayout
            title="Manajemen Paket Pengguna"
            breadcrumbs={[
                { title: 'Admin', href: '/admin' },
                { title: 'Pengguna', href: '/admin/users' },
            ]}
        >
            <div className="mb-5 flex flex-wrap items-center gap-2">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilter('search', searchText);
                    }}
                    className="flex w-full gap-2 sm:w-auto"
                >
                    <Input
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        placeholder="Cari nama atau email..."
                        className="w-full sm:w-72"
                    />
                    <Button type="submit" variant="outline">
                        Cari
                    </Button>
                </form>
                <select
                    value={filters.plan_id ?? ''}
                    onChange={(e) => applyFilter('plan_id', e.target.value)}
                    className="h-10 rounded-sm border border-[#E5DFD5] bg-white px-3 text-xs"
                >
                    <option value="">Semua Paket</option>
                    {plans.map((plan) => (
                        <option key={plan.id} value={plan.id}>
                            {plan.name}
                        </option>
                    ))}
                </select>
                {(filters.search || filters.plan_id) && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            setSearchText('');
                            router.get(route('admin.users.index'));
                        }}
                    >
                        Reset
                    </Button>
                )}
            </div>

            <div className="overflow-x-auto rounded-sm border border-[#E5DFD5] bg-white">
                <table className="w-full min-w-[800px] text-left">
                    <thead className="bg-[#F2EDE4] font-mono text-[10px] uppercase tracking-[0.1em] text-[#57534E]">
                        <tr>
                            {['Pengguna', 'Paket Aktif', 'Masa Berlaku', 'Undangan', 'Aksi'].map((h) => (
                                <th key={h} className="border-b border-[#E5DFD5] px-4 py-3 font-medium">
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5DFD5]">
                        {users.data.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-4 py-10 text-center text-xs text-[#57534E]">
                                    Tidak ada pengguna yang cocok dengan filter pencarian.
                                </td>
                            </tr>
                        ) : (
                            users.data.map((user) => (
                                <tr key={user.id}>
                                    <td className="px-4 py-4">
                                        <p className="text-sm font-medium">{user.name}</p>
                                        <p className="text-xs text-[#57534E]">{user.email}</p>
                                    </td>
                                    <td className="px-4 py-4">
                                        <Badge variant={user.plan_name === 'Gratis' ? 'secondary' : 'burgundy'}>{user.plan_name}</Badge>
                                    </td>
                                    <td className="px-4 py-4 text-xs">
                                        {user.plan_expires_at ? new Date(user.plan_expires_at).toLocaleDateString('id-ID') : 'Selamanya'}
                                    </td>
                                    <td className="px-4 py-4 text-sm">{user.invitations_count}</td>
                                    <td className="px-4 py-4">
                                        <Button size="sm" variant="outline" onClick={() => openAssign(user)}>
                                            <Settings className="size-3.5" strokeWidth={1.5} />
                                            Atur Paket
                                        </Button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {users.links && users.links.length > 3 && (
                <div className="mt-4 flex flex-wrap items-center justify-end gap-1.5">
                    {users.links.map((link, idx) =>
                        link.url ? (
                            <Link
                                key={idx}
                                href={link.url}
                                preserveScroll
                                className={`rounded-sm border px-3 py-1.5 font-mono text-[11px] ${
                                    link.active ? 'border-[#1C1917] bg-[#1C1917] text-[#FAF8F5]' : 'border-[#E5DFD5] bg-white text-[#57534E]'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ) : (
                            <span
                                key={idx}
                                className="rounded-sm border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-1.5 font-mono text-[11px] text-[#57534E]/50"
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ),
                    )}
                </div>
            )}

            <Dialog open={Boolean(target)} onOpenChange={(open) => !open && setTarget(null)}>
                <DialogContent className="rounded-sm border-[#E5DFD5]">
                    <DialogHeader>
                        <DialogTitle>Atur Paket — {target?.name}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitAssign} className="space-y-4">
                        <div>
                            <Label>Pilih Paket</Label>
                            <select
                                value={data.plan_id}
                                onChange={(e) => {
                                    const id = Number(e.target.value);
                                    const plan = plans.find((p) => p.id === id);
                                    setData({
                                        plan_id: id,
                                        plan_expires_at: plan?.duration_days
                                            ? new Date(Date.now() + plan.duration_days * 86400000).toISOString().slice(0, 16)
                                            : '',
                                    });
                                }}
                                className="mt-1 h-10 w-full rounded-sm border border-[#E5DFD5] bg-white px-3 text-xs"
                            >
                                {plans.map((plan) => (
                                    <option key={plan.id} value={plan.id}>
                                        {plan.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <Label>Masa Berlaku</Label>
                            <Input
                                type="datetime-local"
                                value={data.plan_expires_at}
                                onChange={(e) => setData('plan_expires_at', e.target.value)}
                                className="mt-1"
                            />
                            <p className="mt-1 text-[11px] text-[#57534E]">Kosongkan untuk aktif selamanya.</p>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setTarget(null)}>
                                Batal
                            </Button>
                            <Button type="submit" disabled={processing}>
                                Simpan Paket
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}

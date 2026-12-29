import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AdminLayout from '@/layouts/admin-layout';
import { Link, router } from '@inertiajs/react';
import { Copy, Pencil, Power, Plus, Trash2 } from 'lucide-react';

interface PlanItem {
    id: number;
    slug: string;
    name: string;
    tagline: string | null;
    price: number;
    duration_days: number | null;
    limits: Record<string, boolean | number>;
    is_featured: boolean;
    is_active: boolean;
    sort_order: number;
    users_count: number;
}

export default function AdminPlans({ plans }: { plans: PlanItem[] }) {
    return (
        <AdminLayout title="Manajemen Paket" breadcrumbs={[{ title: 'Admin', href: '/admin' }, { title: 'Paket', href: '/admin/plans' }]}>
            <div className="mb-5 flex justify-end">
                <Button asChild><Link href={route('admin.plans.create')}><Plus className="size-4" strokeWidth={1.5} />Tambah Paket</Link></Button>
            </div>

            <div className="overflow-x-auto rounded-sm border border-[#E5DFD5] bg-white">
                <table className="w-full min-w-[900px] text-left">
                    <thead className="bg-[#F2EDE4] font-mono text-[10px] uppercase tracking-[0.1em] text-[#57534E]">
                        <tr>{['Paket', 'Harga', 'Masa Aktif', 'Batas Utama', 'Pengguna', 'Status', 'Aksi'].map((h) => <th key={h} className="border-b border-[#E5DFD5] px-4 py-3 font-medium">{h}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5DFD5]">
                        {plans.map((plan) => (
                            <tr key={plan.id}>
                                <td className="px-4 py-4"><p className="text-sm font-semibold">{plan.name}</p><p className="font-mono text-[10px] text-[#57534E]">{plan.slug}</p></td>
                                <td className="px-4 py-4 font-mono text-xs">{plan.price === 0 ? 'Gratis' : `Rp ${plan.price.toLocaleString('id-ID')}`}</td>
                                <td className="px-4 py-4 text-xs">{plan.duration_days ? `${plan.duration_days} hari` : 'Selamanya'}</td>
                                <td className="px-4 py-4 text-xs text-[#57534E]">{plan.limits.max_invitations as number} undangan · {plan.limits.max_gallery_photos as number} foto · {plan.limits.max_events as number} acara</td>
                                <td className="px-4 py-4 text-sm">{plan.users_count}</td>
                                <td className="px-4 py-4"><Badge variant={plan.is_active ? 'published' : 'secondary'}>{plan.is_active ? 'Aktif' : 'Nonaktif'}</Badge></td>
                                <td className="px-4 py-4">
                                    <div className="flex gap-1">
                                        <Button asChild size="icon" variant="ghost" aria-label="Edit"><Link href={route('admin.plans.edit', plan.id)}><Pencil className="size-4" strokeWidth={1.5} /></Link></Button>
                                        <Button size="icon" variant="ghost" aria-label="Duplikat" onClick={() => router.post(route('admin.plans.duplicate', plan.id))}><Copy className="size-4" strokeWidth={1.5} /></Button>
                                        <Button size="icon" variant="ghost" aria-label="Toggle Aktif" disabled={plan.slug === 'gratis'} onClick={() => router.patch(route('admin.plans.toggle', plan.id))}><Power className="size-4" strokeWidth={1.5} /></Button>
                                        <Button size="icon" variant="ghost" aria-label="Hapus" disabled={plan.slug === 'gratis' || plan.users_count > 0} onClick={() => confirm('Hapus paket ini secara permanen?') && router.delete(route('admin.plans.destroy', plan.id))}><Trash2 className="size-4" strokeWidth={1.5} /></Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}

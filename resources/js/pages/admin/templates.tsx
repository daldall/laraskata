import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { Link, router } from '@inertiajs/react';
import { Eye, Pencil, Plus, Power, Trash2 } from 'lucide-react';

interface TemplateItem {
    id: number;
    slug: string;
    name: string;
    category: string;
    component_key: string;
    thumbnail_url: string | null;
    tier: 'free' | 'pro';
    badge_label: string | null;
    is_active: boolean;
    invitations_count: number;
}

export default function AdminTemplates({
    templates,
    categories,
    filters,
}: {
    templates: TemplateItem[];
    categories: string[];
    filters: { search?: string; tier?: string; category?: string };
}) {
    const applyFilter = (key: 'search' | 'tier' | 'category', value: string) => {
        const params = new URLSearchParams(window.location.search);
        if (value) params.set(key, value);
        else params.delete(key);
        router.get(`${window.location.pathname}?${params.toString()}`, {}, { preserveState: true, replace: true });
    };

    const clearFilters = () => {
        router.get(route('admin.templates.index'));
    };

    const hasFilters = Boolean(filters.search || filters.tier || filters.category);

    return (
        <AdminLayout
            title="Manajemen Templat"
            breadcrumbs={[
                { title: 'Admin', href: '/admin' },
                { title: 'Templat', href: '/admin/templates' },
            ]}
        >
            <div className="mb-5 flex flex-wrap items-center gap-2">
                <Input
                    defaultValue={filters.search ?? ''}
                    placeholder="Cari nama atau slug..."
                    className="w-full sm:w-64"
                    onChange={(e) => applyFilter('search', e.target.value)}
                />
                <select
                    value={filters.tier ?? ''}
                    onChange={(e) => applyFilter('tier', e.target.value)}
                    className="h-10 rounded-sm border border-[#E5DFD5] bg-white px-3 text-xs"
                >
                    <option value="">Semua Tier</option>
                    <option value="free">Gratis</option>
                    <option value="pro">Pro</option>
                </select>
                <select
                    value={filters.category ?? ''}
                    onChange={(e) => applyFilter('category', e.target.value)}
                    className="h-10 rounded-sm border border-[#E5DFD5] bg-white px-3 text-xs"
                >
                    <option value="">Semua Kategori</option>
                    {categories.map((c) => (
                        <option key={c} value={c}>
                            {c}
                        </option>
                    ))}
                </select>
                {hasFilters && (
                    <Button variant="ghost" size="sm" onClick={clearFilters}>
                        Reset
                    </Button>
                )}
                <div className="flex-1" />
                <Button asChild>
                    <Link href={route('admin.templates.create')}>
                        <Plus className="size-4" strokeWidth={1.5} />
                        Tambah Templat
                    </Link>
                </Button>
            </div>

            {templates.length === 0 ? (
                <div className="rounded-sm border border-[#E5DFD5] bg-white p-12 text-center">
                    <p className="font-serif text-2xl font-semibold text-[#1C1917]">Templat tidak ditemukan</p>
                    <p className="mt-1.5 text-xs text-[#57534E]">Coba ubah kata kunci pencarian atau reset filter kategori dan tier.</p>
                    {hasFilters && (
                        <Button variant="outline" size="sm" onClick={clearFilters} className="mt-4">
                            Reset Filter
                        </Button>
                    )}
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {templates.map((template) => (
                        <article key={template.id} className="overflow-hidden rounded-sm border border-[#E5DFD5] bg-white">
                            <div className="flex aspect-[16/10] items-center justify-center bg-[#F2EDE4]">
                                {template.thumbnail_url ? (
                                    <img src={template.thumbnail_url} alt={template.name} className="h-full w-full object-cover" />
                                ) : (
                                    <span className="font-serif text-2xl italic text-[#57534E]">{template.name}</span>
                                )}
                            </div>
                            <div className="p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-1.5">
                                        <Badge variant={template.tier === 'pro' ? 'burgundy' : 'secondary'}>
                                            {template.tier === 'pro' ? 'PRO' : 'GRATIS'}
                                        </Badge>
                                        {template.badge_label && <Badge variant="outline">{template.badge_label}</Badge>}
                                    </div>
                                    <Badge variant={template.is_active ? 'published' : 'outline'}>
                                        {template.is_active ? 'Aktif' : 'Nonaktif'}
                                    </Badge>
                                </div>
                                <h2 className="mt-3 font-serif text-2xl font-semibold">{template.name}</h2>
                                <p className="mt-1 font-mono text-[10px] uppercase text-[#57534E]">
                                    {template.component_key} · {template.category}
                                </p>
                                <p className="mt-2 text-xs text-[#57534E]">
                                    {template.invitations_count > 0
                                        ? `Sedang dipakai ${template.invitations_count} undangan — nonaktifkan saja agar undangan lama tetap tampil.`
                                        : 'Belum dipakai undangan (aman dihapus).'}
                                </p>
                                <div className="mt-4 flex gap-1 border-t border-[#E5DFD5] pt-3">
                                    <Button asChild size="icon" variant="ghost" aria-label="Edit templat">
                                        <Link href={route('admin.templates.edit', template.id)}>
                                            <Pencil className="size-4" strokeWidth={1.5} />
                                        </Link>
                                    </Button>
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        aria-label="Aktifkan atau nonaktifkan"
                                        onClick={() => router.patch(route('admin.templates.toggle', template.id), {}, { preserveScroll: true })}
                                    >
                                        <Power className="size-4" strokeWidth={1.5} />
                                    </Button>
                                    <Button asChild size="icon" variant="ghost" aria-label="Pratinjau Langsung">
                                        <Link href={route('admin.templates.edit', template.id)}>
                                            <Eye className="size-4" strokeWidth={1.5} />
                                        </Link>
                                    </Button>
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        aria-label="Hapus"
                                        title={
                                            template.invitations_count > 0
                                                ? `Sedang dipakai ${template.invitations_count} undangan`
                                                : 'Hapus templat'
                                        }
                                        disabled={template.invitations_count > 0}
                                        onClick={() => confirm('Hapus templat ini?') && router.delete(route('admin.templates.destroy', template.id))}
                                    >
                                        <Trash2 className="size-4" strokeWidth={1.5} />
                                    </Button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </AdminLayout>
    );
}

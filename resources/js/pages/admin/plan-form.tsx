import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import AdminLayout from '@/layouts/admin-layout';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Check } from 'lucide-react';

interface PlanLimits {
    max_invitations: number;
    max_gallery_photos: number;
    max_events: number;
    allow_music: boolean;
    allow_pdf_export: boolean;
    allow_custom_color: boolean;
    allow_qris_gift: boolean;
    allow_pro_templates: boolean;
    show_watermark: boolean;
    [key: string]: number | boolean;
}

interface PlanItem {
    id: number;
    slug: string;
    name: string;
    tagline: string | null;
    price: number;
    duration_days: number | null;
    limits: PlanLimits;
    is_featured: boolean;
    is_active: boolean;
    sort_order: number;
}

export default function PlanForm({ plan, isEdit }: { plan: PlanItem | null; isEdit: boolean }) {
    const { data, setData, post, put, processing, errors } = useForm({
        name: plan?.name ?? '', slug: plan?.slug ?? '', tagline: plan?.tagline ?? '', price: plan?.price ?? 0,
        duration_days: plan?.duration_days ?? null, is_featured: plan?.is_featured ?? false, is_active: plan?.is_active ?? true,
        sort_order: plan?.sort_order ?? 0,
        limits: plan?.limits ?? { max_invitations: 1, max_gallery_photos: 2, max_events: 2, allow_music: false, allow_pdf_export: false, allow_custom_color: false, allow_qris_gift: true, allow_pro_templates: false, show_watermark: true },
    });

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (isEdit && plan) put(route('admin.plans.update', plan.id));
        else post(route('admin.plans.store'));
    };

    const setLimit = <K extends keyof PlanLimits>(key: K, value: PlanLimits[K]) => setData('limits', { ...data.limits, [key]: value });

    const limitRows: Array<{ key: keyof PlanLimits; label: string }> = [
        { key: 'allow_music', label: 'Musik latar MP3' },
        { key: 'allow_pdf_export', label: 'Ekspor PDF undangan' },
        { key: 'allow_custom_color', label: 'Warna background & aksen kustom' },
        { key: 'allow_qris_gift', label: 'Amplop digital & QRIS' },
        { key: 'allow_pro_templates', label: 'Akses semua templat Pro' },
        { key: 'show_watermark', label: 'Tampilkan watermark LarasKata' },
    ];

    return (
        <AdminLayout title={isEdit ? 'Edit Paket' : 'Tambah Paket'} breadcrumbs={[{ title: 'Admin', href: '/admin' }, { title: 'Paket', href: '/admin/plans' }]}>
            <form onSubmit={submit} className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-7">
                    <section className="rounded-sm border border-[#E5DFD5] bg-white p-5">
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">01 / Informasi Dasar</p>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div><Label>Nama Paket</Label><Input value={data.name} onChange={(e) => setData('name', e.target.value)} className="mt-1" />{errors.name && <p className="mt-1 text-xs text-[#B91C1C]">{errors.name}</p>}</div>
                            <div><Label>Slug Paket</Label><Input value={data.slug} onChange={(e) => setData('slug', e.target.value)} className="mt-1 font-mono text-xs" />{errors.slug && <p className="mt-1 text-xs text-[#B91C1C]">{errors.slug}</p>}</div>
                            <div className="sm:col-span-2"><Label>Tagline</Label><Textarea value={data.tagline} onChange={(e) => setData('tagline', e.target.value)} rows={2} className="mt-1" /></div>
                            <div><Label>Harga (Rp)</Label><Input type="number" value={data.price} onChange={(e) => setData('price', Number(e.target.value))} className="mt-1" /></div>
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <Label>Masa Aktif</Label>
                                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-[#57534E]">
                                        <input
                                            type="checkbox"
                                            checked={data.duration_days === null}
                                            onChange={(e) => setData('duration_days', e.target.checked ? null : 30)}
                                            className="size-3.5 accent-[#7F2B2B]"
                                        />
                                        Aktif Selamanya
                                    </label>
                                </div>
                                <Input
                                    type="number"
                                    min={1}
                                    disabled={data.duration_days === null}
                                    value={data.duration_days ?? ''}
                                    onChange={(e) => setData('duration_days', e.target.value === '' ? null : Number(e.target.value))}
                                    placeholder="Selamanya"
                                    className="mt-1"
                                />
                            </div>
                            <div><Label>Urutan Tampil</Label><Input type="number" value={data.sort_order} onChange={(e) => setData('sort_order', Number(e.target.value))} className="mt-1" /></div>
                            <div className="flex items-center justify-between rounded-sm border border-[#E5DFD5] p-3">
                                <div><p className="text-xs font-medium">Paket Rekomendasi</p><p className="text-[11px] text-[#57534E]">Sorot sebagai pilihan populer.</p></div>
                                <Switch checked={data.is_featured} onCheckedChange={(v) => setData('is_featured', v)} />
                            </div>
                            <div className="flex items-center justify-between rounded-sm border border-[#E5DFD5] p-3">
                                <div><p className="text-xs font-medium">Paket Aktif</p><p className="text-[11px] text-[#57534E]">Tersedia untuk pengguna baru.</p></div>
                                <Switch checked={data.is_active} onCheckedChange={(v) => setData('is_active', v)} />
                            </div>
                        </div>
                        {errors.is_active && <p className="mt-3 text-xs text-[#B91C1C]">{errors.is_active}</p>}
                    </section>

                    <section className="rounded-sm border border-[#E5DFD5] bg-white p-5">
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">02 / Batas &amp; Fitur</p>
                        <div className="mt-4 grid gap-4 sm:grid-cols-3">
                            <div><Label>Jumlah Undangan</Label><Input type="number" min={1} value={data.limits.max_invitations} onChange={(e) => setLimit('max_invitations', Number(e.target.value))} className="mt-1" /></div>
                            <div><Label>Maks. Foto Galeri</Label><Input type="number" min={0} value={data.limits.max_gallery_photos} onChange={(e) => setLimit('max_gallery_photos', Number(e.target.value))} className="mt-1" /></div>
                            <div><Label>Maks. Acara (1–3)</Label><Input type="number" min={1} max={3} value={data.limits.max_events} onChange={(e) => setLimit('max_events', Number(e.target.value))} className="mt-1" /></div>
                        </div>
                        <div className="mt-4 divide-y divide-[#E5DFD5] border-y border-[#E5DFD5]">
                            {limitRows.map((row) => (
                                <div key={row.key} className="flex items-center justify-between py-3">
                                    <span className="text-xs font-medium">{row.label}</span>
                                    <Switch checked={Boolean(data.limits[row.key])} onCheckedChange={(value) => setLimit(row.key, value)} />
                                </div>
                            ))}
                        </div>
                    </section>

                    <div className="flex items-center gap-2"><Button type="submit" disabled={processing}><Check className="size-4" strokeWidth={1.5} />Simpan Paket</Button><Button asChild variant="outline"><Link href={route('admin.plans.index')}><ArrowLeft className="size-4" strokeWidth={1.5} />Kembali</Link></Button></div>
                </div>

                <aside className="lg:col-span-5">
                    <div className="sticky top-24 rounded-sm border border-[#7F2B2B] bg-white p-6">
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7F2B2B]">Pratinjau Paket</p>
                        {data.is_featured && <span className="mt-3 inline-block rounded-sm bg-[#7F2B2B] px-2 py-1 font-mono text-[9px] uppercase text-white">Rekomendasi</span>}
                        <h2 className="mt-4 font-serif text-4xl font-semibold">{data.name || 'Nama Paket'}</h2>
                        <p className="mt-2 text-sm text-[#57534E]">{data.tagline || 'Tagline singkat paket.'}</p>
                        <p className="mt-6 font-serif text-3xl font-semibold">{Number(data.price) === 0 ? 'Gratis' : `Rp ${Number(data.price).toLocaleString('id-ID')}`}</p>
                        <p className="mt-1 font-mono text-[10px] uppercase text-[#57534E]">{data.duration_days ? `${data.duration_days} hari` : 'Aktif selamanya'}</p>
                        <ul className="mt-6 space-y-2 border-t border-[#E5DFD5] pt-5 text-xs">
                            <li>{data.limits.max_invitations} undangan aktif</li>
                            <li>Maksimal {data.limits.max_gallery_photos} foto galeri</li>
                            <li>Maksimal {data.limits.max_events} acara</li>
                            {Boolean(data.limits.allow_music) && <li>Musik latar tersedia</li>}
                            {Boolean(data.limits.allow_pdf_export) && <li>Ekspor PDF tersedia</li>}
                            {Boolean(data.limits.allow_pro_templates) && <li>Akses templat Pro</li>}
                            {Boolean(data.limits.show_watermark) && <li>Watermark LarasKata aktif</li>}
                        </ul>
                    </div>
                </aside>
            </form>
        </AdminLayout>
    );
}

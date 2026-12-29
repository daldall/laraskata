import { TemplateRenderer } from '@/components/templates/TemplateRenderer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { getSampleInvitation } from '@/lib/invitation-themes';
import AdminLayout from '@/layouts/admin-layout';
import type { TemplateItem, ThemeFontKey, ThemePaletteKey } from '@/types/invitation';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Check } from 'lucide-react';

export default function TemplateForm({ template, isEdit, components, categories }: { template: TemplateItem | null; isEdit: boolean; components: Record<string, string>; categories: string[] }) {
    const { data, setData, post, processing, errors } = useForm({
        name: template?.name ?? '', slug: template?.slug ?? '', component_key: template?.component_key ?? 'editorial-serif', category: template?.category ?? 'Klasik & Editorial',
        description: template?.description ?? '', tier: template?.tier ?? 'free', badge_label: template?.badge_label ?? '', default_palette: template?.default_palette ?? 'template_default',
        default_font: template?.default_font ?? 'template_default', sort_order: template?.sort_order ?? 0, is_active: template?.is_active ?? true, thumbnail: null as File | null,
    });

    const previewTemplate: TemplateItem = {
        id: template?.id ?? 0,
        slug: data.slug || 'pratinjau-templat',
        name: data.name || 'Templat Baru',
        category: data.category,
        description: data.description,
        component_key: data.component_key,
        thumbnail_url: template?.thumbnail_url ?? null,
        default_palette: data.default_palette as TemplateItem['default_palette'],
        default_font: data.default_font as TemplateItem['default_font'],
        is_active: Boolean(data.is_active),
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (isEdit && template) {
            post(route('admin.templates.update', template.id), { forceFormData: true });
        } else {
            post(route('admin.templates.store'), { forceFormData: true });
        }
    };

    return (
        <AdminLayout title={isEdit ? 'Edit Templat' : 'Tambah Templat'} breadcrumbs={[{ title: 'Admin', href: '/admin' }, { title: 'Templat', href: '/admin/templates' }]}>
            <form onSubmit={submit} className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-5 lg:col-span-7">
                    <section className="rounded-sm border border-[#E5DFD5] bg-white p-5">
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">01 / Identitas Templat</p>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div><Label>Nama Templat</Label><Input value={data.name} onChange={(e) => setData('name', e.target.value)} className="mt-1" />{errors.name && <p className="mt-1 text-xs text-[#B91C1C]">{errors.name}</p>}</div>
                            <div><Label>Slug</Label><Input value={data.slug} onChange={(e) => setData('slug', e.target.value)} className="mt-1 font-mono text-xs" />{errors.slug && <p className="mt-1 text-xs text-[#B91C1C]">{errors.slug}</p>}</div>
                            <div><Label>Komponen Layout</Label><select value={data.component_key} onChange={(e) => setData('component_key', e.target.value)} className="mt-1 h-10 w-full rounded-sm border border-[#E5DFD5] bg-white px-3 text-xs">{Object.entries(components).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></div>
                            <div><Label>Kategori</Label><Input list="template-categories" value={data.category} onChange={(e) => setData('category', e.target.value)} className="mt-1" /><datalist id="template-categories">{categories.map((category) => <option key={category} value={category} />)}</datalist></div>
                            <div className="sm:col-span-2"><Label>Deskripsi</Label><Textarea value={data.description} onChange={(e) => setData('description', e.target.value)} rows={3} className="mt-1" /></div>
                            <div><Label>Tier</Label><select value={data.tier} onChange={(e) => setData('tier', e.target.value as 'free' | 'pro')} className="mt-1 h-10 w-full rounded-sm border border-[#E5DFD5] bg-white px-3 text-xs"><option value="free">Gratis</option><option value="pro">Pro</option></select></div>
                            <div><Label>Label Badge</Label><Input value={data.badge_label} onChange={(e) => setData('badge_label', e.target.value)} placeholder="Populer / Baru" className="mt-1" /></div>
                        </div>
                    </section>

                    <section className="rounded-sm border border-[#E5DFD5] bg-white p-5">
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">02 / Tampilan Bawaan</p>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div><Label>Palet Warna Bawaan</Label><select value={data.default_palette} onChange={(e) => setData('default_palette', e.target.value as ThemePaletteKey)} className="mt-1 h-10 w-full rounded-sm border border-[#E5DFD5] bg-white px-3 text-xs"><option value="template_default">Bawaan Templat</option><option value="ivory-classic">Gading Klasik</option><option value="sage-garden">Taman Sage</option><option value="dusty-mauve">Mawar Senja</option><option value="midnight-navy">Biru Malam</option><option value="warm-terracotta">Terakota Hangat</option></select></div>
                            <div><Label>Pasangan Huruf Bawaan</Label><select value={data.default_font} onChange={(e) => setData('default_font', e.target.value as ThemeFontKey)} className="mt-1 h-10 w-full rounded-sm border border-[#E5DFD5] bg-white px-3 text-xs"><option value="template_default">Bawaan Templat</option><option value="editorial-serif">Editorial Majalah</option><option value="modern-clean">Modern Bersih</option><option value="romantic-script">Romantis Kaligrafi</option><option value="classic-heritage">Klasik Warisan</option></select></div>
                            <div><Label>Urutan Tampil</Label><Input type="number" value={data.sort_order} onChange={(e) => setData('sort_order', Number(e.target.value))} className="mt-1" /></div>
                            <div className="flex items-center justify-between rounded-sm border border-[#E5DFD5] p-3"><div><p className="text-xs font-medium">Templat Aktif</p><p className="text-[11px] text-[#57534E]">Tampil di katalog.</p></div><Switch checked={Boolean(data.is_active)} onCheckedChange={(v) => setData('is_active', v)} /></div>
                        </div>
                    </section>

                    <section className="rounded-sm border border-[#E5DFD5] bg-white p-5">
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7F2B2B]">03 / Thumbnail</p>
                        <Input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setData('thumbnail', e.target.files?.[0] ?? null)} className="mt-3" />
                        {template?.thumbnail_url && <img src={template.thumbnail_url} alt="Thumbnail saat ini" className="mt-3 h-32 w-24 object-cover" />}
                        {errors.thumbnail && <p className="mt-2 text-xs text-[#B91C1C]">{errors.thumbnail}</p>}
                    </section>

                    <div className="flex gap-2"><Button type="submit" disabled={processing}><Check className="size-4" strokeWidth={1.5} />Simpan Templat</Button><Button asChild variant="outline"><Link href={route('admin.templates.index')}><ArrowLeft className="size-4" strokeWidth={1.5} />Kembali</Link></Button></div>
                </div>

                <aside className="lg:col-span-5">
                    <div className="sticky top-24 rounded-sm border border-[#E5DFD5] bg-[#F2EDE4] p-4">
                        <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#7F2B2B]">Pratinjau Langsung</p>
                        <div className="mx-auto max-w-[390px] overflow-hidden border border-[#1C1917]/15 bg-white">
                            <TemplateRenderer template={previewTemplate} invitationData={getSampleInvitation(previewTemplate)} guestName="Bapak/Ibu Tamu" mode="static" isEditorPreview />
                        </div>
                    </div>
                </aside>
            </form>
        </AdminLayout>
    );
}

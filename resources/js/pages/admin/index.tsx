import AdminLayout from '@/layouts/admin-layout';

interface Props {
    kpis: {
        users: number;
        users_7_days: number;
        invitations: number;
        published_invitations: number;
        draft_invitations: number;
        templates: number;
        free_templates: number;
        pro_templates: number;
        paid_users: number;
    };
    planDistribution: Array<{ id: number; name: string; slug: string; users_count: number }>;
    recentPublished: Array<{ id: number; slug: string; title: string; published_at: string | null; user_name: string | null; template_name: string | null }>;
}

export default function AdminSummary({ kpis, planDistribution, recentPublished }: Props) {
    const cards = [
        { label: 'Total Pengguna', value: kpis.users, note: `${kpis.users_7_days} baru 7 hari terakhir` },
        { label: 'Total Undangan', value: kpis.invitations, note: `${kpis.published_invitations} tayang · ${kpis.draft_invitations} draft` },
        { label: 'Templat Aktif', value: kpis.templates, note: `${kpis.free_templates} gratis · ${kpis.pro_templates} pro` },
        { label: 'Paket Berbayar', value: kpis.paid_users, note: 'Pengguna aktif selain gratis' },
    ];

    return (
        <AdminLayout title="Ringkasan" breadcrumbs={[{ title: 'Admin', href: '/admin' }, { title: 'Ringkasan', href: '/admin' }]}>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map((card) => (
                    <article key={card.label} className="rounded-sm border border-[#E5DFD5] bg-white p-5">
                        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7F2B2B]">{card.label}</p>
                        <p className="mt-3 font-serif text-5xl font-semibold">{card.value}</p>
                        <p className="mt-2 border-t border-[#E5DFD5] pt-3 text-xs text-[#57534E]">{card.note}</p>
                    </article>
                ))}
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
                <section className="rounded-sm border border-[#E5DFD5] bg-white">
                    <div className="border-b border-[#E5DFD5] bg-[#F2EDE4] px-5 py-3">
                        <h2 className="font-mono text-[11px] uppercase tracking-[0.12em]">Distribusi Paket</h2>
                    </div>
                    <div className="divide-y divide-[#E5DFD5]">
                        {planDistribution.map((plan) => (
                            <div key={plan.id} className="flex items-center justify-between px-5 py-4">
                                <div><p className="text-sm font-medium">{plan.name}</p><p className="font-mono text-[10px] uppercase text-[#57534E]">{plan.slug}</p></div>
                                <span className="font-serif text-2xl font-semibold">{plan.users_count}</span>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="rounded-sm border border-[#E5DFD5] bg-white">
                    <div className="border-b border-[#E5DFD5] bg-[#F2EDE4] px-5 py-3">
                        <h2 className="font-mono text-[11px] uppercase tracking-[0.12em]">Undangan Terbaru yang Tayang</h2>
                    </div>
                    <div className="divide-y divide-[#E5DFD5]">
                        {recentPublished.length === 0 ? (
                            <p className="p-6 text-center text-xs text-[#57534E]">Belum ada undangan yang tayang.</p>
                        ) : recentPublished.map((invitation) => (
                            <div key={invitation.id} className="px-5 py-4">
                                <p className="text-sm font-medium">{invitation.title}</p>
                                <p className="mt-1 text-[11px] text-[#57534E]">{invitation.template_name} · {invitation.user_name}</p>
                                <p className="mt-1 font-mono text-[10px] text-[#7F2B2B]">/u/{invitation.slug}</p>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}

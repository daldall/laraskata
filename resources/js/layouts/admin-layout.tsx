import AppLogo from '@/components/app-logo';
import { Button } from '@/components/ui/button';
import type { BreadcrumbItem, SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, LayoutDashboard, Menu, Package, Palette, Users, X } from 'lucide-react';
import { useState } from 'react';

interface Props {
    children: React.ReactNode;
    title: string;
    breadcrumbs?: BreadcrumbItem[];
}

export default function AdminLayout({ children, title, breadcrumbs = [] }: Props) {
    const page = usePage<SharedData>();
    const currentPath = page.url.split('?')[0];
    const flash = page.props.flash;
    const errors = page.props.errors as Record<string, string> | undefined;
    const firstError = errors ? Object.values(errors)[0] : undefined;
    const [mobileOpen, setMobileOpen] = useState(false);

    const links = [
        { path: '/admin', href: route('admin.dashboard'), label: 'RINGKASAN', index: '01', icon: LayoutDashboard },
        { path: '/admin/plans', href: route('admin.plans.index'), label: 'PAKET', index: '02', icon: Package },
        { path: '/admin/templates', href: route('admin.templates.index'), label: 'TEMPLAT', index: '03', icon: Palette },
        { path: '/admin/users', href: route('admin.users.index'), label: 'PENGGUNA', index: '04', icon: Users },
    ];

    const renderNav = (onNavigate?: () => void) => (
        <nav className="space-y-1 p-3">
            {links.map((item) => {
                const active = item.path === '/admin' ? currentPath === '/admin' : currentPath.startsWith(item.path);
                const Icon = item.icon;
                return (
                    <Link
                        key={item.path}
                        href={item.href}
                        onClick={onNavigate}
                        className={`flex items-center gap-3 rounded-sm border px-3 py-3 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
                            active
                                ? 'border-[#7F2B2B]/30 bg-white font-medium text-[#7F2B2B]'
                                : 'border-transparent text-[#57534E] hover:border-[#E5DFD5] hover:bg-white'
                        }`}
                    >
                        <span>{item.index}</span>
                        <Icon className="size-4" strokeWidth={1.5} />
                        <span>{item.label}</span>
                    </Link>
                );
            })}
        </nav>
    );

    return (
        <>
            <Head title={`${title} — Admin LarasKata`} />
            <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917]">
                {/* Desktop Fixed Sidebar */}
                <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 border-r border-[#E5DFD5] bg-[#F2EDE4] lg:block">
                    <div className="flex h-16 items-center border-b border-[#E5DFD5] px-5">
                        <Link href={route('admin.dashboard')}>
                            <AppLogo />
                        </Link>
                    </div>
                    {renderNav()}
                    <div className="absolute inset-x-0 bottom-0 border-t border-[#E5DFD5] p-3">
                        <Link
                            href={route('dashboard')}
                            className="flex items-center gap-2 rounded-sm px-3 py-2 text-xs text-[#57534E] transition-colors hover:bg-white hover:text-[#1C1917]"
                        >
                            <ArrowLeft className="size-3.5" strokeWidth={1.5} />
                            Kembali ke Dashboard Utama
                        </Link>
                    </div>
                </aside>

                {/* Mobile Drawer */}
                {mobileOpen && (
                    <div className="fixed inset-0 z-50 lg:hidden">
                        <div className="absolute inset-0 bg-[#1C1917]/40" onClick={() => setMobileOpen(false)} />
                        <aside className="relative flex h-full w-64 flex-col border-r border-[#E5DFD5] bg-[#F2EDE4]">
                            <div className="flex h-16 items-center justify-between border-b border-[#E5DFD5] px-4">
                                <AppLogo />
                                <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)} aria-label="Tutup menu">
                                    <X className="size-4" strokeWidth={1.5} />
                                </Button>
                            </div>
                            <div className="flex-1 overflow-y-auto">{renderNav(() => setMobileOpen(false))}</div>
                            <div className="border-t border-[#E5DFD5] p-3">
                                <Link
                                    href={route('dashboard')}
                                    onClick={() => setMobileOpen(false)}
                                    className="flex items-center gap-2 rounded-sm px-3 py-2 text-xs text-[#57534E] hover:bg-white hover:text-[#1C1917]"
                                >
                                    <ArrowLeft className="size-3.5" strokeWidth={1.5} />
                                    Kembali ke Dashboard Utama
                                </Link>
                            </div>
                        </aside>
                    </div>
                )}

                <main className="lg:ml-60">
                    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#E5DFD5] bg-[#FAF8F5]/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
                        <div className="flex items-center gap-3">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="lg:hidden"
                                onClick={() => setMobileOpen(true)}
                                aria-label="Buka menu admin"
                            >
                                <Menu className="size-4" strokeWidth={1.5} />
                            </Button>
                            <div>
                                {breadcrumbs.length > 0 && (
                                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7F2B2B]">
                                        {breadcrumbs.map((b) => b.title).join(' / ')}
                                    </p>
                                )}
                                <h1 className="font-serif text-2xl font-semibold leading-tight">{title}</h1>
                            </div>
                        </div>
                        <span className="hidden rounded-sm border border-[#7F2B2B]/30 bg-white px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#7F2B2B] sm:inline">
                            Mode Admin
                        </span>
                    </header>

                    <div className="p-4 sm:p-6 lg:p-8">
                        {flash?.success && (
                            <div className="mb-5 rounded-sm border border-[#166534]/30 bg-[#166534]/10 px-4 py-3 text-sm text-[#166534]">
                                {flash.success}
                            </div>
                        )}
                        {(flash?.error || firstError) && (
                            <div className="mb-5 rounded-sm border border-[#B91C1C]/30 bg-[#B91C1C]/10 px-4 py-3 text-sm text-[#B91C1C]">
                                {flash?.error || firstError}
                            </div>
                        )}
                        {children}
                    </div>
                </main>
            </div>
        </>
    );
}

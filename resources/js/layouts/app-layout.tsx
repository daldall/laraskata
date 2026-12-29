import AppLogo from '@/components/app-logo';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { UserMenuContent } from '@/components/user-menu-content';
import { useInitials } from '@/hooks/use-initials';
import { type BreadcrumbItem, type NotificationItem, type SharedData } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { Bell, BookOpen, CheckCheck, Crown, LayoutGrid, Shield } from 'lucide-react';

interface AppLayoutProps {
    children: React.ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

export default function AppLayout({ children, breadcrumbs = [] }: AppLayoutProps) {
    const { auth, activePlan } = usePage<SharedData>().props;
    const currentUrl = usePage().url;
    const getInitials = useInitials();
    const unreadCount = auth.unread_notifications_count ?? 0;
    const notifications: NotificationItem[] = auth.notifications ?? [];
    const activePlanName = activePlan?.plan?.name ?? (auth.user.plan === 'vendor' ? 'Eksklusif' : auth.user.plan === 'pro' ? 'Elegan' : 'Gratis');

    const handleMarkRead = (notification: NotificationItem) => {
        router.post(
            route('notifications.read', notification.id),
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    if (notification.data?.url) {
                        router.visit(notification.data.url);
                    }
                },
            },
        );
    };

    const handleMarkAllRead = () => {
        router.post(route('notifications.read-all'), {}, { preserveScroll: true });
    };

    return (
        <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917]">
            <header className="sticky top-0 z-30 border-b border-[#E5DFD5] bg-[#FAF8F5]/95 backdrop-blur-xs">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-8">
                        <Link href={route('dashboard')} className="inline-flex items-center">
                            <AppLogo />
                        </Link>

                        <nav className="hidden items-center gap-6 sm:flex">
                            <Link
                                href={route('dashboard')}
                                className={`inline-flex items-center gap-2 border-b-2 py-5 text-sm font-medium transition-colors ${
                                    currentUrl.startsWith('/dashboard')
                                        ? 'border-[#7F2B2B] text-[#1C1917]'
                                        : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                                }`}
                            >
                                <LayoutGrid className="size-4" strokeWidth={1.5} />
                                Undangan Saya
                            </Link>
                            <Link
                                href={route('home') + '#katalog'}
                                className="inline-flex items-center gap-2 border-b-2 border-transparent py-5 text-sm font-medium text-[#57534E] transition-colors hover:text-[#1C1917]"
                            >
                                <BookOpen className="size-4" strokeWidth={1.5} />
                                Katalog Templat
                            </Link>
                            <Link
                                href={route('pricing')}
                                className={`inline-flex items-center gap-2 border-b-2 py-5 text-sm font-medium transition-colors ${
                                    currentUrl.startsWith('/paket')
                                        ? 'border-[#7F2B2B] text-[#1C1917]'
                                        : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                                }`}
                            >
                                <Crown className="size-4" strokeWidth={1.5} />
                                Paket
                                <span className="rounded-sm bg-[#F2EDE4] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#7F2B2B]">
                                    {activePlanName}
                                </span>
                            </Link>
                            {auth.user.role === 'admin' && (
                                <Link
                                    href={route('admin.dashboard')}
                                    className="inline-flex items-center gap-2 border-b-2 border-transparent py-5 text-sm font-medium text-[#7F2B2B] transition-colors hover:text-[#1C1917]"
                                >
                                    <Shield className="size-4" strokeWidth={1.5} />
                                    Panel Admin
                                </Link>
                            )}
                        </nav>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Notification Bell */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label="Notifikasi RSVP"
                                    className="relative rounded-sm hover:bg-[#F2EDE4]"
                                >
                                    <Bell className="size-4 text-[#1C1917]" strokeWidth={1.5} />
                                    {unreadCount > 0 && (
                                        <span className="absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-sm bg-[#7F2B2B] px-1 font-mono text-[10px] font-semibold text-[#FAF8F5]">
                                            {unreadCount > 9 ? '9+' : unreadCount}
                                        </span>
                                    )}
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-80 rounded-sm border-[#E5DFD5] bg-white p-0" align="end">
                                <div className="flex items-center justify-between border-b border-[#E5DFD5] px-4 py-3">
                                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7F2B2B]">
                                        Notifikasi RSVP ({unreadCount})
                                    </span>
                                    {unreadCount > 0 && (
                                        <button
                                            type="button"
                                            onClick={handleMarkAllRead}
                                            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#57534E] hover:text-[#1C1917]"
                                        >
                                            <CheckCheck className="size-3.5" strokeWidth={1.5} />
                                            Tandai dibaca
                                        </button>
                                    )}
                                </div>

                                {notifications.length === 0 ? (
                                    <div className="p-6 text-center text-xs text-[#57534E]">Belum ada notifikasi RSVP masuk.</div>
                                ) : (
                                    <div className="max-h-80 divide-y divide-[#E5DFD5] overflow-y-auto">
                                        {notifications.map((n) => (
                                            <button
                                                key={n.id}
                                                type="button"
                                                onClick={() => handleMarkRead(n)}
                                                className={`block w-full cursor-pointer px-4 py-3 text-left transition-colors hover:bg-[#FAF8F5] ${
                                                    !n.read_at ? 'bg-[#7F2B2B]/[0.04]' : 'bg-white'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="truncate text-xs font-semibold text-[#1C1917]">
                                                        {n.data?.guest_name ?? 'Tamu'}
                                                    </span>
                                                    <span className="shrink-0 font-mono text-[10px] uppercase text-[#7F2B2B]">
                                                        {n.data?.status_label ?? 'RSVP'}
                                                    </span>
                                                </div>
                                                <p className="mt-0.5 text-[11px] text-[#57534E]">
                                                    {n.data?.is_updated ? 'Memperbarui konfirmasi' : 'Mengirim RSVP baru'} di{' '}
                                                    {n.data?.invitation_title ?? 'undangan Anda'}.
                                                </p>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="flex items-center gap-2.5 rounded-sm px-2 py-1.5 hover:bg-[#F2EDE4]">
                                    <Avatar className="size-7 rounded-sm border border-[#E5DFD5]">
                                        <AvatarFallback className="rounded-sm bg-[#F2EDE4] font-mono text-xs text-[#1C1917]">
                                            {getInitials(auth.user.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="hidden text-xs font-medium text-[#1C1917] sm:inline">{auth.user.name}</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56 rounded-sm border-[#E5DFD5] bg-white" align="end">
                                <UserMenuContent user={auth.user} />
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </header>

            {breadcrumbs.length > 1 && (
                <div className="border-b border-[#E5DFD5] bg-white">
                    <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#57534E] sm:px-6 lg:px-8">
                        {breadcrumbs.map((crumb, idx) => (
                            <span key={crumb.href} className="inline-flex items-center gap-2">
                                {idx > 0 && <span>/</span>}
                                <Link href={crumb.href} className="hover:text-[#1C1917]">
                                    {crumb.title}
                                </Link>
                            </span>
                        ))}
                    </div>
                </div>
            )}

            <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
        </div>
    );
}

import AppLogo from '@/components/app-logo';
import { Link } from '@inertiajs/react';

interface AuthLayoutProps {
    children: React.ReactNode;
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({ children, title, description }: AuthLayoutProps) {
    return (
        <div className="flex min-h-svh flex-col bg-[#FAF8F5] text-[#1C1917]">
            <header className="border-b border-[#E5DFD5] bg-[#FAF8F5]/95">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
                    <Link href={route('home')} className="inline-flex items-center">
                        <AppLogo />
                    </Link>
                    <Link
                        href={route('home')}
                        className="font-mono text-xs uppercase tracking-[0.12em] text-[#57534E] transition-colors hover:text-[#1C1917]"
                    >
                        Kembali ke Beranda
                    </Link>
                </div>
            </header>

            <main className="flex flex-1 items-center justify-center p-5 sm:p-8">
                <div className="w-full max-w-md rounded-sm border border-[#E5DFD5] bg-white p-7 sm:p-9">
                    <div className="mb-7 border-b border-[#E5DFD5] pb-5">
                        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7F2B2B]">Ruang Penulis Undangan</p>
                        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#1C1917]">{title}</h1>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">{description}</p>
                    </div>
                    {children}
                </div>
            </main>
        </div>
    );
}

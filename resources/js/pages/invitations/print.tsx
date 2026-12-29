import { TemplateRenderer } from '@/components/templates/TemplateRenderer';
import { Button } from '@/components/ui/button';
import type { InvitationData } from '@/types/invitation';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Printer } from 'lucide-react';
import { useEffect } from 'react';

interface PrintInvitationProps {
    invitation: InvitationData;
    paper: 'a5' | 'a4';
    autoPrint: boolean;
    showWatermark: boolean;
}

export default function PrintInvitation({ invitation, paper, autoPrint, showWatermark }: PrintInvitationProps) {
    useEffect(() => {
        if (!autoPrint) return;
        const timer = window.setTimeout(() => {
            window.print();
        }, 450);
        return () => window.clearTimeout(timer);
    }, [autoPrint]);

    const pageSizeCss = paper === 'a4' ? 'A4 portrait' : 'A5 portrait';

    return (
        <>
            <Head title={`Cetak PDF — ${invitation.groom_nickname} & ${invitation.bride_nickname}`} />

            <style>{`
                @page {
                    size: ${pageSizeCss};
                    margin: 0;
                }
                @media print {
                    html, body {
                        margin: 0 !important;
                        padding: 0 !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                    .print-sheet {
                        max-width: none !important;
                        border: none !important;
                        margin: 0 !important;
                    }
                }
            `}</style>

            {/* Screen-only toolbar */}
            <div className="no-print sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DFD5] bg-white px-5 py-3">
                <div className="flex items-center gap-3">
                    <Button asChild size="sm" variant="outline">
                        <Link href={route('invitations.edit', invitation.id)}>
                            <ArrowLeft className="size-3.5" strokeWidth={1.5} />
                            Kembali ke Editor
                        </Link>
                    </Button>
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#57534E]">
                        Pratinjau Cetak Statis ({paper.toUpperCase()})
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <Button asChild size="sm" variant={paper === 'a5' ? 'default' : 'outline'}>
                        <Link href={route('invitations.print', { invitation: invitation.id, paper: 'a5' })}>A5</Link>
                    </Button>
                    <Button asChild size="sm" variant={paper === 'a4' ? 'default' : 'outline'}>
                        <Link href={route('invitations.print', { invitation: invitation.id, paper: 'a4' })}>A4</Link>
                    </Button>
                    <Button type="button" size="sm" onClick={() => window.print()}>
                        <Printer className="size-3.5" strokeWidth={1.5} />
                        Cetak / Simpan PDF
                    </Button>
                </div>
            </div>

            <div className="min-h-screen bg-[#F2EDE4] py-6 print:bg-transparent print:py-0">
                <div className={`print-sheet mx-auto border border-[#1C1917]/15 bg-white ${paper === 'a4' ? 'max-w-[794px]' : 'max-w-[559px]'}`}>
                    <TemplateRenderer invitationData={invitation} guestName="Tamu Undangan" mode="static" />
                    {showWatermark && (
                        <footer className="border-t border-[#E5DFD5] px-5 py-3 text-center font-mono text-[8px] uppercase tracking-[0.14em] text-[#57534E]">
                            Dibuat dengan LarasKata
                        </footer>
                    )}
                </div>
            </div>
        </>
    );
}

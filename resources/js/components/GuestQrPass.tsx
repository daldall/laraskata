import { Download, QrCode } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

interface GuestQrPassProps {
    token: string;
    guestName: string;
    sessionLabel?: string | null;
    coupleTitle: string;
}

export function GuestQrPass({ token, guestName, sessionLabel, coupleTitle }: GuestQrPassProps) {
    const [qrDataUrl, setQrDataUrl] = useState<string>('');

    useEffect(() => {
        let active = true;
        QRCode.toDataURL(token, {
            width: 320,
            margin: 2,
            color: {
                dark: '#1C1917',
                light: '#FFFFFF',
            },
        })
            .then((url) => {
                if (active) setQrDataUrl(url);
            })
            .catch(() => {
                if (active) setQrDataUrl('');
            });

        return () => {
            active = false;
        };
    }, [token]);

    const handleDownload = () => {
        if (!qrDataUrl) return;
        const link = document.createElement('a');
        link.href = qrDataUrl;
        link.download = `qr-checkin-${token}.png`;
        link.click();
    };

    return (
        <section className="mx-auto max-w-md border-t border-[#E5DFD5] bg-[#FAF8F5] px-5 py-10 text-center">
            <div className="rounded-sm border border-[#E5DFD5] bg-white p-6">
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#7F2B2B]">
                    <QrCode className="size-3.5" strokeWidth={1.5} />
                    Kartu Check-in Pribadi
                </div>

                <h3 className="mt-2 font-serif text-2xl font-semibold text-[#1C1917]">{coupleTitle}</h3>
                <p className="mt-1 text-sm font-medium text-[#1C1917]">{guestName}</p>
                {sessionLabel && <p className="mt-0.5 font-mono text-[11px] text-[#57534E]">{sessionLabel}</p>}

                <div className="mx-auto mt-5 flex size-48 items-center justify-center rounded-sm border border-[#E5DFD5] bg-white p-2">
                    {qrDataUrl ? (
                        <img src={qrDataUrl} alt={`QR Check-in ${guestName}`} className="size-full object-contain" />
                    ) : (
                        <span className="text-xs text-[#57534E]">Membuat QR...</span>
                    )}
                </div>

                <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#57534E]">Kode: {token}</p>
                <p className="mt-2 text-xs leading-relaxed text-[#57534E]">
                    Tunjukkan kode QR ini kepada panitia di meja penerima tamu saat hadir di lokasi acara.
                </p>

                <button
                    type="button"
                    onClick={handleDownload}
                    disabled={!qrDataUrl}
                    className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-sm border border-[#1C1917] bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FAF8F5] transition-colors hover:bg-[#332E2A] disabled:opacity-50"
                >
                    <Download className="size-3.5" strokeWidth={1.5} />
                    Simpan QR Check-in
                </button>
            </div>
        </section>
    );
}

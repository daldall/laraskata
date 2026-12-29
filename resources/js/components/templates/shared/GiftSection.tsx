import { Check, Copy, Gift } from 'lucide-react';
import { useState } from 'react';
import type { GiftAccount } from '@/types/invitation';

interface GiftSectionProps {
    giftAccounts: GiftAccount[] | null;
    qrisPath: string | null;
    giftAddress: string | null;
    mode: 'animated' | 'static';
}

export function GiftSection({ giftAccounts, qrisPath, giftAddress, mode }: GiftSectionProps) {
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    const accounts = (giftAccounts ?? []).filter((acc) => acc.bank || acc.account_number);
    const hasContent = accounts.length > 0 || Boolean(qrisPath) || Boolean(giftAddress?.trim());

    if (!hasContent) return null;

    const handleCopy = async (key: string, text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedKey(key);
            window.setTimeout(() => setCopiedKey(null), 2000);
        } catch {
            // Clipboard may be unavailable in restricted contexts
        }
    };

    return (
        <div className="break-inside-avoid space-y-4">
            <div className="text-center">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--tpl-accent)' }}>
                    Tanda Kasih
                </p>
                <h3 className="mt-1 text-2xl font-semibold" style={{ fontFamily: 'var(--tpl-font-display)', color: 'var(--tpl-text)' }}>
                    Hadiah &amp; Amplop Digital
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed" style={{ color: 'var(--tpl-muted)' }}>
                    Doa restu Anda adalah hadiah terbaik bagi kami. Namun jika berkenan memberikan tanda kasih, dapat disalurkan melalui:
                </p>
            </div>

            {accounts.length > 0 && (
                <div className={`grid gap-3 ${accounts.length > 1 ? '@md:grid-cols-2' : 'grid-cols-1'}`}>
                    {accounts.map((account, index) => {
                        const key = `acc-${index}`;
                        return (
                            <div
                                key={key}
                                className="flex flex-col justify-between border p-4"
                                style={{
                                    backgroundColor: 'var(--tpl-surface)',
                                    borderColor: 'var(--tpl-border)',
                                }}
                            >
                                <div>
                                    <p className="font-mono text-[11px] uppercase tracking-[0.14em]" style={{ color: 'var(--tpl-accent)' }}>
                                        {account.bank}
                                    </p>
                                    <p className="mt-1.5 font-mono text-base font-semibold tracking-wide" style={{ color: 'var(--tpl-text)' }}>
                                        {account.account_number}
                                    </p>
                                    <p className="mt-0.5 text-xs" style={{ color: 'var(--tpl-muted)' }}>
                                        a.n. {account.account_name}
                                    </p>
                                </div>

                                {mode === 'animated' && account.account_number && (
                                    <button
                                        type="button"
                                        onClick={() => handleCopy(key, account.account_number)}
                                        className="mt-3 inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-medium"
                                        style={{
                                            borderColor: 'var(--tpl-border)',
                                            color: 'var(--tpl-text)',
                                        }}
                                    >
                                        {copiedKey === key ? (
                                            <>
                                                <Check className="size-3.5 text-[#166534]" strokeWidth={1.5} />
                                                Tersalin
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="size-3.5" strokeWidth={1.5} />
                                                Salin Nomor
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {qrisPath && (
                <div
                    className="border p-4 text-center"
                    style={{
                        backgroundColor: 'var(--tpl-surface)',
                        borderColor: 'var(--tpl-border)',
                    }}
                >
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--tpl-accent)' }}>
                        QRIS
                    </p>
                    <img src={qrisPath} alt="Kode QRIS Amplop Digital" className="mx-auto mt-3 max-h-52 w-auto border p-2" style={{ borderColor: 'var(--tpl-border)' }} />
                </div>
            )}

            {giftAddress?.trim() && (
                <div
                    className="border p-4"
                    style={{
                        backgroundColor: 'var(--tpl-surface)',
                        borderColor: 'var(--tpl-border)',
                    }}
                >
                    <div className="flex items-start gap-2.5">
                        <Gift className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} style={{ color: 'var(--tpl-accent)' }} />
                        <div className="flex-1">
                            <p className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--tpl-accent)' }}>
                                Alamat Kirim Kado Fisik
                            </p>
                            <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--tpl-text)' }}>
                                {giftAddress}
                            </p>
                            {mode === 'animated' && (
                                <button
                                    type="button"
                                    onClick={() => handleCopy('gift-address', giftAddress)}
                                    className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-medium"
                                    style={{
                                        borderColor: 'var(--tpl-border)',
                                        color: 'var(--tpl-text)',
                                    }}
                                >
                                    {copiedKey === 'gift-address' ? (
                                        <>
                                            <Check className="size-3.5 text-[#166534]" strokeWidth={1.5} />
                                            Tersalin
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="size-3.5" strokeWidth={1.5} />
                                            Salin Alamat
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

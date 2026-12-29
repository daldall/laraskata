import { Head, useForm, usePage } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/ui/password-input';
import AuthLayout from '@/layouts/auth-layout';
import type { SharedData } from '@/types';

type LoginForm = {
    email: string;
    password: string;
    remember: boolean;
};

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
    googleEnabled?: boolean;
    fromDraft?: boolean;
}

export default function Login({ status, canResetPassword, googleEnabled = false, fromDraft = false }: LoginProps) {
    const { flash } = usePage<SharedData>().props;
    const { data, setData, post, processing, errors, reset } = useForm<LoginForm>({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout title="Masuk ke LarasKata" description="Masukkan email dan kata sandi Anda untuk melanjutkan penyusunan undangan.">
            <Head title="Masuk" />

            {fromDraft && (
                <div className="mb-4 rounded-sm border border-[#7F2B2B]/30 bg-[#7F2B2B]/5 px-3 py-2 text-xs text-[#7F2B2B]">
                    Draft undangan Anda dari browser siap dipindahkan ke akun setelah masuk.
                </div>
            )}

            {flash?.error && (
                <div className="mb-4 rounded-sm border border-[#B91C1C]/30 bg-[#B91C1C]/10 px-3 py-2 text-xs font-medium text-[#B91C1C]">
                    {flash.error}
                </div>
            )}

            {status && (
                <div className="mb-5 rounded-sm border border-[#166534]/30 bg-[#166534]/10 px-3 py-2 text-xs font-medium text-[#166534]">
                    {status}
                </div>
            )}

            <div className="mb-5">
                <a
                    href={route('auth.google.redirect', fromDraft ? { from: 'draft' } : {})}
                    className="flex h-10 w-full items-center justify-center gap-2.5 rounded-sm border border-[#E5DFD5] bg-white px-4 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#FAF8F5]"
                >
                    <svg className="size-4" viewBox="0 0 24 24" aria-hidden="true">
                        <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.58-5.15 3.58-8.83Z" />
                        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.87-3c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.1A12 12 0 0 0 12 24Z" />
                        <path fill="#FBBC05" d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.27a12 12 0 0 0 0 10.78l4-3.1Z" />
                        <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.61l4 3.1C6.22 6.86 8.87 4.75 12 4.75Z" />
                    </svg>
                    Masuk dengan Google
                </a>
            </div>

            <div className="mb-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-[#E5DFD5]" />
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E]">atau email</span>
                <span className="h-px flex-1 bg-[#E5DFD5]" />
            </div>

            <form className="flex flex-col gap-5" onSubmit={submit}>
                <div className="grid gap-4">
                    <div className="grid gap-1.5">
                        <Label htmlFor="email" className="text-xs font-medium text-[#1C1917]">
                            Alamat Email
                        </Label>
                        <Input
                            id="email"
                            type="email"
                            required
                            autoFocus
                            tabIndex={1}
                            autoComplete="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="nama@email.com"
                        />
                        <InputError message={errors.email} />
                    </div>

                    <div className="grid gap-1.5">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="password" className="text-xs font-medium text-[#1C1917]">
                                Kata Sandi
                            </Label>
                            {canResetPassword && (
                                <TextLink href={route('password.request')} className="text-xs text-[#7F2B2B]" tabIndex={5}>
                                    Lupa kata sandi?
                                </TextLink>
                            )}
                        </div>
                        <PasswordInput
                            id="password"
                            required
                            tabIndex={2}
                            autoComplete="current-password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="Masukkan kata sandi"
                        />
                        <InputError message={errors.password} />
                    </div>

                    <div className="flex items-center space-x-2.5 pt-1">
                        <Checkbox
                            id="remember"
                            name="remember"
                            tabIndex={3}
                            checked={data.remember}
                            onCheckedChange={(checked) => setData('remember', Boolean(checked))}
                        />
                        <Label htmlFor="remember" className="text-xs font-normal text-[#57534E]">
                            Tetap masuk di perangkat ini
                        </Label>
                    </div>

                    <Button type="submit" className="mt-2 w-full" tabIndex={4} disabled={processing}>
                        {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                        Masuk ke Dashboard
                    </Button>
                </div>

                <div className="border-t border-[#E5DFD5] pt-4 text-center text-xs text-[#57534E]">
                    Belum punya akun?{' '}
                    <TextLink href={route('register')} tabIndex={5} className="font-medium text-[#7F2B2B]">
                        Daftar gratis sekarang
                    </TextLink>
                </div>
            </form>
        </AuthLayout>
    );
}

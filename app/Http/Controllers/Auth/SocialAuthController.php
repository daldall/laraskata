<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Plan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;

class SocialAuthController extends Controller
{
    public function redirect(Request $request): RedirectResponse
    {
        if (empty(config('services.google.client_id')) || empty(config('services.google.client_secret'))) {
            return redirect()
                ->route('login')
                ->with('error', 'Login dengan Google belum diaktifkan di server ini. Silakan masuk atau daftar menggunakan email.');
        }

        if ($request->query('from') === 'draft') {
            $request->session()->put('import_draft_after_auth', true);
        }

        return Socialite::driver('google')->redirect();
    }

    public function callback(Request $request): RedirectResponse
    {
        if (empty(config('services.google.client_id')) || empty(config('services.google.client_secret'))) {
            return redirect()
                ->route('login')
                ->with('error', 'Konfigurasi Google OAuth belum lengkap.');
        }

        try {
            $googleUser = Socialite::driver('google')->user();
        } catch (\Throwable) {
            return redirect()
                ->route('login')
                ->with('error', 'Gagal memverifikasi akun Google. Silakan coba lagi.');
        }

        $email = mb_strtolower((string) $googleUser->getEmail());
        if ($email === '') {
            return redirect()
                ->route('login')
                ->with('error', 'Akun Google Anda tidak menyediakan alamat email yang valid.');
        }

        if (($googleUser->user['verified_email'] ?? false) !== true) {
            return redirect()
                ->route('login')
                ->with('error', 'Google belum mengonfirmasi alamat email akun ini. Verifikasi email Anda lalu coba lagi.');
        }

        $gratis = Plan::where('slug', 'gratis')->where('is_active', true)->first();
        $expiresAt = $gratis && $gratis->duration_days ? now()->addDays($gratis->duration_days) : null;

        $user = User::query()
            ->where('google_id', (string) $googleUser->getId())
            ->orWhereRaw('LOWER(email) = ?', [$email])
            ->first();

        if (! $user) {
            $user = User::create([
                'name' => (string) ($googleUser->getName() ?: Str::before($email, '@')),
                'email' => $email,
                'google_id' => (string) $googleUser->getId(),
                'avatar' => $googleUser->getAvatar(),
                'email_verified_at' => now(),
                'password' => Hash::make(Str::random(32)),
                'role' => 'user',
                'plan_id' => $gratis?->id,
                'plan_expires_at' => $expiresAt,
            ]);
        } else {
            $user->forceFill([
                'google_id' => $user->google_id ?: (string) $googleUser->getId(),
                'avatar' => $googleUser->getAvatar() ?: $user->avatar,
                'email_verified_at' => $user->email_verified_at ?: now(),
                'role' => $user->role ?: 'user',
                'plan_id' => $user->plan_id ?: $gratis?->id,
                'plan_expires_at' => $user->plan_id ? $user->plan_expires_at : $expiresAt,
            ])->save();
        }

        Auth::login($user, true);
        $request->session()->regenerate();

        $shouldImportDraft = (bool) $request->session()->pull('import_draft_after_auth', false);

        return redirect()->to($shouldImportDraft ? route('dashboard', ['import_draft' => 1]) : route('dashboard'));
    }
}

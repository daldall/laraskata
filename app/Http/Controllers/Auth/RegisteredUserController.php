<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Plan;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Show the registration page.
     */
    public function create(Request $request): Response
    {
        if ($request->query('from') === 'draft') {
            $request->session()->put('import_draft_after_auth', true);
        }

        return Inertia::render('auth/register', [
            'googleEnabled' => ! empty(config('services.google.client_id')) && ! empty(config('services.google.client_secret')),
            'fromDraft' => $request->query('from') === 'draft',
        ]);
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $gratis = Plan::where('slug', 'gratis')->where('is_active', true)->first();
        $expiresAt = $gratis && $gratis->duration_days ? now()->addDays($gratis->duration_days) : null;

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => 'user',
            'plan_id' => $gratis?->id,
            'plan_expires_at' => $expiresAt,
        ]);

        event(new Registered($user));

        Auth::login($user);

        if ($request->session()->pull('import_draft_after_auth', false)) {
            return redirect()->route('dashboard', ['import_draft' => 1]);
        }

        return to_route('dashboard');
    }
}

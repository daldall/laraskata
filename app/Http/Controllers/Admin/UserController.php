<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AssignUserPlanRequest;
use App\Models\Plan;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $query = User::query()->with(['plan'])->withCount('invitations');

        if ($request->filled('search')) {
            $search = trim((string) $request->string('search'));
            $query->where(fn ($q) => $q->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%"));
        }

        if ($request->filled('plan_id') && is_numeric($request->query('plan_id'))) {
            $query->where('plan_id', (int) $request->query('plan_id'));
        }

        $users = $query->latest()->paginate(20)->withQueryString()
            ->through(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'plan_id' => $user->plan_id,
                'plan_name' => $user->plan?->name ?? 'Gratis',
                'plan_expires_at' => $user->plan_expires_at?->toISOString(),
                'invitations_count' => $user->invitations_count,
            ]);

        return Inertia::render('admin/users', [
            'users' => $users,
            'plans' => Plan::where('is_active', true)->orderBy('sort_order')->get(['id', 'name', 'slug', 'duration_days']),
            'filters' => $request->only(['search', 'plan_id']),
        ]);
    }

    public function assign(AssignUserPlanRequest $request, User $user): RedirectResponse
    {
        $plan = Plan::where('id', $request->validated('plan_id'))->where('is_active', true)->firstOrFail();
        $expires = $request->validated('plan_expires_at')
            ? now()->parse($request->validated('plan_expires_at'))
            : ($plan->duration_days ? now()->addDays($plan->duration_days) : null);

        $user->update([
            'plan_id' => $plan->id,
            'plan_expires_at' => $expires,
            'plan' => $plan->slug === 'eksklusif' ? 'vendor' : ($plan->slug === 'gratis' ? 'free' : 'pro'),
        ]);

        return back()->with('success', "Paket {$plan->name} berhasil diterapkan untuk {$user->name}.");
    }
}

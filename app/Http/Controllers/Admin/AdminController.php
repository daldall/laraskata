<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Invitation;
use App\Models\Plan;
use App\Models\Template;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function index(Request $request): Response
    {
        $sevenDaysAgo = now()->subDays(7);

        $distribution = Plan::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get()
            ->map(fn (Plan $plan): array => [
                'id' => $plan->id,
                'name' => $plan->name,
                'slug' => $plan->slug,
                'users_count' => User::where('plan_id', $plan->id)
                    ->where(function ($query): void {
                        $query->whereNull('plan_expires_at')->orWhere('plan_expires_at', '>', now());
                    })
                    ->count(),
            ]);

        $recentPublished = Invitation::query()
            ->with(['user:id,name,email', 'template:id,name,slug'])
            ->where('status', Invitation::STATUS_PUBLISHED)
            ->latest('published_at')
            ->limit(5)
            ->get()
            ->map(fn (Invitation $invitation): array => [
                'id' => $invitation->id,
                'slug' => $invitation->slug,
                'title' => "{$invitation->groom_nickname} & {$invitation->bride_nickname}",
                'status' => $invitation->status,
                'published_at' => $invitation->published_at?->toISOString(),
                'user_name' => $invitation->user?->name,
                'template_name' => $invitation->template?->name,
            ]);

        return Inertia::render('admin/index', [
            'kpis' => [
                'users' => User::count(),
                'users_7_days' => User::where('created_at', '>=', $sevenDaysAgo)->count(),
                'invitations' => Invitation::count(),
                'published_invitations' => Invitation::where('status', Invitation::STATUS_PUBLISHED)->count(),
                'draft_invitations' => Invitation::where('status', Invitation::STATUS_DRAFT)->count(),
                'templates' => Template::where('is_active', true)->count(),
                'free_templates' => Template::where('is_active', true)->where('tier', 'free')->count(),
                'pro_templates' => Template::where('is_active', true)->where('tier', 'pro')->count(),
                'paid_users' => User::whereHas('plan', fn ($query) => $query->where('slug', '!=', 'gratis')->where('is_active', true))
                    ->where(fn ($query) => $query->whereNull('plan_expires_at')->orWhere('plan_expires_at', '>', now()))
                    ->count(),
            ],
            'planDistribution' => $distribution,
            'recentPublished' => $recentPublished,
        ]);
    }
}

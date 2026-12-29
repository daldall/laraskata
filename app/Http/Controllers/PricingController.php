<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Plan;
use App\Services\PlanLimitService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PricingController extends Controller
{
    public function __invoke(Request $request, PlanLimitService $planLimits): Response
    {
        $plans = Plan::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get()
            ->map(fn (Plan $plan): array => [
                'id' => $plan->id,
                'slug' => $plan->slug,
                'name' => $plan->name,
                'tagline' => $plan->tagline,
                'price' => $plan->price,
                'duration_days' => $plan->duration_days,
                'limits' => $plan->limits ?? [],
                'is_featured' => (bool) $plan->is_featured,
            ])
            ->values();

        $user = $request->user();
        $activeSummary = $user ? $planLimits->summary($user) : null;

        return Inertia::render('pricing', [
            'plans' => $plans,
            'currentPlanSlug' => $activeSummary['plan']['slug'] ?? null,
            'currentPlanName' => $activeSummary['plan']['name'] ?? null,
            'planExpiresAt' => $user?->plan_expires_at?->toISOString(),
        ]);
    }
}

<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StorePlanRequest;
use App\Http\Requests\Admin\UpdatePlanRequest;
use App\Models\Plan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PlanController extends Controller
{
    public function index(Request $request): Response
    {
        $plans = Plan::query()
            ->withCount('users')
            ->orderBy('sort_order')
            ->get()
            ->map(fn (Plan $plan): array => [
                'id' => $plan->id,
                'slug' => $plan->slug,
                'name' => $plan->name,
                'tagline' => $plan->tagline,
                'price' => $plan->price,
                'duration_days' => $plan->duration_days,
                'limits' => $plan->limits,
                'is_featured' => $plan->is_featured,
                'is_active' => $plan->is_active,
                'sort_order' => $plan->sort_order,
                'users_count' => $plan->users_count,
            ]);

        return Inertia::render('admin/plans', ['plans' => $plans]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/plan-form', [
            'plan' => null,
            'isEdit' => false,
        ]);
    }

    public function store(StorePlanRequest $request): RedirectResponse
    {
        Plan::create($request->validated());

        return redirect()->route('admin.plans.index')->with('success', 'Paket baru berhasil dibuat.');
    }

    public function edit(Plan $plan): Response
    {
        return Inertia::render('admin/plan-form', [
            'plan' => $plan,
            'isEdit' => true,
        ]);
    }

    public function update(UpdatePlanRequest $request, Plan $plan): RedirectResponse
    {
        if ($plan->slug === 'gratis' && $request->boolean('is_active') === false) {
            return back()->withErrors(['is_active' => 'Paket gratis tidak boleh dinonaktifkan.']);
        }

        $plan->update($request->validated());

        return redirect()->route('admin.plans.index')->with('success', 'Pengaturan paket berhasil disimpan.');
    }

    public function duplicate(Plan $plan): RedirectResponse
    {
        $copy = $plan->replicate();
        $copy->slug = $this->uniqueSlug("{$plan->slug}-salinan");
        $copy->name = "{$plan->name} (Salinan)";
        $copy->is_featured = false;
        $copy->is_active = false;
        $copy->save();

        return redirect()->route('admin.plans.edit', $copy)->with('success', 'Paket berhasil diduplikasi sebagai draft nonaktif.');
    }

    public function toggle(Plan $plan): RedirectResponse
    {
        if ($plan->slug === 'gratis') {
            return back()->withErrors(['is_active' => 'Paket gratis tidak boleh dinonaktifkan.']);
        }

        $plan->update(['is_active' => ! $plan->is_active]);

        return back()->with('success', $plan->is_active ? 'Paket berhasil diaktifkan.' : 'Paket berhasil dinonaktifkan.');
    }

    public function destroy(Plan $plan): RedirectResponse
    {
        if ($plan->slug === 'gratis') {
            return back()->withErrors(['plan' => 'Paket gratis default tidak boleh dihapus.']);
        }

        if ($plan->users()->exists()) {
            return back()->withErrors(['plan' => 'Paket masih dipakai pengguna. Nonaktifkan paket agar tidak ditawarkan kepada pengguna baru.']);
        }

        $plan->delete();

        return back()->with('success', 'Paket berhasil dihapus.');
    }

    private function uniqueSlug(string $base): string
    {
        $slug = Str::slug($base);
        $candidate = $slug ?: 'paket-salinan';
        $counter = 2;

        while (Plan::where('slug', $candidate)->exists()) {
            $candidate = "{$slug}-{$counter}";
            $counter++;
        }

        return $candidate;
    }
}

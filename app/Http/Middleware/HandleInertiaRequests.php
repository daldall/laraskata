<?php

namespace App\Http\Middleware;

use App\Services\PlanLimitService;
use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'activePlan' => fn () => $user ? app(PlanLimitService::class)->summary($user) : null,
            'auth' => [
                'user' => $user,
                'unread_notifications_count' => fn () => $user ? $user->unreadNotifications()->count() : 0,
                'notifications' => fn () => $user
                    ? $user->notifications()
                        ->latest()
                        ->limit(8)
                        ->get()
                        ->map(fn ($n): array => [
                            'id' => $n->id,
                            'data' => $n->data,
                            'read_at' => $n->read_at?->toISOString(),
                            'created_at' => $n->created_at?->toISOString(),
                        ])
                        ->values()
                        ->all()
                    : [],
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}

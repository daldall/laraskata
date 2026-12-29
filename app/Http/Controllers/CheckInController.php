<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Guest;
use App\Models\Invitation;
use App\Models\Rsvp;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class CheckInController extends Controller
{
    public function index(Invitation $invitation): Response
    {
        Gate::authorize('checkIn', $invitation);

        $invitation->load('template');

        $guests = $invitation->guests()
            ->with('rsvp')
            ->orderBy('name')
            ->get();

        return Inertia::render('invitations/check-in', [
            'invitation' => $invitation,
            'guests' => $guests,
            'stats' => $this->buildStats($invitation),
            'userRole' => $invitation->roleForUser(request()->user()),
        ]);
    }

    public function stats(Invitation $invitation): JsonResponse
    {
        Gate::authorize('checkIn', $invitation);

        return response()->json([
            'stats' => $this->buildStats($invitation),
            'checked_in_guests' => $invitation->guests()
                ->with('rsvp')
                ->whereNotNull('checked_in_at')
                ->orderByDesc('checked_in_at')
                ->limit(25)
                ->get(),
        ]);
    }

    public function scan(Request $request, Invitation $invitation): JsonResponse
    {
        Gate::authorize('checkIn', $invitation);

        $validated = $request->validate([
            'token' => ['required', 'string', 'max:255'],
        ]);

        $token = $this->extractToken($validated['token']);

        $guest = Guest::query()
            ->with('rsvp')
            ->where('invitation_id', $invitation->id)
            ->where('token', $token)
            ->first();

        if (! $guest) {
            return response()->json([
                'status' => 'not_found',
                'message' => 'Kode QR atau token tamu tidak ditemukan pada undangan ini.',
            ], 404);
        }

        if ($guest->checked_in_at !== null) {
            return response()->json([
                'status' => 'already_checked_in',
                'message' => "Tamu \"{$guest->name}\" sudah pernah check-in sebelumnya.",
                'guest' => $guest,
                'stats' => $this->buildStats($invitation),
            ], 200);
        }

        $guest->update(['checked_in_at' => now()]);
        $guest->refresh()->load('rsvp');

        return response()->json([
            'status' => 'checked_in',
            'message' => "Selamat datang, {$guest->name}! Check-in berhasil dicatat.",
            'guest' => $guest,
            'stats' => $this->buildStats($invitation),
        ], 200);
    }

    public function undo(Invitation $invitation, Guest $guest): JsonResponse
    {
        Gate::authorize('checkIn', $invitation);
        abort_unless($guest->invitation_id === $invitation->id, 404);

        $guest->update(['checked_in_at' => null]);
        $guest->refresh()->load('rsvp');

        return response()->json([
            'status' => 'undone',
            'message' => "Check-in untuk \"{$guest->name}\" dibatalkan.",
            'guest' => $guest,
            'stats' => $this->buildStats($invitation),
        ]);
    }

    /**
     * Extract guest token whether user scans raw token or full URL containing ?g=TOKEN.
     */
    private function extractToken(string $rawInput): string
    {
        $trimmed = trim($rawInput);
        if (str_contains($trimmed, '://') || str_contains($trimmed, '?')) {
            $query = parse_url($trimmed, PHP_URL_QUERY);
            if (is_string($query)) {
                parse_str($query, $params);
                if (! empty($params['g']) && is_string($params['g'])) {
                    return trim($params['g']);
                }
            }
        }

        return $trimmed;
    }

    /**
     * @return array<string, int>
     */
    private function buildStats(Invitation $invitation): array
    {
        $guests = $invitation->guests()->with('rsvp')->get();
        $rsvps = $invitation->rsvps()->get();

        $checkedInGuests = $guests->whereNotNull('checked_in_at');
        $checkedInPeople = $checkedInGuests->sum(
            fn (Guest $g): int => $g->rsvp && $g->rsvp->status === Rsvp::STATUS_HADIR
                ? max(1, (int) $g->rsvp->guest_count)
                : 1
        );

        return [
            'total_guests' => $guests->count(),
            'checked_in_guests' => $checkedInGuests->count(),
            'checked_in_people' => (int) $checkedInPeople,
            'expected_people' => (int) $rsvps->where('status', Rsvp::STATUS_HADIR)->sum('guest_count'),
            'rsvp_hadir_count' => $rsvps->where('status', Rsvp::STATUS_HADIR)->count(),
        ];
    }
}

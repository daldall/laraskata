<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Invitation;
use App\Models\Rsvp;
use App\Models\Template;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        $invitations = Invitation::query()
            ->where(function ($query) use ($user): void {
                $query->where('user_id', $user->id)
                    ->orWhereHas('collaboratorRecords', fn ($c) => $c->where('user_id', $user->id));
            })
            ->with(['template', 'collaboratorRecords', 'user:id,plan'])
            ->withCount([
                'guests',
                'guests as sent_guests_count' => fn ($q) => $q->whereNotNull('sent_at'),
                'guests as opened_guests_count' => fn ($q) => $q->whereNotNull('opened_at'),
                'guests as unreplied_guests_count' => fn ($q) => $q->doesntHave('rsvp'),
                'guests as checked_in_guests_count' => fn ($q) => $q->whereNotNull('checked_in_at'),
                'collaboratorRecords as collaborators_count',
                'guestPhotos as pending_guest_photos_count' => fn ($q) => $q->where('is_approved', false),
                'rsvps as hadir_count' => fn ($q) => $q->where('status', Rsvp::STATUS_HADIR),
                'rsvps as tidak_hadir_count' => fn ($q) => $q->where('status', Rsvp::STATUS_TIDAK_HADIR),
                'rsvps as ragu_count' => fn ($q) => $q->where('status', Rsvp::STATUS_RAGU),
            ])
            ->withSum([
                'rsvps as total_attending_people' => fn ($q) => $q->where('status', Rsvp::STATUS_HADIR),
            ], 'guest_count')
            ->latest()
            ->get()
            ->map(function (Invitation $invitation) use ($user): array {
                $data = $invitation->toArray();
                $data['user_role'] = $invitation->roleForUser($user);
                $data['owner_plan'] = $invitation->user?->plan ?? 'free';
                $data['has_last_event_passed'] = $invitation->hasLastEventPassed();
                unset($data['collaborator_records']);

                return $data;
            });

        $templates = Template::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->get();

        return Inertia::render('dashboard', [
            'invitations' => $invitations,
            'templates' => $templates,
        ]);
    }
}

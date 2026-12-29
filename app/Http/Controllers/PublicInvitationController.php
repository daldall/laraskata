<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Guest;
use App\Models\GuestPhoto;
use App\Models\Invitation;
use App\Models\Rsvp;
use App\Models\SlugRedirect;
use App\Notifications\NewRsvpNotification;
use App\Services\InvitationMediaService;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PublicInvitationController extends Controller
{
    public function show(Request $request, string $slug): Response|RedirectResponse
    {
        $redirect = SlugRedirect::query()
            ->with('invitation')
            ->where('old_slug', $slug)
            ->first();

        if ($redirect && $redirect->invitation) {
            return redirect()->route(
                'public.invitation.show',
                array_merge(['slug' => $redirect->invitation->slug], $request->query()),
                301,
            );
        }

        $invitation = Invitation::query()
            ->with('template')
            ->where('slug', $slug)
            ->first();

        if (! $invitation) {
            abort(404);
        }

        $isOwnerPreview = $request->user()?->can('view', $invitation) ?? false;

        if (! $invitation->isPublished() && ! $isOwnerPreview) {
            abort(404);
        }

        $guest = null;
        $guestName = 'Tamu Undangan';
        $sessionLabel = null;
        $existingRsvp = null;
        $guestToken = trim((string) $request->query('g', ''));

        if ($guestToken !== '') {
            $guest = Guest::query()
                ->with('rsvp')
                ->where('invitation_id', $invitation->id)
                ->where('token', $guestToken)
                ->first();

            if ($guest) {
                $guestName = $guest->name;
                $sessionLabel = $guest->session_label;
                $existingRsvp = $guest->rsvp;
            }
        } elseif ($request->filled('to')) {
            $sanitized = trim(strip_tags((string) $request->query('to')));
            $sanitized = preg_replace('/\s+/', ' ', $sanitized) ?? '';
            if ($sanitized !== '') {
                $guestName = Str::limit($sanitized, 80, '');
            }
        }

        $rsvps = $invitation->rsvps()
            ->where('is_hidden', false)
            ->latest()
            ->limit(30)
            ->get();

        $guestPhotos = $invitation->guest_album_enabled
            ? $invitation->guestPhotos()
                ->where('is_approved', true)
                ->latest()
                ->limit(40)
                ->get()
            : collect();

        $primaryEvent = $invitation->events[0] ?? null;
        $dateText = $primaryEvent && ! empty($primaryEvent['date'])
            ? CarbonImmutable::parse($primaryEvent['date'])->locale('id')->translatedFormat('l, d F Y')
            : '';
        $venueText = $primaryEvent['venue_name'] ?? '';
        $eventLabel = $invitation->eventTypeLabel();
        $pairTitle = in_array($invitation->event_type, [Invitation::EVENT_WEDDING, Invitation::EVENT_ENGAGEMENT], true)
            ? "{$invitation->groom_nickname} & {$invitation->bride_nickname}"
            : $invitation->groom_nickname;

        $ogDescription = trim("{$dateText}".($venueText ? " · {$venueText}" : ''));
        if ($ogDescription === '') {
            $ogDescription = "Undangan {$eventLabel} {$pairTitle}";
        }

        $ogPath = "invitations/{$invitation->id}/og-cover.jpg";
        $ogImage = Storage::disk('public')->exists($ogPath)
            ? url(Storage::disk('public')->url($ogPath))
            : null;

        return Inertia::render('invitations/public', [
            'invitation' => $invitation,
            'guestName' => $guestName,
            'sessionLabel' => $sessionLabel,
            'guestToken' => $guest?->token,
            'existingRsvp' => $existingRsvp,
            'rsvps' => $rsvps,
            'guestPhotos' => $guestPhotos,
            'isOwnerPreview' => $isOwnerPreview,
            'showWatermark' => $invitation->shouldShowWatermark(),
            'eventTypeLabel' => $eventLabel,
        ])->withViewData([
            'robotsMeta' => 'noindex, nofollow',
            'ogMeta' => [
                'title' => "Undangan {$eventLabel} {$pairTitle}",
                'description' => $ogDescription,
                'url' => route('public.invitation.show', $invitation->slug),
                'image' => $ogImage,
            ],
        ]);
    }

    public function markOpened(Request $request, string $slug): JsonResponse
    {
        $invitation = Invitation::query()->where('slug', $slug)->firstOrFail();

        if ($request->user()?->can('view', $invitation)) {
            return response()->json(['recorded' => false, 'reason' => 'owner_preview']);
        }

        if (! $invitation->isPublished()) {
            abort(404);
        }

        $token = trim((string) $request->input('token', ''));
        if ($token === '') {
            return response()->json(['recorded' => false]);
        }

        $guest = Guest::query()
            ->where('invitation_id', $invitation->id)
            ->where('token', $token)
            ->first();

        if ($guest && ! $guest->opened_at) {
            $guest->update(['opened_at' => now()]);
        }

        return response()->json(['recorded' => (bool) $guest]);
    }

    public function storeRsvp(Request $request, string $slug): JsonResponse
    {
        $invitation = Invitation::query()->where('slug', $slug)->firstOrFail();

        if (! $invitation->isPublished() && ! $request->user()?->can('view', $invitation)) {
            abort(404);
        }

        // Honeypot anti-spam check
        if ($request->filled('website')) {
            return response()->json([
                'message' => 'Terima kasih atas konfirmasi Anda.',
                'rsvps' => $invitation->rsvps()->where('is_hidden', false)->latest()->limit(30)->get(),
            ]);
        }

        $validated = $request->validate([
            'guest_name' => ['required', 'string', 'max:80'],
            'status' => ['required', Rule::in([Rsvp::STATUS_HADIR, Rsvp::STATUS_TIDAK_HADIR, Rsvp::STATUS_RAGU])],
            'guest_count' => ['required', 'integer', 'min:1', 'max:5'],
            'message' => ['nullable', 'string', 'max:500'],
            'guest_token' => ['nullable', 'string', 'max:32'],
        ]);

        $guest = null;
        if (! empty($validated['guest_token'])) {
            $guest = Guest::query()
                ->where('invitation_id', $invitation->id)
                ->where('token', $validated['guest_token'])
                ->first();
        }

        $payload = [
            'invitation_id' => $invitation->id,
            'guest_name' => trim(strip_tags($validated['guest_name'])),
            'status' => $validated['status'],
            'guest_count' => $validated['status'] === Rsvp::STATUS_TIDAK_HADIR ? 1 : (int) $validated['guest_count'],
            'message' => isset($validated['message']) ? trim(strip_tags($validated['message'])) : null,
        ];

        $isUpdated = false;
        if ($guest) {
            $existing = Rsvp::where('guest_id', $guest->id)->first();
            $isUpdated = $existing !== null;
            $rsvp = Rsvp::updateOrCreate(
                ['guest_id' => $guest->id],
                $payload,
            );
        } else {
            $rsvp = Rsvp::create(array_merge($payload, [
                'guest_id' => null,
            ]));
        }

        // Notify owner and collaborators asynchronously via queue
        $recipients = $invitation->managementRecipients();
        if ($recipients !== []) {
            Notification::send($recipients, new NewRsvpNotification($invitation, $rsvp, $isUpdated));
        }

        $rsvps = $invitation->rsvps()
            ->where('is_hidden', false)
            ->latest()
            ->limit(30)
            ->get();

        return response()->json([
            'rsvp' => $rsvp,
            'rsvps' => $rsvps,
        ], $guest ? 200 : 201);
    }

    public function uploadGuestPhoto(Request $request, string $slug, InvitationMediaService $mediaService): JsonResponse
    {
        $invitation = Invitation::query()->where('slug', $slug)->firstOrFail();

        if (! $invitation->isPublished() && ! $request->user()?->can('view', $invitation)) {
            abort(404);
        }

        if (! $invitation->guest_album_enabled) {
            abort(403, 'Album foto tamu sedang tidak aktif.');
        }

        // Honeypot check
        if ($request->filled('website')) {
            return response()->json([
                'message' => 'Foto Anda berhasil dikirim dan menunggu persetujuan mempelai.',
            ]);
        }

        $validated = $request->validate([
            'photo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
            'uploader_name' => ['nullable', 'string', 'max:80'],
            'caption' => ['nullable', 'string', 'max:200'],
            'guest_token' => ['nullable', 'string', 'max:32'],
        ], [
            'photo.required' => 'Pilih foto terlebih dahulu.',
            'photo.image' => 'File harus berupa gambar.',
            'photo.mimes' => 'Format foto harus JPG, PNG, atau WebP.',
            'photo.max' => 'Ukuran foto maksimal 10MB.',
        ]);

        $guest = null;
        if (! empty($validated['guest_token'])) {
            $guest = Guest::query()
                ->where('invitation_id', $invitation->id)
                ->where('token', $validated['guest_token'])
                ->first();
        }

        $path = $mediaService->storeImage($request->file('photo'), $invitation->id, 'guest-photos', false);

        $photo = GuestPhoto::create([
            'invitation_id' => $invitation->id,
            'guest_id' => $guest?->id,
            'uploader_name' => trim(strip_tags($validated['uploader_name'] ?? '')) ?: ($guest?->name ?? 'Tamu Undangan'),
            'caption' => isset($validated['caption']) ? trim(strip_tags($validated['caption'])) : null,
            'path' => $path,
            'is_approved' => false,
        ]);

        return response()->json([
            'photo' => $photo,
            'message' => 'Foto berhasil dikirim dan menunggu persetujuan mempelai sebelum tampil di album.',
        ], 201);
    }

    public function rsvps(string $slug): JsonResponse
    {
        $invitation = Invitation::query()
            ->where('slug', $slug)
            ->where('status', Invitation::STATUS_PUBLISHED)
            ->firstOrFail();

        $rsvps = $invitation->rsvps()
            ->where('is_hidden', false)
            ->latest()
            ->limit(30)
            ->get();

        return response()->json(['rsvps' => $rsvps]);
    }
}

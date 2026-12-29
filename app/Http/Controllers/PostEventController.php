<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\GuestPhoto;
use App\Models\Invitation;
use App\Services\InvitationMediaService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class PostEventController extends Controller
{
    public function index(Invitation $invitation): Response
    {
        Gate::authorize('managePostEvent', $invitation);

        $invitation->load('template');

        $photos = $invitation->guestPhotos()
            ->with('guest:id,name')
            ->latest()
            ->get();

        return Inertia::render('invitations/post-event', [
            'invitation' => $invitation,
            'photos' => $photos,
            'hasLastEventPassed' => $invitation->hasLastEventPassed(),
            'userRole' => $invitation->roleForUser(request()->user()),
        ]);
    }

    public function update(Request $request, Invitation $invitation): RedirectResponse
    {
        Gate::authorize('managePostEvent', $invitation);

        $validated = $request->validate([
            'thank_you_enabled' => ['required', 'boolean'],
            'thank_you_message' => ['nullable', 'string', 'max:2000'],
            'guest_album_enabled' => ['required', 'boolean'],
        ]);

        $invitation->update([
            'thank_you_enabled' => $validated['thank_you_enabled'],
            'thank_you_message' => isset($validated['thank_you_message']) ? trim($validated['thank_you_message']) : null,
            'guest_album_enabled' => $validated['guest_album_enabled'],
        ]);

        return back()->with('success', 'Pengaturan halaman setelah acara berhasil disimpan.');
    }

    public function toggleApprove(Invitation $invitation, GuestPhoto $photo): RedirectResponse
    {
        Gate::authorize('managePostEvent', $invitation);
        abort_unless($photo->invitation_id === $invitation->id, 404);

        $photo->update(['is_approved' => ! $photo->is_approved]);

        return back()->with(
            'success',
            $photo->is_approved ? 'Foto tamu disetujui dan tampil di album publik.' : 'Foto tamu disembunyikan dari album publik.',
        );
    }

    public function destroyPhoto(Invitation $invitation, GuestPhoto $photo, InvitationMediaService $mediaService): RedirectResponse
    {
        Gate::authorize('managePostEvent', $invitation);
        abort_unless($photo->invitation_id === $invitation->id, 404);

        $mediaService->deleteByPublicUrl($photo->path);
        $photo->delete();

        return back()->with('success', 'Foto tamu dihapus permanen.');
    }
}

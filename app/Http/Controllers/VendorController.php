<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Invitation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class VendorController extends Controller
{
    public function duplicate(Request $request, Invitation $invitation): RedirectResponse
    {
        Gate::authorize('useVendorFeatures', $invitation);

        $copy = $invitation->replicate([
            'slug',
            'status',
            'published_at',
            'client_name',
            'client_review_token',
            'client_approval_status',
            'client_approval_note',
            'client_approved_at',
        ]);

        $copy->user_id = $request->user()->id;
        $copy->slug = Invitation::generateUniqueSlug("{$invitation->groom_nickname}-{$invitation->bride_nickname}-salinan");
        $copy->status = Invitation::STATUS_DRAFT;
        $copy->published_at = null;
        $copy->client_approval_status = 'none';
        $copy->client_approval_note = null;
        $copy->client_approved_at = null;
        $copy->client_review_token = null;
        // Clear uploaded personal media paths so copies don't share mutable file refs
        $copy->groom_photo = null;
        $copy->bride_photo = null;
        $copy->cover_photo = null;
        $copy->gallery = [];
        $copy->qris_path = null;
        if ($copy->music_path && ! str_starts_with($copy->music_path, '/audio/library/')) {
            $copy->music_path = null;
            $copy->music_title = null;
            $copy->music_enabled = false;
        }
        $copy->save();

        return redirect()
            ->route('invitations.edit', $copy)
            ->with('success', 'Undangan berhasil diduplikat sebagai draft baru. Foto pribadi dikosongkan agar tidak tertukar.');
    }

    public function requestClientApproval(Request $request, Invitation $invitation): RedirectResponse
    {
        Gate::authorize('useVendorFeatures', $invitation);

        $validated = $request->validate([
            'client_name' => ['nullable', 'string', 'max:120'],
        ]);

        // Reissuing a review link invalidates any previously shared link.
        $token = Str::random(48);

        $invitation->update([
            'client_name' => $validated['client_name'] ?: ($invitation->client_name ?: "{$invitation->groom_nickname} & {$invitation->bride_nickname}"),
            'client_review_token' => $token,
            'client_approval_status' => 'pending',
            'client_approval_note' => null,
            'client_approved_at' => null,
            'status' => Invitation::STATUS_DRAFT,
        ]);

        return back()->with('success', 'Tautan persetujuan klien berhasil dibuat.');
    }

    public function showClientReview(string $token): Response
    {
        $invitation = Invitation::query()
            ->with('template')
            ->where('client_review_token', $token)
            ->firstOrFail();

        $invitation->makeHidden(['user_id', 'client_review_token']);

        return Inertia::render('invitations/review', [
            'invitation' => $invitation,
            'reviewToken' => $token,
            'eventTypeLabel' => $invitation->eventTypeLabel(),
        ]);
    }

    public function submitClientReview(Request $request, string $token): RedirectResponse
    {
        $invitation = Invitation::query()
            ->where('client_review_token', $token)
            ->firstOrFail();

        $validated = $request->validate([
            'decision' => ['required', Rule::in(['approved', 'revision'])],
            'note' => ['nullable', 'string', 'max:1000'],
        ]);

        $invitation->update([
            'client_approval_status' => $validated['decision'],
            'client_approval_note' => isset($validated['note']) ? trim($validated['note']) : null,
            'client_approved_at' => $validated['decision'] === 'approved' ? now() : null,
        ]);

        $msg = $validated['decision'] === 'approved'
            ? 'Terima kasih! Undangan telah ditandai disetujui dan siap ditayangkan oleh pengelola.'
            : 'Catatan revisi Anda telah dikirim kepada pengelola.';

        return back()->with('success', $msg);
    }
}

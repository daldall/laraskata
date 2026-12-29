<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\UpdateInvitationRequest;
use App\Models\Invitation;
use App\Models\MusicTrack;
use App\Models\SlugRedirect;
use App\Models\Template;
use App\Services\InvitationMediaService;
use App\Services\PlanLimitService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class InvitationController extends Controller
{
    public function store(Request $request, PlanLimitService $planLimits): RedirectResponse
    {
        $validated = $request->validate([
            'template_id' => ['required', 'integer', 'exists:templates,id'],
            'event_type' => ['nullable', Rule::in(array_keys(Invitation::EVENT_TYPES))],
            'groom_nickname' => ['nullable', 'string', 'max:60'],
            'bride_nickname' => ['nullable', 'string', 'max:60'],
        ]);

        $template = Template::query()
            ->where('id', $validated['template_id'])
            ->where('is_active', true)
            ->firstOrFail();

        if (! $planLimits->canCreateInvitation($request->user())) {
            return back()->withErrors(['template_id' => 'Batas jumlah undangan pada paket Anda sudah tercapai. Silakan naikkan paket.']);
        }

        if (! $planLimits->canUseTemplate($request->user(), $template)) {
            return back()->withErrors(['template_id' => 'Templat ini khusus paket berbayar. Silakan pilih templat Gratis atau naikkan paket.']);
        }

        $eventType = $validated['event_type'] ?? Invitation::EVENT_WEDDING;
        $defaults = Invitation::defaultContentForEventType($eventType);
        $groomNickname = trim((string) ($validated['groom_nickname'] ?? '')) ?: $defaults['groom_nickname'];
        $brideNickname = trim((string) ($validated['bride_nickname'] ?? '')) ?: $defaults['bride_nickname'];

        $planLimits->throwIfExceedInvitationLimit($request->user());

        $invitation = Invitation::create(array_merge($defaults, [
            'user_id' => $request->user()->id,
            'template_id' => $template->id,
            'event_type' => $eventType,
            'slug' => Invitation::generateUniqueSlug("{$groomNickname}-{$brideNickname}"),
            'groom_nickname' => $groomNickname,
            'bride_nickname' => $brideNickname,
            'groom_name' => ! empty($validated['groom_nickname']) ? $groomNickname : $defaults['groom_name'],
            'bride_name' => ! empty($validated['bride_nickname']) ? $brideNickname : $defaults['bride_name'],
        ]));

        return redirect()
            ->route('invitations.edit', $invitation)
            ->with('success', "Undangan \"{$invitation->groom_nickname} & {$invitation->bride_nickname}\" berhasil dibuat.");
    }

    public function edit(Invitation $invitation, PlanLimitService $planLimits): Response
    {
        Gate::authorize('update', $invitation);

        $invitation->load('template', 'user');
        $templates = Template::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->get();

        $musicTracks = MusicTrack::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->get();

        $ownerActivePlan = $invitation->user ? $planLimits->activePlan($invitation->user) : null;

        return Inertia::render('invitations/edit', [
            'invitation' => $invitation,
            'templates' => $templates,
            'musicTracks' => $musicTracks,
            'canHideWatermark' => $invitation->user?->canHideWatermark() ?? false,
            'ownerPlan' => $ownerActivePlan?->name ?? 'Gratis',
            'canUseVendorFeatures' => $invitation->user?->isVendor() ?? false,
        ]);
    }

    public function update(UpdateInvitationRequest $request, Invitation $invitation, PlanLimitService $planLimits): JsonResponse|RedirectResponse
    {
        $validated = $request->validated();

        if (array_key_exists('hide_watermark', $validated)
            && $validated['hide_watermark']
            && $planLimits->showWatermark($invitation->user)) {
            abort(403);
        }

        if (($validated['status'] ?? null) === Invitation::STATUS_PUBLISHED
            && $invitation->client_review_token
            && $invitation->client_approval_status !== 'approved') {
            return back()->withErrors([
                'status' => 'Tunggu persetujuan klien sebelum menayangkan undangan ini.',
            ]);
        }

        if (isset($validated['slug']) && $validated['slug'] !== $invitation->slug) {
            SlugRedirect::updateOrCreate(
                ['old_slug' => $invitation->slug],
                ['invitation_id' => $invitation->id],
            );

            // If user switches back to a slug that was previously redirected, remove the old redirect entry
            SlugRedirect::query()
                ->where('invitation_id', $invitation->id)
                ->where('old_slug', $validated['slug'])
                ->delete();
        }

        if (isset($validated['status']) && $validated['status'] === Invitation::STATUS_PUBLISHED && ! $invitation->published_at) {
            $validated['published_at'] = now();
        }

        if (isset($validated['sections_visibility'])) {
            $validated['sections_visibility'] = array_merge(
                Invitation::defaultSectionsVisibility(),
                $invitation->sections_visibility ?? [],
                $validated['sections_visibility'],
            );
        }

        if (array_key_exists('template_id', $validated)) {
            $template = Template::query()->whereKey($validated['template_id'])->where('is_active', true)->first();
            if (! $template) {
                return back()->withErrors(['template_id' => 'Templat tidak tersedia.']);
            }
            if (! $planLimits->canUseTemplate($invitation->user, $template)) {
                return back()->withErrors(['template_id' => 'Templat ini khusus paket berbayar. Silakan pilih templat Gratis atau naikkan paket.']);
            }
        }

        if (($validated['theme_palette'] ?? null) === 'custom' && ! $planLimits->canUseCustomColor($invitation->user)) {
            return back()->withErrors(['theme_palette' => 'Warna kustom tersedia pada paket Elegan atau Eksklusif.']);
        }

        if (isset($validated['events']) && ! $planLimits->canSaveEvents($invitation->user, $validated['events'])) {
            $maxEvents = (int) $planLimits->limits($invitation->user)['max_events'];
            return back()->withErrors(['events' => "Paket Anda maksimal mendukung {$maxEvents} acara."]);
        }

        if (($validated['music_enabled'] ?? false) && ! $planLimits->canUseMusic($invitation->user)) {
            return back()->withErrors(['music_enabled' => 'Musik latar tersedia pada paket Elegan atau Eksklusif.']);
        }

        $invitation->update($validated);
        $invitation->load('template');

        if ($request->expectsJson()) {
            return response()->json([
                'message' => 'Tersimpan',
                'invitation' => $invitation,
                'saved_at' => now()->toIso8601String(),
            ]);
        }

        return back()->with('success', 'Perubahan undangan berhasil disimpan.');
    }

    public function checkSlug(Request $request, Invitation $invitation): JsonResponse
    {
        Gate::authorize('update', $invitation);

        $raw = (string) $request->query('slug', '');
        $normalized = Str::slug($raw);

        if (strlen($normalized) < 3) {
            return response()->json([
                'available' => false,
                'normalized' => $normalized,
                'message' => 'Alamat link minimal 3 karakter.',
            ]);
        }

        $usedByOtherInvitation = Invitation::query()
            ->where('slug', $normalized)
            ->where('id', '!=', $invitation->id)
            ->exists();

        $usedInRedirect = SlugRedirect::query()
            ->where('old_slug', $normalized)
            ->where('invitation_id', '!=', $invitation->id)
            ->exists();

        $available = ! $usedByOtherInvitation && ! $usedInRedirect;

        return response()->json([
            'available' => $available,
            'normalized' => $normalized,
            'message' => $available ? 'Alamat link tersedia.' : 'Alamat link sudah dipakai.',
        ]);
    }

    public function toggleStatus(Invitation $invitation, PlanLimitService $planLimits): RedirectResponse
    {
        Gate::authorize('update', $invitation);

        $isPublishing = $invitation->status !== Invitation::STATUS_PUBLISHED;

        if ($isPublishing) {
            $invitation->loadMissing(['template', 'user']);
            if ($invitation->template && ! $planLimits->canUseTemplate($invitation->user, $invitation->template)) {
                return back()->withErrors(['status' => 'Templat undangan ini khusus paket berbayar. Silakan naikkan paket sebelum menerbitkan.']);
            }
        }

        if ($isPublishing && $invitation->client_review_token && $invitation->client_approval_status !== 'approved') {
            return back()->withErrors([
                'status' => 'Tunggu persetujuan klien sebelum menayangkan undangan ini.',
            ]);
        }

        $invitation->update([
            'status' => $isPublishing ? Invitation::STATUS_PUBLISHED : Invitation::STATUS_DRAFT,
            'published_at' => $isPublishing ? ($invitation->published_at ?? now()) : $invitation->published_at,
        ]);

        $label = $isPublishing ? 'Sudah Tayang' : 'Belum Tayang (Draft)';

        return back()->with('success', "Status undangan diubah menjadi {$label}.");
    }

    public function destroy(Invitation $invitation, InvitationMediaService $mediaService): RedirectResponse
    {
        Gate::authorize('delete', $invitation);

        $title = "{$invitation->groom_nickname} & {$invitation->bride_nickname}";
        $invitationId = $invitation->id;
        $invitation->delete();

        $mediaService->deleteInvitationMedia($invitationId);

        return back()->with('success', "Undangan \"{$title}\" berhasil dihapus.");
    }
}

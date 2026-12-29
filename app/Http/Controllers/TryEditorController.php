<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Invitation;
use App\Models\MusicTrack;
use App\Models\Template;
use App\Services\PlanLimitService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TryEditorController extends Controller
{
    public function show(): Response
    {
        $templates = Template::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->get();

        $musicTracks = MusicTrack::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->get();

        return Inertia::render('invitations/try', [
            'templates' => $templates,
            'musicTracks' => $musicTracks,
            'defaultInvitation' => array_merge(Invitation::defaultContentAttributes(), [
                'id' => 0,
                'user_id' => 0,
                'template_id' => $templates->first()?->id ?? 1,
                'slug' => 'contoh-undangan',
                'published_at' => null,
                'groom_photo' => null,
                'bride_photo' => null,
                'cover_photo' => null,
                'music_path' => null,
                'music_title' => null,
                'qris_path' => null,
            ]),
        ]);
    }

    public function importDraft(Request $request, PlanLimitService $planLimits): JsonResponse
    {
        $validated = $request->validate([
            'template_id' => ['nullable', 'integer', 'exists:templates,id'],
            'event_type' => ['nullable', Rule::in(array_keys(Invitation::EVENT_TYPES))],
            'theme_palette' => ['nullable', 'string', 'max:50'],
            'custom_accent_color' => ['nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'custom_background_color' => ['nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'theme_font' => ['nullable', 'string', 'max:50'],
            'sections_visibility' => ['nullable', 'array'],
            'groom_name' => ['nullable', 'string', 'max:120'],
            'groom_nickname' => ['nullable', 'string', 'max:60'],
            'groom_parents' => ['nullable', 'string', 'max:255'],
            'bride_name' => ['nullable', 'string', 'max:120'],
            'bride_nickname' => ['nullable', 'string', 'max:60'],
            'bride_parents' => ['nullable', 'string', 'max:255'],
            'opening_greeting' => ['nullable', 'string', 'max:1500'],
            'quote' => ['nullable', 'string', 'max:1000'],
            'closing_text' => ['nullable', 'string', 'max:1000'],
            'events' => ['nullable', 'array', 'min:1', 'max:3'],
            'events.*.id' => ['nullable', 'string', 'max:40'],
            'events.*.title' => ['nullable', 'string', 'max:80'],
            'events.*.date' => ['nullable', 'date'],
            'events.*.start_time' => ['nullable', 'string', 'max:10'],
            'events.*.end_time' => ['nullable', 'string', 'max:10'],
            'events.*.timezone' => ['nullable', Rule::in(['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'])],
            'events.*.venue_name' => ['nullable', 'string', 'max:120'],
            'events.*.address' => ['nullable', 'string', 'max:300'],
            'events.*.maps_url' => ['nullable', 'string', 'max:500'],
            'gift_accounts' => ['nullable', 'array'],
            'gift_address' => ['nullable', 'string', 'max:500'],
            'music_enabled' => ['nullable', 'boolean'],
            'music_path' => ['nullable', 'string', 'max:255'],
            'music_title' => ['nullable', 'string', 'max:160'],
        ]);

        $eventType = $validated['event_type'] ?? Invitation::EVENT_WEDDING;
        $defaults = Invitation::defaultContentForEventType($eventType);
        $templateId = $validated['template_id'] ?? Template::where('is_active', true)->value('id');

        $groomNick = trim((string) ($validated['groom_nickname'] ?? $defaults['groom_nickname'])) ?: $defaults['groom_nickname'];
        $brideNick = trim((string) ($validated['bride_nickname'] ?? $defaults['bride_nickname'])) ?: $defaults['bride_nickname'];

        // Only permit active library tracks from draft import (uploads require login).
        $musicPath = $validated['music_path'] ?? null;
        $libraryTrack = $musicPath
            ? MusicTrack::query()->where('path', $musicPath)->where('is_active', true)->first()
            : null;
        if (! $libraryTrack) {
            $musicPath = null;
        }

        if (! $planLimits->canCreateInvitation($request->user())) {
            throw \Illuminate\Validation\ValidationException::withMessages([
                'draft' => 'Batas jumlah undangan pada paket Anda sudah tercapai.',
            ]);
        }

        $template = $templateId ? Template::find($templateId) : null;
        if ($template && ! $planLimits->canUseTemplate($request->user(), $template)) {
            throw \Illuminate\Validation\ValidationException::withMessages([
                'template_id' => 'Templat ini khusus paket berbayar.',
            ]);
        }

        $invitation = Invitation::create(array_merge($defaults, array_filter([
            'user_id' => $request->user()->id,
            'template_id' => $templateId,
            'event_type' => $eventType,
            'slug' => Invitation::generateUniqueSlug("{$groomNick}-{$brideNick}"),
            'status' => Invitation::STATUS_DRAFT,
            'theme_palette' => $validated['theme_palette'] ?? null,
            'custom_accent_color' => $validated['custom_accent_color'] ?? null,
            'custom_background_color' => $validated['custom_background_color'] ?? null,
            'theme_font' => $validated['theme_font'] ?? null,
            'sections_visibility' => $validated['sections_visibility'] ?? null,
            'groom_name' => $validated['groom_name'] ?? null,
            'groom_nickname' => $groomNick,
            'groom_parents' => $validated['groom_parents'] ?? null,
            'bride_name' => $validated['bride_name'] ?? null,
            'bride_nickname' => $brideNick,
            'bride_parents' => $validated['bride_parents'] ?? null,
            'opening_greeting' => $validated['opening_greeting'] ?? null,
            'quote' => $validated['quote'] ?? null,
            'closing_text' => $validated['closing_text'] ?? null,
            'events' => $validated['events'] ?? null,
            'gift_accounts' => $validated['gift_accounts'] ?? null,
            'gift_address' => $validated['gift_address'] ?? null,
            'music_enabled' => $musicPath ? (bool) ($validated['music_enabled'] ?? true) : false,
            'music_path' => $musicPath,
            'music_title' => $musicPath ? $libraryTrack->title : null,
        ], static fn ($value): bool => $value !== null)));

        return response()->json([
            'invitation' => $invitation,
            'redirect_url' => route('invitations.edit', $invitation),
            'message' => 'Draft dari browser berhasil dipindahkan ke akun Anda!',
        ], 201);
    }
}

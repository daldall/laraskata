<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\UploadInvitationAudioRequest;
use App\Http\Requests\UploadInvitationImageRequest;
use App\Models\Invitation;
use App\Services\InvitationMediaService;
use App\Services\PlanLimitService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class InvitationMediaController extends Controller
{
    public function uploadImage(
        UploadInvitationImageRequest $request,
        Invitation $invitation,
        InvitationMediaService $mediaService,
        PlanLimitService $planLimits,
    ): JsonResponse {
        $type = (string) $request->validated('type');
        $file = $request->file('file');

        if ($type === 'gallery') {
            if (! $planLimits->canUploadGalleryPhoto($invitation)) {
                $max = (int) $planLimits->limits($invitation->user)['max_gallery_photos'];
                return response()->json(['message' => "Galeri maksimal {$max} foto pada paket Anda."], 422);
            }

            $gallery = $invitation->gallery ?? [];
            $url = $mediaService->storeImage($file, $invitation->id, 'gallery', false);
            $gallery[] = $url;
            $invitation->update(['gallery' => array_values($gallery)]);

            return response()->json([
                'url' => $url,
                'gallery' => $invitation->fresh()->gallery,
                'message' => 'Foto galeri berhasil diunggah.',
            ]);
        }

        $folderMap = [
            'groom_photo' => 'couple',
            'bride_photo' => 'couple',
            'cover_photo' => 'cover',
            'qris_path' => 'qris',
        ];

        $oldUrl = $invitation->{$type};
        $generateOgCopy = $type === 'cover_photo';
        $url = $mediaService->storeImage($file, $invitation->id, $folderMap[$type], $generateOgCopy);

        $invitation->update([$type => $url]);
        $mediaService->deleteByPublicUrl($oldUrl);

        return response()->json([
            'type' => $type,
            'url' => $url,
            'message' => 'Foto berhasil diunggah.',
        ]);
    }

    public function deleteImage(
        Request $request,
        Invitation $invitation,
        InvitationMediaService $mediaService,
    ): JsonResponse {
        Gate::authorize('uploadMedia', $invitation);

        $validated = $request->validate([
            'type' => ['required', Rule::in(['groom_photo', 'bride_photo', 'cover_photo', 'gallery', 'qris_path'])],
            'url' => ['nullable', 'string'],
        ]);

        $type = $validated['type'];

        if ($type === 'gallery') {
            $targetUrl = (string) ($validated['url'] ?? '');
            $gallery = array_values(array_filter(
                $invitation->gallery ?? [],
                fn (string $item): bool => $item !== $targetUrl,
            ));

            $invitation->update(['gallery' => $gallery]);
            $mediaService->deleteByPublicUrl($targetUrl);

            return response()->json([
                'gallery' => $gallery,
                'message' => 'Foto galeri berhasil dihapus.',
            ]);
        }

        $oldUrl = $invitation->{$type};
        $invitation->update([$type => null]);
        $mediaService->deleteByPublicUrl($oldUrl);

        if ($type === 'cover_photo') {
            $mediaService->deleteOgCopy($invitation->id);
        }

        return response()->json([
            'type' => $type,
            'message' => 'Foto berhasil dihapus.',
        ]);
    }

    public function uploadAudio(
        UploadInvitationAudioRequest $request,
        Invitation $invitation,
        InvitationMediaService $mediaService,
        PlanLimitService $planLimits,
    ): JsonResponse {
        if (! $planLimits->canUseMusic($invitation->user)) {
            return response()->json(['message' => 'Musik latar membutuhkan paket Elegan atau Eksklusif.'], 422);
        }

        $file = $request->file('file');
        $oldAudio = $invitation->music_path;

        $url = $mediaService->storeAudio($file, $invitation->id);
        $title = trim((string) $request->input('music_title', ''));
        if ($title === '') {
            $title = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
        }

        $invitation->update([
            'music_path' => $url,
            'music_title' => $title,
            'music_enabled' => true,
        ]);

        $mediaService->deleteByPublicUrl($oldAudio);

        return response()->json([
            'music_path' => $url,
            'music_title' => $title,
            'music_enabled' => true,
            'message' => 'Musik latar MP3 berhasil diunggah.',
        ]);
    }

    public function deleteAudio(
        Invitation $invitation,
        InvitationMediaService $mediaService,
    ): JsonResponse {
        Gate::authorize('uploadMedia', $invitation);

        $oldAudio = $invitation->music_path;
        $invitation->update([
            'music_path' => null,
            'music_title' => null,
            'music_enabled' => false,
        ]);

        $mediaService->deleteByPublicUrl($oldAudio);

        return response()->json([
            'music_path' => null,
            'music_title' => null,
            'music_enabled' => false,
            'message' => 'Musik latar berhasil dihapus.',
        ]);
    }

    public function selectLibraryTrack(
        Request $request,
        Invitation $invitation,
        InvitationMediaService $mediaService,
        PlanLimitService $planLimits,
    ): JsonResponse {
        Gate::authorize('uploadMedia', $invitation);

        if (! $planLimits->canUseMusic($invitation->user)) {
            return response()->json(['message' => 'Musik latar membutuhkan paket Elegan atau Eksklusif.'], 422);
        }

        $validated = $request->validate([
            'music_track_id' => ['required', 'integer', 'exists:music_tracks,id'],
        ]);

        $track = \App\Models\MusicTrack::query()
            ->where('id', $validated['music_track_id'])
            ->where('is_active', true)
            ->firstOrFail();

        $oldAudio = $invitation->music_path;

        $invitation->update([
            'music_path' => $track->path,
            'music_title' => $track->title,
            'music_enabled' => true,
        ]);

        // Safe delete: skips built-in library files automatically
        $mediaService->deleteByPublicUrl($oldAudio);

        return response()->json([
            'music_path' => $track->path,
            'music_title' => $track->title,
            'music_enabled' => true,
            'message' => "Lagu \"{$track->title}\" berhasil dipilih dari pustaka.",
        ]);
    }
}

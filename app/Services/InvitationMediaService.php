<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Format;
use Intervention\Image\Laravel\Facades\Image;

class InvitationMediaService
{
    public function storeImage(UploadedFile $file, int $invitationId, string $folder, bool $generateOgCopy = false): string
    {
        $disk = Storage::disk('public');
        $image = Image::decodePath($file->getRealPath())
            ->orient()
            ->scaleDown(width: 2000, height: 2000);

        $filename = Str::uuid()->toString().'.webp';
        $relativePath = "invitations/{$invitationId}/{$folder}/{$filename}";

        $disk->put($relativePath, $image->encodeUsingFormat(Format::WEBP, quality: 85)->toString());

        if ($generateOgCopy) {
            $this->generateOgImage($file, $invitationId);
        }

        return $disk->url($relativePath);
    }

    public function generateOgImage(UploadedFile $file, int $invitationId): string
    {
        $disk = Storage::disk('public');
        $ogImage = Image::decodePath($file->getRealPath())
            ->orient()
            ->scaleDown(width: 1200, height: 630);

        $bytes = '';
        foreach ([85, 72, 58, 45, 35] as $quality) {
            $bytes = $ogImage->encodeUsingFormat(Format::JPEG, quality: $quality)->toString();
            if (strlen($bytes) <= 300 * 1024) {
                break;
            }
        }

        $relativePath = "invitations/{$invitationId}/og-cover.jpg";
        $disk->put($relativePath, $bytes);

        return $disk->url($relativePath);
    }

    public function storeAudio(UploadedFile $file, int $invitationId): string
    {
        $disk = Storage::disk('public');
        $filename = Str::uuid()->toString().'.mp3';
        $relativePath = "invitations/{$invitationId}/music/{$filename}";

        $disk->putFileAs("invitations/{$invitationId}/music", $file, $filename);

        return $disk->url($relativePath);
    }

    public function deleteByPublicUrl(?string $publicUrl): void
    {
        if (! $publicUrl) {
            return;
        }

        $path = parse_url($publicUrl, PHP_URL_PATH);
        if (! is_string($path)) {
            return;
        }

        // Never delete licensed built-in library tracks
        if (str_contains($path, '/audio/library/') || str_contains($path, '/music-library/')) {
            return;
        }

        $prefix = '/storage/';
        if (str_starts_with($path, $prefix)) {
            $relativePath = substr($path, strlen($prefix));
            if ($relativePath !== '' && Storage::disk('public')->exists($relativePath)) {
                Storage::disk('public')->delete($relativePath);
            }
        }
    }

    public function deleteOgCopy(int $invitationId): void
    {
        $relativePath = "invitations/{$invitationId}/og-cover.jpg";
        if (Storage::disk('public')->exists($relativePath)) {
            Storage::disk('public')->delete($relativePath);
        }
    }

    public function deleteInvitationMedia(int $invitationId): void
    {
        $directory = "invitations/{$invitationId}";
        if (Storage::disk('public')->exists($directory)) {
            Storage::disk('public')->deleteDirectory($directory);
        }
    }
}

<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Invitation;
use App\Models\Plan;
use App\Models\Template;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class PlanLimitService
{
    public function activePlan(User $user): Plan
    {
        $plan = $user->plan()->where('is_active', true)->first();

        if ($plan && $user->plan_expires_at && $user->plan_expires_at->isPast()) {
            $plan = null;
        }

        if (! $plan) {
            $plan = Plan::where('slug', 'gratis')->where('is_active', true)->first();
        }

        if (! $plan) {
            return new Plan([
                'slug' => 'gratis',
                'name' => 'Gratis',
                'price' => 0,
                'duration_days' => 14,
                'limits' => $this->defaultGratisLimits(),
                'is_featured' => false,
                'is_active' => true,
                'sort_order' => 1,
            ]);
        }

        return $plan;
    }

    public function limits(User $user): array
    {
        $limits = $this->activePlan($user)->limits;

        return array_merge($this->defaultGratisLimits(), is_array($limits) ? $limits : []);
    }

    public function canCreateInvitation(User $user): bool
    {
        return $user->invitations()->count() < (int) $this->limits($user)['max_invitations'];
    }

    public function canUploadGalleryPhoto(Invitation $invitation): bool
    {
        $gallery = is_array($invitation->gallery) ? $invitation->gallery : [];

        return count($gallery) < (int) $this->limits($invitation->user)['max_gallery_photos'];
    }

    public function canSaveEvents(User $user, array $events): bool
    {
        return count($events) <= (int) $this->limits($user)['max_events'];
    }

    public function canUseMusic(User $user): bool
    {
        return (bool) $this->limits($user)['allow_music'];
    }

    public function canExportPdf(User $user): bool
    {
        return (bool) $this->limits($user)['allow_pdf_export'];
    }

    public function canUseCustomColor(User $user): bool
    {
        return (bool) $this->limits($user)['allow_custom_color'];
    }

    public function canUseTemplate(User $user, Template $template): bool
    {
        if (($template->tier ?? 'free') !== 'pro') {
            return true;
        }

        return (bool) $this->limits($user)['allow_pro_templates'];
    }

    public function showWatermark(User $user): bool
    {
        return (bool) $this->limits($user)['show_watermark'];
    }

    public function throwIfExceedInvitationLimit(User $user): void
    {
        if (! $this->canCreateInvitation($user)) {
            throw ValidationException::withMessages([
                'template_id' => 'Batas jumlah undangan pada paket Anda sudah tercapai. Silakan naikkan paket.',
            ]);
        }
    }

    public function summary(User $user): array
    {
        $plan = $this->activePlan($user);

        return [
            'plan' => $plan->only(['id', 'slug', 'name', 'tagline', 'price', 'duration_days', 'is_featured']),
            'limits' => $this->limits($user),
        ];
    }

    private function defaultGratisLimits(): array
    {
        return [
            'max_invitations' => 1,
            'max_gallery_photos' => 2,
            'max_events' => 2,
            'allow_music' => false,
            'allow_pdf_export' => false,
            'allow_custom_color' => false,
            'allow_qris_gift' => true,
            'allow_pro_templates' => false,
            'show_watermark' => true,
        ];
    }
}

<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Invitation;
use App\Models\InvitationCollaborator;
use App\Models\User;

class InvitationPolicy
{
    public function view(User $user, Invitation $invitation): bool
    {
        return $invitation->roleForUser($user) !== null;
    }

    public function update(User $user, Invitation $invitation): bool
    {
        return in_array($invitation->roleForUser($user), ['owner', InvitationCollaborator::ROLE_EDITOR], true);
    }

    public function delete(User $user, Invitation $invitation): bool
    {
        return $invitation->user_id === $user->id;
    }

    public function manageCollaborators(User $user, Invitation $invitation): bool
    {
        return $invitation->user_id === $user->id
            && ($invitation->user?->canUseProFeatures() ?? false);
    }

    public function manageGuests(User $user, Invitation $invitation): bool
    {
        return in_array(
            $invitation->roleForUser($user),
            ['owner', InvitationCollaborator::ROLE_EDITOR, InvitationCollaborator::ROLE_PANITIA],
            true,
        );
    }

    public function checkIn(User $user, Invitation $invitation): bool
    {
        return ($invitation->user?->canUseProFeatures() ?? false)
            && in_array(
                $invitation->roleForUser($user),
                ['owner', InvitationCollaborator::ROLE_EDITOR, InvitationCollaborator::ROLE_PANITIA],
                true,
            );
    }

    public function managePostEvent(User $user, Invitation $invitation): bool
    {
        return ($invitation->user?->canUseProFeatures() ?? false)
            && in_array($invitation->roleForUser($user), ['owner', InvitationCollaborator::ROLE_EDITOR], true);
    }

    public function uploadMedia(User $user, Invitation $invitation): bool
    {
        return in_array($invitation->roleForUser($user), ['owner', InvitationCollaborator::ROLE_EDITOR], true);
    }

    public function downloadPdf(User $user, Invitation $invitation): bool
    {
        return $invitation->roleForUser($user) !== null;
    }

    public function useVendorFeatures(User $user, Invitation $invitation): bool
    {
        return $invitation->user_id === $user->id
            && ($invitation->user?->isVendor() ?? false);
    }
}

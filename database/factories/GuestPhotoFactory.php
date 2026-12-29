<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\GuestPhoto;
use App\Models\Invitation;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<GuestPhoto>
 */
class GuestPhotoFactory extends Factory
{
    protected $model = GuestPhoto::class;

    public function definition(): array
    {
        return [
            'invitation_id' => Invitation::factory(),
            'guest_id' => null,
            'uploader_name' => fake()->name(),
            'caption' => fake()->sentence(6),
            'path' => '/storage/invitations/1/guest-photos/sample.webp',
            'is_approved' => false,
        ];
    }
}

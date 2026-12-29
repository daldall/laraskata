<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Invitation;
use App\Models\Rsvp;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Rsvp>
 */
class RsvpFactory extends Factory
{
    protected $model = Rsvp::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $status = fake()->randomElement([Rsvp::STATUS_HADIR, Rsvp::STATUS_TIDAK_HADIR, Rsvp::STATUS_RAGU]);

        return [
            'invitation_id' => Invitation::factory(),
            'guest_id' => null,
            'guest_name' => fake()->name(),
            'status' => $status,
            'guest_count' => $status === Rsvp::STATUS_TIDAK_HADIR ? 1 : fake()->numberBetween(1, 3),
            'message' => fake()->randomElement([
                'Selamat menempuh hidup baru! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.',
                'Turut berbahagia atas pernikahan kalian berdua. Sampai jumpa di hari bahagia!',
                'Doa terbaik untuk langkah baru kalian bersama.',
            ]),
            'is_hidden' => false,
        ];
    }
}

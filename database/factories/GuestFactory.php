<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Guest;
use App\Models\Invitation;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Guest>
 */
class GuestFactory extends Factory
{
    protected $model = Guest::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'invitation_id' => Invitation::factory(),
            'name' => fake()->name(),
            'phone' => '62812'.fake()->numerify('########'),
            'group_name' => fake()->randomElement(['Keluarga', 'Teman Kuliah', 'Rekan Kerja', null]),
            'session_label' => fake()->randomElement(['Sesi 1 (11.00 - 12.30 WIB)', 'Sesi 2 (12.30 - 14.00 WIB)', null]),
            'token' => Str::lower(Str::random(12)),
            'sent_at' => null,
            'opened_at' => null,
            'checked_in_at' => null,
        ];
    }
}

<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Invitation;
use App\Models\Template;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Invitation>
 */
class InvitationFactory extends Factory
{
    protected $model = Invitation::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $groomNickname = fake()->firstNameMale();
        $brideNickname = fake()->firstNameFemale();
        $defaults = Invitation::defaultContentAttributes();

        return array_merge($defaults, [
            'user_id' => User::factory(),
            'template_id' => Template::factory(),
            'slug' => Str::slug("{$groomNickname}-{$brideNickname}-".Str::random(5)),
            'groom_name' => "{$groomNickname} Pratama",
            'groom_nickname' => $groomNickname,
            'bride_name' => "{$brideNickname} Kusuma",
            'bride_nickname' => $brideNickname,
        ]);
    }

    public function published(): static
    {
        return $this->state(fn (): array => [
            'status' => Invitation::STATUS_PUBLISHED,
            'published_at' => now(),
        ]);
    }
}

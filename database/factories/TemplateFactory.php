<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Template;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Template>
 */
class TemplateFactory extends Factory
{
    protected $model = Template::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->words(2, true);
        $slug = Str::slug($name);

        return [
            'slug' => $slug,
            'name' => Str::title($name),
            'category' => fake()->randomElement(['Klasik & Editorial', 'Organik & Floral', 'Modern & Minimalis', 'Adat & Warisan']),
            'description' => fake()->sentence(12),
            'component_key' => 'editorial-serif',
            'thumbnail_url' => null,
            'default_palette' => 'ivory-classic',
            'default_font' => 'editorial-serif',
            'is_active' => true,
        ];
    }
}

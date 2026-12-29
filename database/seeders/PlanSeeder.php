<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Plan;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class PlanSeeder extends Seeder
{
    public function run(): void
    {
        $plans = [
            [
                'slug' => 'gratis',
                'name' => 'Gratis',
                'tagline' => 'Mulai membuat undangan sederhana.',
                'price' => 0,
                'duration_days' => 14,
                'limits' => [
                    'max_invitations' => 1,
                    'max_gallery_photos' => 2,
                    'max_events' => 2,
                    'allow_music' => false,
                    'allow_pdf_export' => false,
                    'allow_custom_color' => false,
                    'allow_qris_gift' => true,
                    'allow_pro_templates' => false,
                    'show_watermark' => true,
                ],
                'is_featured' => false,
                'is_active' => true,
                'sort_order' => 1,
            ],
            [
                'slug' => 'elegan',
                'name' => 'Elegan',
                'tagline' => 'Lebih personal untuk hari istimewa.',
                'price' => 79000,
                'duration_days' => 180,
                'limits' => [
                    'max_invitations' => 1,
                    'max_gallery_photos' => 6,
                    'max_events' => 3,
                    'allow_music' => true,
                    'allow_pdf_export' => true,
                    'allow_custom_color' => true,
                    'allow_qris_gift' => true,
                    'allow_pro_templates' => true,
                    'show_watermark' => false,
                ],
                'is_featured' => true,
                'is_active' => true,
                'sort_order' => 2,
            ],
            [
                'slug' => 'eksklusif',
                'name' => 'Eksklusif',
                'tagline' => 'Untuk keluarga dan banyak acara.',
                'price' => 149000,
                'duration_days' => null,
                'limits' => [
                    'max_invitations' => 3,
                    'max_gallery_photos' => 12,
                    'max_events' => 3,
                    'allow_music' => true,
                    'allow_pdf_export' => true,
                    'allow_custom_color' => true,
                    'allow_qris_gift' => true,
                    'allow_pro_templates' => true,
                    'show_watermark' => false,
                ],
                'is_featured' => false,
                'is_active' => true,
                'sort_order' => 3,
            ],
        ];

        foreach ($plans as $plan) {
            Plan::updateOrCreate(['slug' => $plan['slug']], $plan);
        }

        $gratis = Plan::where('slug', 'gratis')->firstOrFail();
        $eksklusif = Plan::where('slug', 'eksklusif')->firstOrFail();
        $admin = User::updateOrCreate(
            ['email' => 'admin@laraskata.test'],
            [
                'name' => 'Administrator LarasKata',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'role' => 'admin',
                'plan_id' => $eksklusif->id,
                'plan_expires_at' => null,
                'plan' => 'vendor',
            ],
        );
        $admin->forceFill(['role' => 'admin', 'plan_id' => $eksklusif->id, 'plan_expires_at' => null])->save();

        User::query()
            ->whereNull('plan_id')
            ->update(['plan_id' => $gratis->id]);
    }
}

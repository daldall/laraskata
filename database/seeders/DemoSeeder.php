<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Guest;
use App\Models\Invitation;
use App\Models\InvitationCollaborator;
use App\Models\Rsvp;
use App\Models\Template;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->environment('production')) {
            return;
        }

        $eleganPlan = \App\Models\Plan::where('slug', 'elegan')->first();
        $eksklusifPlan = \App\Models\Plan::where('slug', 'eksklusif')->first();

        $user = User::updateOrCreate(
            ['email' => 'demo@laraskata.com'],
            [
                'name' => 'Rizky & Nadia',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'plan' => 'pro',
                'plan_id' => $eleganPlan?->id,
                'plan_expires_at' => $eleganPlan?->duration_days ? now()->addDays($eleganPlan->duration_days) : null,
            ],
        );

        // Demo WO / Vendor account for testing multi-client duplication & approval flow
        $vendorUser = User::updateOrCreate(
            ['email' => 'vendor@laraskata.com'],
            [
                'name' => 'Studio Laras WO',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'plan' => 'vendor',
                'plan_id' => $eksklusifPlan?->id,
                'plan_expires_at' => null,
            ],
        );

        $editorialTemplate = Template::where('slug', 'editorial-serif')->firstOrFail();
        $botanicalTemplate = Template::where('slug', 'botanical-sage')->firstOrFail();

        $publishedInvitation = Invitation::updateOrCreate(
            ['slug' => 'rizky-nadia'],
            array_merge(Invitation::defaultContentAttributes(), [
                'user_id' => $user->id,
                'template_id' => $editorialTemplate->id,
                'status' => Invitation::STATUS_PUBLISHED,
                'published_at' => now()->subDays(2),
                'theme_palette' => 'template_default',
                'theme_font' => 'template_default',
                'music_title' => 'LarasKata — Melodi Senja (Opsional)',
            ]),
        );

        Invitation::updateOrCreate(
            ['slug' => 'bagas-laras'],
            array_merge(Invitation::defaultContentAttributes(), [
                'user_id' => $user->id,
                'template_id' => $botanicalTemplate->id,
                'status' => Invitation::STATUS_DRAFT,
                'published_at' => null,
                'theme_palette' => 'sage-garden',
                'theme_font' => 'romantic-script',
                'groom_name' => 'Bagas Prakoso, M.Kom.',
                'groom_nickname' => 'Bagas',
                'groom_parents' => 'Putra bungsu dari Bapak Agus Santoso & Ibu Endang Wahyuni',
                'bride_name' => 'Larasati Ningrum, S.Psi.',
                'bride_nickname' => 'Laras',
                'bride_parents' => 'Putri pertama dari Bapak Budi Raharjo & Ibu Sri Mulyani',
                'opening_greeting' => 'Dengan penuh rasa syukur atas rahmat Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami.',
                'quote' => '“Cinta bukanlah saling menatap satu sama lain, melainkan melihat bersama ke satu arah yang sama.”',
                'events' => [
                    [
                        'id' => 'pemberkatan',
                        'title' => 'Akad & Pemberkatan',
                        'date' => now()->addMonths(3)->format('Y-m-d'),
                        'start_time' => '09:00',
                        'end_time' => '10:30',
                        'timezone' => 'Asia/Jakarta',
                        'venue_name' => 'Pendopo Taman Sari',
                        'address' => 'Jl. Ciumbuleuit No. 88, Bandung, Jawa Barat',
                        'maps_url' => 'https://maps.google.com/?q=Ciumbuleuit+Bandung',
                    ],
                    [
                        'id' => 'resepsi',
                        'title' => 'Syukuran & Ramah Tamah',
                        'date' => now()->addMonths(3)->format('Y-m-d'),
                        'start_time' => '11:30',
                        'end_time' => '14:30',
                        'timezone' => 'Asia/Jakarta',
                        'venue_name' => 'Glasshouse Garden Bandung',
                        'address' => 'Jl. Dago Pakar Barat No. 12, Bandung, Jawa Barat',
                        'maps_url' => 'https://maps.google.com/?q=Dago+Pakar+Bandung',
                    ],
                ],
                'gift_accounts' => [
                    [
                        'bank' => 'Mandiri',
                        'account_number' => '1310012345678',
                        'account_name' => 'Bagas Prakoso',
                    ],
                ],
            ]),
        );

        if ($publishedInvitation->guests()->count() === 0) {
            $sampleGuests = [
                [
                    'name' => 'Bapak Arifin & Ibu Sari',
                    'phone' => '6281234567801',
                    'group_name' => 'Keluarga Besar',
                    'session_label' => 'Sesi 1 (11.00 – 12.30 WIB)',
                    'sent_at' => now()->subDays(2),
                    'opened_at' => now()->subDay(),
                ],
                [
                    'name' => 'Dimas Mahendra',
                    'phone' => '6281234567802',
                    'group_name' => 'Teman Kuliah',
                    'session_label' => 'Sesi 2 (12.30 – 14.00 WIB)',
                    'sent_at' => now()->subDay(),
                    'opened_at' => now()->subHours(6),
                ],
                [
                    'name' => 'Sinta Maharani',
                    'phone' => '6281234567803',
                    'group_name' => 'Rekan Kerja',
                    'session_label' => 'Sesi 2 (12.30 – 14.00 WIB)',
                    'sent_at' => now()->subHours(10),
                    'opened_at' => null,
                ],
                [
                    'name' => 'Keluarga Bapak Kurniawan',
                    'phone' => '6281234567804',
                    'group_name' => 'Tetangga',
                    'session_label' => 'Sesi 1 (11.00 – 12.30 WIB)',
                    'sent_at' => null,
                    'opened_at' => null,
                ],
            ];

            foreach ($sampleGuests as $index => $guestData) {
                $guest = $publishedInvitation->guests()->create($guestData);

                if ($index === 0) {
                    Rsvp::create([
                        'invitation_id' => $publishedInvitation->id,
                        'guest_id' => $guest->id,
                        'guest_name' => $guest->name,
                        'status' => Rsvp::STATUS_HADIR,
                        'guest_count' => 2,
                        'message' => 'InsyaAllah kami sekeluarga hadir. Semoga Rizky dan Nadia menjadi keluarga yang sakinah, mawaddah, warahmah.',
                    ]);
                } elseif ($index === 1) {
                    Rsvp::create([
                        'invitation_id' => $publishedInvitation->id,
                        'guest_id' => $guest->id,
                        'guest_name' => $guest->name,
                        'status' => Rsvp::STATUS_HADIR,
                        'guest_count' => 1,
                        'message' => 'Selamat ya Rizky & Nadia! Siap hadir di sesi kedua bersama teman-teman kampus.',
                    ]);
                }
            }

            Rsvp::create([
                'invitation_id' => $publishedInvitation->id,
                'guest_id' => null,
                'guest_name' => 'Nabila & Reza',
                'status' => Rsvp::STATUS_RAGU,
                'guest_count' => 2,
                'message' => 'Selamat menempuh hidup baru! Kami usahakan hadir di resepsi.',
            ]);
        }

        // Demo collaborator account for testing check-in & guest management roles
        $panitia = User::firstOrCreate(
            ['email' => 'panitia@laraskata.com'],
            [
                'name' => 'Panitia Penerima Tamu',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
            ],
        );

        InvitationCollaborator::firstOrCreate(
            [
                'invitation_id' => $publishedInvitation->id,
                'user_id' => $panitia->id,
            ],
            [
                'role' => InvitationCollaborator::ROLE_PANITIA,
            ],
        );

        // Seed a non-wedding sample invitation for the WO / Vendor account
        $modernTemplate = Template::where('slug', 'modern-monochrome')->first();
        if ($modernTemplate) {
            Invitation::updateOrCreate(
                ['slug' => 'aqiqah-rayyan'],
                array_merge(Invitation::defaultContentForEventType(Invitation::EVENT_AQIQAH), [
                    'user_id' => $vendorUser->id,
                    'template_id' => $modernTemplate->id,
                    'status' => Invitation::STATUS_DRAFT,
                    'client_name' => 'Keluarga Pratama',
                    'client_approval_status' => 'pending',
                    'client_review_token' => 'demo-review-rayyan-2026',
                ]),
            );
        }
    }
}

<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\MusicTrack;
use Illuminate\Database\Seeder;

class MusicTrackSeeder extends Seeder
{
    public function run(): void
    {
        $tracks = [
            [
                'title' => 'Senja Akustik (Cmaj7)',
                'artist' => 'LarasKata Audio',
                'path' => '/audio/library/senja-akustik.wav',
                'license_note' => 'Audio contoh LarasKata · status lisensi belum diverifikasi',
                'duration_label' => 'Loop Halus',
            ],
            [
                'title' => 'Taman Pagi (Dmaj7)',
                'artist' => 'LarasKata Audio',
                'path' => '/audio/library/taman-pagi.wav',
                'license_note' => 'Audio contoh LarasKata · status lisensi belum diverifikasi',
                'duration_label' => 'Loop Halus',
            ],
            [
                'title' => 'Surya Hangat (Amaj)',
                'artist' => 'LarasKata Audio',
                'path' => '/audio/library/surya-hangat.wav',
                'license_note' => 'Audio contoh LarasKata · status lisensi belum diverifikasi',
                'duration_label' => 'Loop Halus',
            ],
            [
                'title' => 'Embun Lembut (Fmaj7)',
                'artist' => 'LarasKata Audio',
                'path' => '/audio/library/embun-lembut.wav',
                'license_note' => 'Audio contoh LarasKata · status lisensi belum diverifikasi',
                'duration_label' => 'Loop Halus',
            ],
        ];

        foreach ($tracks as $track) {
            MusicTrack::updateOrCreate(
                ['path' => $track['path']],
                array_merge($track, ['is_active' => true]),
            );
        }
    }
}

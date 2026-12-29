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
            // Romantis
            [
                'title' => 'Snowlit Romance',
                'artist' => 'Pixelshome',
                'path' => '/audio/library/romantis/snowlit-romance.mp3',
                'license_note' => 'Romantis · Pixabay Audio · 2:50',
                'duration_label' => '2:50',
            ],
            [
                'title' => 'Hearts of Romance',
                'artist' => 'OliviaCreation',
                'path' => '/audio/library/romantis/hearts-of-romance.mp3',
                'license_note' => 'Romantis · Pixabay Audio · 1:00',
                'duration_label' => '1:00',
            ],
            [
                'title' => 'Romance Melody',
                'artist' => 'AtlasAudio',
                'path' => '/audio/library/romantis/romance-melody.mp3',
                'license_note' => 'Romantis · Pixabay Audio · 2:33',
                'duration_label' => '2:33',
            ],
            [
                'title' => 'Soft Romance',
                'artist' => 'AtlasAudio',
                'path' => '/audio/library/romantis/soft-romance.mp3',
                'license_note' => 'Romantis · Pixabay Audio · 2:10',
                'duration_label' => '2:10',
            ],

            // Islami
            [
                'title' => 'Arabic Islamic Ambient',
                'artist' => 'Alex Morgan',
                'path' => '/audio/library/islami/arabic-islamic-ambient.mp3',
                'license_note' => 'Islami · Pixabay Audio · 2:47',
                'duration_label' => '2:47',
            ],
            [
                'title' => 'Islamic Serenity',
                'artist' => 'DesiFreeMusic',
                'path' => '/audio/library/islami/islamic-serenity.mp3',
                'license_note' => 'Islami · Pixabay Audio · 2:00',
                'duration_label' => '2:00',
            ],
            [
                'title' => 'Arabic Islamic Reflection',
                'artist' => 'ikoliks_aj',
                'path' => '/audio/library/islami/arabic-islamic-reflection.mp3',
                'license_note' => 'Islami · Pixabay Audio · 1:06',
                'duration_label' => '1:06',
            ],
            [
                'title' => 'Arabic Islamic Breeze',
                'artist' => 'MondaMusic',
                'path' => '/audio/library/islami/arabic-islamic-breeze.mp3',
                'license_note' => 'Islami · Pixabay Audio · 2:22',
                'duration_label' => '2:22',
            ],
            [
                'title' => 'Oud and Night',
                'artist' => 'u_f2xdbvliwl',
                'path' => '/audio/library/islami/oud-and-night.mp3',
                'license_note' => 'Islami · Pixabay Audio · 3:24',
                'duration_label' => '3:24',
            ],

            // Ulang Tahun
            [
                'title' => 'Birthday Joy',
                'artist' => 'AtlasAudio',
                'path' => '/audio/library/ulang-tahun/birthday-joy.mp3',
                'license_note' => 'Ulang Tahun · Pixabay Audio · 1:30',
                'duration_label' => '1:30',
            ],
            [
                'title' => 'Happy Birthday Acoustic',
                'artist' => 'Leberch',
                'path' => '/audio/library/ulang-tahun/happy-birthday-acoustic.mp3',
                'license_note' => 'Ulang Tahun · Pixabay Audio · 1:08',
                'duration_label' => '1:08',
            ],
            [
                'title' => 'Happy Birthday Celebration',
                'artist' => 'The Mountain',
                'path' => '/audio/library/ulang-tahun/happy-birthday-celebration.mp3',
                'license_note' => 'Ulang Tahun · Pixabay Audio · 2:04',
                'duration_label' => '2:04',
            ],
        ];

        $activePaths = array_column($tracks, 'path');

        MusicTrack::query()
            ->whereNotIn('path', $activePaths)
            ->delete();

        foreach ($tracks as $track) {
            MusicTrack::updateOrCreate(
                ['path' => $track['path']],
                array_merge($track, ['is_active' => true]),
            );
        }
    }
}

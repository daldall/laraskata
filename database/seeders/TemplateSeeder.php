<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Template;
use Illuminate\Database\Seeder;

class TemplateSeeder extends Seeder
{
    public function run(): void
    {
        $templates = [
            [
                'slug' => 'editorial-serif',
                'name' => 'Surat Cinta',
                'category' => 'Romantis',
                'description' => 'Surat yang keluar dari amplop bersegel hati, lengkap dengan hati beterbangan.',
                'component_key' => 'editorial-serif',
                'thumbnail_url' => null,
                'default_palette' => 'ivory-classic',
                'default_font' => 'editorial-serif',
                'is_active' => true,
            ],
            [
                'slug' => 'botanical-sage',
                'name' => 'Botanical Sage',
                'category' => 'Organik & Floral',
                'description' => 'Nuansa alam yang tenang dengan hijau sage lembut, bingkai garis ganda, serta ilustrasi botani minimalis.',
                'component_key' => 'botanical-sage',
                'thumbnail_url' => null,
                'default_palette' => 'sage-garden',
                'default_font' => 'romantic-script',
                'is_active' => true,
            ],
            [
                'slug' => 'modern-monochrome',
                'name' => 'Mawar Senja',
                'category' => 'Romantis',
                'description' => 'Karangan mawar berputar, nuansa wine dan rose gold, dengan kelopak berguguran.',
                'component_key' => 'modern-monochrome',
                'thumbnail_url' => null,
                'default_palette' => 'midnight-navy',
                'default_font' => 'modern-clean',
                'is_active' => true,
            ],
            [
                'slug' => 'warm-heritage',
                'name' => 'Warm Heritage',
                'category' => 'Adat & Warisan',
                'description' => 'Menghadirkan kehangatan cokelat soga dan krem gading dengan ornamen geometris halus khas Nusantara.',
                'component_key' => 'warm-heritage',
                'thumbnail_url' => null,
                'default_palette' => 'warm-terracotta',
                'default_font' => 'classic-heritage',
                'is_active' => true,
            ],
            [
                'slug' => 'nur-islami',
                'name' => 'Nur Islami',
                'category' => 'Islami & Religi',
                'description' => 'Lengkung mihrab, bintang delapan, dan basmalah untuk acara bernuansa Islami.',
                'component_key' => 'nur-islami',
                'thumbnail_url' => null,
                'default_palette' => 'sage-garden',
                'default_font' => 'classic-heritage',
                'is_active' => true,
            ],
            [
                'slug' => 'cinematic-portrait',
                'name' => 'Cinematic Portrait',
                'category' => 'Foto & Sinematik',
                'description' => 'Foto sampul penuh ala poster film dengan galeri geser.',
                'component_key' => 'cinematic-portrait',
                'thumbnail_url' => null,
                'default_palette' => 'midnight-navy',
                'default_font' => 'editorial-serif',
                'is_active' => true,
            ],
            [
                'slug' => 'polaroid-album',
                'name' => 'Polaroid Album',
                'category' => 'Santai & Kreatif',
                'description' => 'Album kenangan dengan foto polaroid dan selotip yang hangat.',
                'component_key' => 'polaroid-album',
                'thumbnail_url' => null,
                'default_palette' => 'ivory-classic',
                'default_font' => 'romantic-script',
                'is_active' => true,
            ],
            [
                'slug' => 'boarding-pass',
                'name' => 'Boarding Pass',
                'category' => 'Unik & Tematik',
                'description' => 'Undangan berbentuk tiket pesawat lengkap dengan sobekan dan barcode.',
                'component_key' => 'boarding-pass',
                'thumbnail_url' => null,
                'default_palette' => 'midnight-navy',
                'default_font' => 'modern-clean',
                'is_active' => true,
            ],
            [
                'slug' => 'art-deco',
                'name' => 'Art Deco',
                'category' => 'Mewah & Elegan',
                'description' => 'Kemewahan era 1920-an dengan kipas geometris dan bingkai ganda.',
                'component_key' => 'art-deco',
                'thumbnail_url' => null,
                'default_palette' => 'ivory-classic',
                'default_font' => 'editorial-serif',
                'is_active' => true,
            ],
            [
                'slug' => 'sakura-bloom',
                'name' => 'Sakura Bloom',
                'category' => 'Organik & Floral',
                'description' => 'Kelopak sakura berguguran dengan nama yang muncul huruf demi huruf.',
                'component_key' => 'sakura-bloom',
                'thumbnail_url' => null,
                'default_palette' => 'ivory-classic',
                'default_font' => 'romantic-script',
                'is_active' => true,
            ],
            [
                'slug' => 'starry-night',
                'name' => 'Starry Night',
                'category' => 'Malam & Romantis',
                'description' => 'Langit berbintang, bintang jatuh, dan bulan yang bercahaya.',
                'component_key' => 'starry-night',
                'thumbnail_url' => null,
                'default_palette' => 'midnight-navy',
                'default_font' => 'editorial-serif',
                'is_active' => true,
            ],
            [
                'slug' => 'lantern-dusk',
                'name' => 'Lentera Senja',
                'category' => 'Malam & Romantis',
                'description' => 'Lentera terbang di langit senja dengan nama berkilau keemasan.',
                'component_key' => 'lantern-dusk',
                'thumbnail_url' => null,
                'default_palette' => 'warm-terracotta',
                'default_font' => 'classic-heritage',
                'is_active' => true,
            ],
            [
                'slug' => 'love-chat',
                'name' => 'Love Chat',
                'category' => 'Digital & Romantis',
                'description' => 'Undangan bergaya obrolan cinta dengan gelembung pesan dan reaksi emoji yang hidup.',
                'component_key' => 'love-chat',
                'thumbnail_url' => null,
                'default_palette' => 'dusty-mauve',
                'default_font' => 'modern-clean',
                'is_active' => true,
            ],
            [
                'slug' => 'mixtape',
                'name' => 'Mixtape',
                'category' => 'Musik & Kreatif',
                'description' => 'Undangan bergaya pemutar musik dengan piringan hitam, equalizer, dan lirik bernuansa karaoke.',
                'component_key' => 'mixtape',
                'thumbnail_url' => null,
                'default_palette' => 'midnight-navy',
                'default_font' => 'modern-clean',
                'is_active' => true,
            ],
        ];

        foreach ($templates as $index => $template) {
            $proComponents = ['nur-islami', 'cinematic-portrait', 'polaroid-album', 'boarding-pass', 'art-deco', 'sakura-bloom', 'starry-night', 'lantern-dusk', 'love-chat', 'mixtape'];
            $template['tier'] = in_array($template['component_key'], $proComponents, true) ? 'pro' : 'free';
            $template['badge_label'] = match ($template['component_key']) {
                'love-chat' => 'Baru',
                'mixtape' => 'Populer',
                'sakura-bloom' => 'Baru',
                default => null,
            };
            $template['sort_order'] = $index;

            Template::updateOrCreate(
                ['slug' => $template['slug']],
                $template,
            );
        }
    }
}
<?php

declare(strict_types=1);

use App\Models\Invitation;
use App\Models\Plan;
use App\Models\Template;
use App\Models\User;
use App\Services\PlanLimitService;
use Database\Seeders\PlanSeeder;
use Database\Seeders\TemplateSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function (): void {
    $this->seed([PlanSeeder::class, TemplateSeeder::class]);
    $this->admin = User::where('email', 'admin@laraskata.test')->firstOrFail();
    $this->user = User::factory()->create([
        'role' => 'user',
        'plan_id' => Plan::where('slug', 'gratis')->firstOrFail()->id,
        'plan_expires_at' => now()->addDays(14),
    ]);
});

it('blocks ordinary users from all admin routes', function (): void {
    $this->actingAs($this->user)->get(route('admin.dashboard'))->assertForbidden();
    $this->actingAs($this->user)->get(route('admin.plans.index'))->assertForbidden();
    $this->actingAs($this->user)->get(route('admin.templates.index'))->assertForbidden();
    $this->actingAs($this->user)->get(route('admin.users.index'))->assertForbidden();
});

it('allows admin to view summary, create, edit, duplicate, toggle plans, and blocks unsafe deletions', function (): void {
    $this->actingAs($this->admin)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin/index')
            ->has('kpis')
            ->has('planDistribution'));

    // Create plan
    $this->actingAs($this->admin)
        ->post(route('admin.plans.store'), [
            'name' => 'Uji Paket',
            'slug' => 'uji-paket',
            'tagline' => 'Paket untuk pengujian.',
            'price' => 99000,
            'duration_days' => 30,
            'is_featured' => false,
            'is_active' => true,
            'sort_order' => 10,
            'limits' => [
                'max_invitations' => 2,
                'max_gallery_photos' => 8,
                'max_events' => 3,
                'allow_music' => true,
                'allow_pdf_export' => true,
                'allow_custom_color' => true,
                'allow_qris_gift' => true,
                'allow_pro_templates' => true,
                'show_watermark' => false,
            ],
        ])
        ->assertRedirect(route('admin.plans.index'));

    $plan = Plan::where('slug', 'uji-paket')->firstOrFail();

    // Update plan
    $this->actingAs($this->admin)
        ->put(route('admin.plans.update', $plan), [
            'name' => 'Uji Paket Revisi',
            'slug' => 'uji-paket',
            'tagline' => 'Updated.',
            'price' => 129000,
            'duration_days' => 60,
            'is_featured' => true,
            'is_active' => true,
            'sort_order' => 10,
            'limits' => $plan->limits,
        ])
        ->assertRedirect(route('admin.plans.index'));

    expect($plan->fresh()->price)->toBe(129000);

    // Duplicate & toggle
    $this->actingAs($this->admin)
        ->post(route('admin.plans.duplicate', $plan))
        ->assertRedirect();

    $this->actingAs($this->admin)
        ->patch(route('admin.plans.toggle', $plan))
        ->assertRedirect();

    expect($plan->fresh()->is_active)->toBeFalse();

    // Protect default gratis plan from deletion or deactivation
    $gratis = Plan::where('slug', 'gratis')->firstOrFail();
    $this->actingAs($this->admin)->delete(route('admin.plans.destroy', $gratis))->assertSessionHasErrors('plan');
    $this->actingAs($this->admin)->patch(route('admin.plans.toggle', $gratis))->assertSessionHasErrors('is_active');

    // Protect plan still assigned to a user
    $elegan = Plan::where('slug', 'elegan')->firstOrFail();
    $this->user->update(['plan_id' => $elegan->id]);
    $this->actingAs($this->admin)->delete(route('admin.plans.destroy', $elegan))->assertSessionHasErrors('plan');
});

it('allows admin to create and edit templates with WebP thumbnail and protects invalid key or in-use deletion', function (): void {
    Storage::fake('public');

    // Invalid component_key must fail
    $this->actingAs($this->admin)
        ->post(route('admin.templates.store'), [
            'name' => 'Templat Rusak',
            'slug' => 'templat-rusak',
            'component_key' => 'komponen-tidak-ada',
            'category' => 'Klasik & Editorial',
            'description' => 'Seharusnya gagal validasi.',
            'tier' => 'free',
            'default_palette' => 'ivory-classic',
            'default_font' => 'editorial-serif',
            'sort_order' => 99,
            'is_active' => true,
        ])
        ->assertSessionHasErrors('component_key');

    // Valid template with thumbnail -> stored as WebP
    $thumb = UploadedFile::fake()->image('thumb.png', 900, 1200);
    $this->actingAs($this->admin)
        ->post(route('admin.templates.store'), [
            'name' => 'Sage Minimal',
            'slug' => 'sage-minimal',
            'component_key' => 'botanical-sage',
            'category' => 'Organik & Floral',
            'description' => 'Variasi sage minimal.',
            'tier' => 'pro',
            'badge_label' => 'Baru',
            'default_palette' => 'sage-garden',
            'default_font' => 'romantic-script',
            'sort_order' => 50,
            'is_active' => true,
            'thumbnail' => $thumb,
        ])
        ->assertRedirect(route('admin.templates.index'));

    $template = Template::where('slug', 'sage-minimal')->firstOrFail();
    expect($template->thumbnail_url)->toContain('.webp');

    // Cannot delete template currently used by an invitation
    Invitation::factory()->create([
        'user_id' => $this->user->id,
        'template_id' => $template->id,
    ]);

    $this->actingAs($this->admin)
        ->delete(route('admin.templates.destroy', $template))
        ->assertSessionHasErrors('template');
});

it('allows admin to assign a plan and enforce expiry by falling back to free', function (): void {
    $elegan = Plan::where('slug', 'elegan')->firstOrFail();

    $this->actingAs($this->admin)
        ->patch(route('admin.users.assign-plan', $this->user), [
            'plan_id' => $elegan->id,
            'plan_expires_at' => now()->addMonth()->format('Y-m-d H:i:s'),
        ])
        ->assertRedirect();

    expect($this->user->fresh()->plan_id)->toBe($elegan->id);

    $this->user->update(['plan_expires_at' => now()->subDay()]);

    $summary = app(PlanLimitService::class)->summary($this->user->fresh());
    expect($summary['plan']['slug'])->toBe('gratis');
});

it('enforces pro template, event count, gallery photos, and music limits for active free plan', function (): void {
    Storage::fake('public');

    $template = Template::where('slug', 'editorial-serif')->firstOrFail();
    $template->update(['tier' => 'free']);

    $this->actingAs($this->user)
        ->post(route('invitations.store'), [
            'template_id' => $template->id,
        ])
        ->assertRedirect();

    $invitation = Invitation::where('user_id', $this->user->id)->firstOrFail();

    // Gallery photo limit (Gratis = 2)
    $this->actingAs($this->user)
        ->postJson(route('invitations.media.image.upload', $invitation), [
            'type' => 'gallery',
            'file' => UploadedFile::fake()->image('g1.jpg', 800, 800),
        ])
        ->assertOk();
    $this->actingAs($this->user)
        ->postJson(route('invitations.media.image.upload', $invitation), [
            'type' => 'gallery',
            'file' => UploadedFile::fake()->image('g2.jpg', 800, 800),
        ])
        ->assertOk();
    $this->actingAs($this->user)
        ->postJson(route('invitations.media.image.upload', $invitation), [
            'type' => 'gallery',
            'file' => UploadedFile::fake()->image('g3.jpg', 800, 800),
        ])
        ->assertUnprocessable();

    // Music upload blocked on Gratis
    $this->actingAs($this->user)
        ->postJson(route('invitations.media.audio.upload', $invitation), [
            'file' => UploadedFile::fake()->create('song.mp3', 200, 'audio/mpeg'),
        ])
        ->assertUnprocessable();

    // Pro template blocked on Gratis
    $template->update(['tier' => 'pro']);
    $this->actingAs($this->user)
        ->patchJson(route('invitations.update', $invitation), [
            'template_id' => $template->id,
        ])
        ->assertStatus(302)
        ->assertSessionHasErrors('template_id');

    // Event limit (Gratis = 2)
    $events = array_fill(0, 3, [
        'id' => 'uji-acara',
        'title' => 'Acara Uji',
        'date' => now()->addMonth()->format('Y-m-d'),
        'start_time' => '08:00',
        'end_time' => '10:00',
        'timezone' => 'Asia/Jakarta',
        'venue_name' => 'Lokasi Uji',
        'address' => 'Alamat Uji',
        'maps_url' => 'https://maps.google.com',
    ]);

    $this->actingAs($this->user)
        ->patchJson(route('invitations.update', $invitation), ['events' => $events])
        ->assertStatus(302)
        ->assertSessionHasErrors('events');
});

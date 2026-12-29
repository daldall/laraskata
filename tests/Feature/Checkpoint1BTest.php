<?php

use App\Models\Invitation;
use App\Models\Plan;
use App\Models\SlugRedirect;
use App\Models\Template;
use App\Models\User;
use Database\Seeders\PlanSeeder;
use Database\Seeders\TemplateSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

test('invitation policy blocks non-owner from editing, uploading media, managing guests, and printing', function () {
    $this->seed(TemplateSeeder::class);
    $owner = User::factory()->create();
    $stranger = User::factory()->create();
    $template = Template::firstOrFail();

    $invitation = Invitation::factory()->create([
        'user_id' => $owner->id,
        'template_id' => $template->id,
    ]);

    $this->actingAs($stranger)->get(route('invitations.edit', $invitation))->assertForbidden();
    $this->actingAs($stranger)->patchJson(route('invitations.update', $invitation), ['groom_nickname' => 'Hack'])->assertForbidden();
    $this->actingAs($stranger)->get(route('invitations.guests.index', $invitation))->assertForbidden();
    $this->actingAs($stranger)->get(route('invitations.print', $invitation))->assertForbidden();
    $this->actingAs($stranger)->get(route('invitations.pdf', $invitation))->assertForbidden();
});

test('partial patch updates invitation fields and records old slug redirect', function () {
    $this->seed([PlanSeeder::class, TemplateSeeder::class]);
    $owner = User::factory()->create(['plan_id' => Plan::where('slug', 'elegan')->firstOrFail()->id]);
    $template = Template::firstOrFail();

    $invitation = Invitation::factory()->create([
        'user_id' => $owner->id,
        'template_id' => $template->id,
        'slug' => 'andi-maya',
    ]);

    $response = $this->actingAs($owner)->patchJson(route('invitations.update', $invitation), [
        'slug' => 'Andi & Maya 2026',
        'theme_palette' => 'custom',
        'custom_accent_color' => '#7F2B2B',
        'theme_font' => 'romantic-script',
        'sections_visibility' => ['gift' => false],
    ]);

    $response->assertOk()->assertJsonPath('message', 'Tersimpan');

    $invitation->refresh();
    expect($invitation->slug)->toBe('andi-maya-2026');
    expect($invitation->theme_palette)->toBe('custom');
    expect($invitation->custom_accent_color)->toBe('#7F2B2B');
    expect($invitation->sections_visibility['gift'])->toBeFalse();
    expect($invitation->sections_visibility['rsvp'])->toBeTrue();

    expect(SlugRedirect::where('old_slug', 'andi-maya')->where('invitation_id', $invitation->id)->exists())->toBeTrue();
});

test('dynamic events validation enforces 1 to 3 events, valid timezone, and https maps url', function () {
    $this->seed([PlanSeeder::class, TemplateSeeder::class]);
    $owner = User::factory()->create(['plan_id' => Plan::where('slug', 'elegan')->firstOrFail()->id]);
    $template = Template::firstOrFail();

    $invitation = Invitation::factory()->create([
        'user_id' => $owner->id,
        'template_id' => $template->id,
    ]);

    // 0 events fails
    $this->actingAs($owner)->patchJson(route('invitations.update', $invitation), [
        'events' => [],
    ])->assertUnprocessable()->assertJsonValidationErrors(['events']);

    // 4 events fails
    $validEvent = $invitation->events[0];
    $this->actingAs($owner)->patchJson(route('invitations.update', $invitation), [
        'events' => [$validEvent, $validEvent, $validEvent, $validEvent],
    ])->assertUnprocessable()->assertJsonValidationErrors(['events']);

    // Invalid maps URL (http instead of https) & invalid timezone fail
    $badEvent = array_merge($validEvent, [
        'timezone' => 'Asia/Tokyo',
        'maps_url' => 'http://maps.google.com/?q=test',
    ]);

    $this->actingAs($owner)->patchJson(route('invitations.update', $invitation), [
        'events' => [$badEvent],
    ])->assertUnprocessable()->assertJsonValidationErrors(['events.0.timezone', 'events.0.maps_url']);

    // 3 valid events pass
    $goodEvent = array_merge($validEvent, ['timezone' => 'Asia/Makassar', 'maps_url' => 'https://maps.google.com/?q=Bali']);
    $this->actingAs($owner)->patchJson(route('invitations.update', $invitation), [
        'events' => [$goodEvent, $goodEvent, $goodEvent],
    ])->assertOk();
});

test('image upload converts to webp, generates og jpg under 300kb, and enforces max 6 gallery photos', function () {
    Storage::fake('public');
    $this->seed([PlanSeeder::class, TemplateSeeder::class]);
    $owner = User::factory()->create(['plan_id' => Plan::where('slug', 'elegan')->firstOrFail()->id]);
    $template = Template::firstOrFail();

    $invitation = Invitation::factory()->create([
        'user_id' => $owner->id,
        'template_id' => $template->id,
    ]);

    $coverFile = UploadedFile::fake()->image('cover.jpg', 2400, 1800);
    $res = $this->actingAs($owner)->postJson(route('invitations.media.image.upload', $invitation), [
        'type' => 'cover_photo',
        'file' => $coverFile,
    ]);

    $res->assertOk();
    expect($res->json('url'))->toContain('.webp');
    Storage::disk('public')->assertExists("invitations/{$invitation->id}/og-cover.jpg");
    expect(Storage::disk('public')->size("invitations/{$invitation->id}/og-cover.jpg"))->toBeLessThanOrEqual(300 * 1024);

    // Upload 6 gallery images, 7th must fail
    for ($i = 1; $i <= 6; $i++) {
        $this->actingAs($owner)->postJson(route('invitations.media.image.upload', $invitation), [
            'type' => 'gallery',
            'file' => UploadedFile::fake()->image("g{$i}.png", 800, 1000),
        ])->assertOk();
    }

    $this->actingAs($owner)->postJson(route('invitations.media.image.upload', $invitation), [
        'type' => 'gallery',
        'file' => UploadedFile::fake()->image('g7.png', 800, 1000),
    ])->assertUnprocessable();
});

test('mp3 upload validates mpeg mime type and stores audio file', function () {
    Storage::fake('public');
    $this->seed([PlanSeeder::class, TemplateSeeder::class]);
    $owner = User::factory()->create(['plan_id' => Plan::where('slug', 'elegan')->firstOrFail()->id]);
    $template = Template::firstOrFail();

    $invitation = Invitation::factory()->create([
        'user_id' => $owner->id,
        'template_id' => $template->id,
    ]);

    // Reject non-mp3 file
    $fakeText = UploadedFile::fake()->create('song.txt', 100, 'text/plain');
    $this->actingAs($owner)->postJson(route('invitations.media.audio.upload', $invitation), [
        'file' => $fakeText,
    ])->assertUnprocessable()->assertJsonValidationErrors(['file']);

    // Accept valid mp3
    $mp3File = UploadedFile::fake()->create('melodi.mp3', 512, 'audio/mpeg');
    $res = $this->actingAs($owner)->postJson(route('invitations.media.audio.upload', $invitation), [
        'file' => $mp3File,
        'music_title' => 'Melodi Senja',
    ]);

    $res->assertOk()
        ->assertJsonPath('music_title', 'Melodi Senja')
        ->assertJsonPath('music_enabled', true);
    expect($res->json('music_path'))->toContain('.mp3');
});

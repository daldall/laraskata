<?php

use App\Models\Invitation;
use App\Models\SlugRedirect;
use App\Models\Template;
use App\Models\User;
use Database\Seeders\TemplateSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('landing page renders all active curated templates', function () {
    $this->seed(TemplateSeeder::class);

    $response = $this->get('/');

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('welcome')
            ->has('templates', 14)
            ->where('templates.0.slug', 'editorial-serif')
            ->where('templates.1.slug', 'botanical-sage')
            ->where('templates.2.slug', 'modern-monochrome')
            ->where('templates.3.slug', 'warm-heritage')
            ->where('templates.4.slug', 'nur-islami')
            ->where('templates.5.slug', 'cinematic-portrait')
            ->where('templates.6.slug', 'polaroid-album')
            ->where('templates.7.slug', 'boarding-pass')
            ->where('templates.8.slug', 'art-deco')
            ->where('templates.9.slug', 'sakura-bloom')
            ->where('templates.10.slug', 'starry-night')
            ->where('templates.11.slug', 'lantern-dusk')
            ->where('templates.12.slug', 'love-chat')
            ->where('templates.13.slug', 'mixtape')
        );
});

test('authenticated user can create invitation with default indonesian content', function () {
    $this->seed(TemplateSeeder::class);
    $user = User::factory()->create();
    $template = Template::where('slug', 'editorial-serif')->firstOrFail();

    $response = $this->actingAs($user)->post(route('invitations.store'), [
        'template_id' => $template->id,
        'groom_nickname' => 'Andi',
        'bride_nickname' => 'Maya',
    ]);

    $invitation = Invitation::where('user_id', $user->id)->first();
    expect($invitation)->not->toBeNull();
    $response->assertRedirect(route('invitations.edit', $invitation));
    expect($invitation->slug)->toBe('andi-maya');
    expect($invitation->status)->toBe(Invitation::STATUS_DRAFT);
    expect($invitation->events)->toHaveCount(2);
    expect($invitation->sections_visibility['rsvp'])->toBeTrue();
});

test('only owner can toggle status or delete invitation', function () {
    $this->seed(TemplateSeeder::class);
    $owner = User::factory()->create();
    $stranger = User::factory()->create();
    $template = Template::where('slug', 'botanical-sage')->firstOrFail();

    $invitation = Invitation::factory()->create([
        'user_id' => $owner->id,
        'template_id' => $template->id,
    ]);

    $this->actingAs($stranger)
        ->patch(route('invitations.status', $invitation))
        ->assertForbidden();

    $this->actingAs($stranger)
        ->delete(route('invitations.destroy', $invitation))
        ->assertForbidden();

    $this->actingAs($owner)
        ->patch(route('invitations.status', $invitation))
        ->assertRedirect();

    expect($invitation->fresh()->status)->toBe(Invitation::STATUS_PUBLISHED);

    $this->actingAs($owner)
        ->delete(route('invitations.destroy', $invitation))
        ->assertRedirect();

    expect(Invitation::find($invitation->id))->toBeNull();
});

test('unique slug generator avoids collisions with invitations and slug redirects', function () {
    $this->seed(TemplateSeeder::class);
    $template = Template::where('slug', 'editorial-serif')->firstOrFail();

    $existing = Invitation::factory()->create([
        'template_id' => $template->id,
        'slug' => 'rizky-nadia',
    ]);

    SlugRedirect::create([
        'invitation_id' => $existing->id,
        'old_slug' => 'rizky-nadia-2',
    ]);

    $generated = Invitation::generateUniqueSlug('Rizky Nadia');

    expect($generated)->toBe('rizky-nadia-3');
});

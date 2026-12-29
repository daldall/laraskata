<?php

declare(strict_types=1);

use App\Models\Invitation;
use App\Models\MusicTrack;
use App\Models\Plan;
use App\Models\Template;
use App\Models\User;
use Database\Seeders\DemoSeeder;
use Database\Seeders\MusicTrackSeeder;
use Database\Seeders\PlanSeeder;
use Database\Seeders\TemplateSeeder;
use Laravel\Socialite\Facades\Socialite;

beforeEach(function (): void {
    $this->seed([PlanSeeder::class, TemplateSeeder::class, MusicTrackSeeder::class]);
    $this->template = Template::where('slug', 'editorial-serif')->firstOrFail();
    $this->vendor = User::factory()->create([
        'plan' => 'vendor',
        'plan_id' => Plan::where('slug', 'eksklusif')->firstOrFail()->id,
    ]);
    $this->pro = User::factory()->create([
        'plan' => 'pro',
        'plan_id' => Plan::where('slug', 'elegan')->firstOrFail()->id,
    ]);
    $this->free = User::factory()->create([
        'plan' => 'free',
        'plan_id' => Plan::where('slug', 'gratis')->firstOrFail()->id,
    ]);
});

it('imports a guest draft and only accepts active library music paths', function (): void {
    $track = MusicTrack::where('is_active', true)->firstOrFail();

    $this->actingAs($this->free)
        ->postJson(route('invitations.import-draft'), [
            'template_id' => $this->template->id,
            'event_type' => Invitation::EVENT_AQIQAH,
            'groom_nickname' => 'Rayyan',
            'bride_nickname' => 'Keluarga',
            'music_enabled' => true,
            'music_path' => $track->path,
            'music_title' => 'Judul dari browser yang tidak tepercaya',
        ])
        ->assertCreated()
        ->assertJsonPath('invitation.event_type', Invitation::EVENT_AQIQAH)
        ->assertJsonPath('invitation.music_path', $track->path)
        ->assertJsonPath('invitation.music_title', $track->title);

    $anotherFree = User::factory()->create([
        'plan' => 'free',
        'plan_id' => Plan::where('slug', 'gratis')->firstOrFail()->id,
    ]);

    $this->actingAs($anotherFree)
        ->postJson(route('invitations.import-draft'), [
            'template_id' => $this->template->id,
            'music_enabled' => true,
            'music_path' => '/audio/library/unlisted-file.wav',
        ])
        ->assertCreated()
        ->assertJsonPath('invitation.music_path', null)
        ->assertJsonPath('invitation.music_enabled', false);
});

it('restricts Vendor duplication and client-review link creation to Vendor owners', function (): void {
    $proInvitation = Invitation::factory()->create([
        'user_id' => $this->pro->id,
        'template_id' => $this->template->id,
    ]);
    $vendorInvitation = Invitation::factory()->create([
        'user_id' => $this->vendor->id,
        'template_id' => $this->template->id,
    ]);

    $this->actingAs($this->pro)
        ->post(route('invitations.duplicate', $proInvitation))
        ->assertForbidden();

    $this->actingAs($this->pro)
        ->post(route('invitations.client-approval.request', $proInvitation), ['client_name' => 'Keluarga Klien'])
        ->assertForbidden();

    $this->actingAs($this->vendor)
        ->post(route('invitations.duplicate', $vendorInvitation))
        ->assertRedirect();

    $this->actingAs($this->vendor)
        ->post(route('invitations.client-approval.request', $vendorInvitation), ['client_name' => 'Keluarga Klien'])
        ->assertRedirect();

    expect($vendorInvitation->fresh()->client_review_token)->not->toBeNull();
});

it('rotates the client review token, hides owner identity, and blocks publish until approval', function (): void {
    $invitation = Invitation::factory()->create([
        'user_id' => $this->vendor->id,
        'template_id' => $this->template->id,
        'client_review_token' => 'old-client-review-token',
        'client_approval_status' => 'pending',
    ]);

    $this->actingAs($this->vendor)
        ->post(route('invitations.client-approval.request', $invitation), ['client_name' => 'Klien Demo'])
        ->assertRedirect();

    $fresh = $invitation->fresh();
    expect($fresh->client_review_token)->not->toBe('old-client-review-token');

    $this->get(route('client-review.show', $fresh->client_review_token))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('invitations/review')
            ->missing('invitation.user')
            ->missing('invitation.user_id')
            ->missing('invitation.client_review_token'));

    $this->actingAs($this->vendor)
        ->patch(route('invitations.update', $fresh), ['status' => Invitation::STATUS_PUBLISHED])
        ->assertSessionHasErrors('status');

    $this->actingAs($this->vendor)
        ->post(route('client-review.submit', $fresh->client_review_token), [
            'decision' => 'approved',
            'note' => '',
        ])
        ->assertRedirect();

    $this->actingAs($this->vendor)
        ->patch(route('invitations.status', $fresh))
        ->assertRedirect();

    expect($fresh->fresh()->status)->toBe(Invitation::STATUS_PUBLISHED);
});

it('enforces Pro watermark entitlements on server-side updates', function (): void {
    $freeInvitation = Invitation::factory()->create([
        'user_id' => $this->free->id,
        'template_id' => $this->template->id,
    ]);

    $this->actingAs($this->free)
        ->patch(route('invitations.update', $freeInvitation), ['hide_watermark' => true])
        ->assertForbidden();

    expect($freeInvitation->fresh()->hide_watermark)->toBeFalse();

    $proInvitation = Invitation::factory()->create([
        'user_id' => $this->pro->id,
        'template_id' => $this->template->id,
    ]);

    $this->actingAs($this->pro)
        ->patch(route('invitations.update', $proInvitation), ['hide_watermark' => true])
        ->assertRedirect();

    expect($proInvitation->fresh()->hide_watermark)->toBeTrue();
});

it('renders and validates the supported alternative event types', function (): void {
    foreach ([Invitation::EVENT_ENGAGEMENT, Invitation::EVENT_AQIQAH, Invitation::EVENT_KHITANAN, Invitation::EVENT_BIRTHDAY] as $eventType) {
        $invitation = Invitation::factory()->create([
            'user_id' => $this->free->id,
            'template_id' => $this->template->id,
            ...Invitation::defaultContentForEventType($eventType),
        ]);

        expect($invitation->event_type)->toBe($eventType)
            ->and($invitation->eventTypeLabel())->toBe(Invitation::EVENT_TYPES[$eventType]);
    }
});

it('starts Google login with an absolute callback and preserves browser draft handoff', function (): void {
    config([
        'services.google.client_id' => 'client-id',
        'services.google.client_secret' => 'client-secret',
        'services.google.redirect' => 'https://laraskata.test/auth/google/callback',
    ]);

    $provider = Mockery::mock();
    $provider->shouldReceive('redirect')->once()->andReturn(redirect('https://accounts.google.test/oauth'));
    Socialite::shouldReceive('driver')->with('google')->once()->andReturn($provider);

    $this->get(route('auth.google.redirect', ['from' => 'draft']))
        ->assertRedirect('https://accounts.google.test/oauth')
        ->assertSessionHas('import_draft_after_auth', true);

    expect(config('services.google.redirect'))->toStartWith('https://');
});

it('does not create demo accounts when the seeder runs in production', function (): void {
    app()->detectEnvironment(fn () => 'production');

    app(DemoSeeder::class)->run();

    $this->assertDatabaseMissing('users', ['email' => 'demo@laraskata.com']);
    $this->assertDatabaseMissing('users', ['email' => 'vendor@laraskata.com']);
});

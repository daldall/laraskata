<?php

use App\Models\Guest;
use App\Models\Invitation;
use App\Models\Rsvp;
use App\Models\SlugRedirect;
use App\Models\Template;
use App\Models\User;
use Database\Seeders\TemplateSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\URL;

uses(RefreshDatabase::class);

test('draft invitation is 404 for public but visible to owner preview, published is accessible with sanitized guest name', function () {
    $this->seed(TemplateSeeder::class);
    $owner = User::factory()->create();
    $template = Template::firstOrFail();

    $draft = Invitation::factory()->create([
        'user_id' => $owner->id,
        'template_id' => $template->id,
        'slug' => 'draft-wedding',
        'status' => Invitation::STATUS_DRAFT,
    ]);

    $this->get('/u/draft-wedding')->assertNotFound();
    $this->actingAs($owner)->get('/u/draft-wedding')->assertOk()
        ->assertInertia(fn ($page) => $page->where('isOwnerPreview', true));

    $draft->update(['status' => Invitation::STATUS_PUBLISHED, 'published_at' => now()]);

    $this->get('/u/draft-wedding?to=<script>alert(1)</script>Budi+Santoso')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('invitations/public')
            ->where('guestName', 'alert(1)Budi Santoso')
        );
});

test('old slug permanently redirects 301 to new slug preserving query parameters', function () {
    $this->seed(TemplateSeeder::class);
    $template = Template::firstOrFail();

    $invitation = Invitation::factory()->published()->create([
        'template_id' => $template->id,
        'slug' => 'rizky-nadia-resmi',
    ]);

    SlugRedirect::create([
        'invitation_id' => $invitation->id,
        'old_slug' => 'rizky-nadia-lama',
    ]);

    $this->get('/u/rizky-nadia-lama?g=abc123')
        ->assertStatus(301)
        ->assertRedirect('/u/rizky-nadia-resmi?g=abc123');
});

test('mark opened records timestamp only when triggered by guest on published invitation', function () {
    $this->seed(TemplateSeeder::class);
    $owner = User::factory()->create();
    $template = Template::firstOrFail();

    $invitation = Invitation::factory()->published()->create([
        'user_id' => $owner->id,
        'template_id' => $template->id,
    ]);

    $guest = Guest::factory()->create([
        'invitation_id' => $invitation->id,
        'opened_at' => null,
    ]);

    // Owner preview does not count
    $this->actingAs($owner)->postJson(route('public.invitation.opened', $invitation->slug), [
        'token' => $guest->token,
    ])->assertOk()->assertJsonPath('recorded', false);
    expect($guest->fresh()->opened_at)->toBeNull();

    // Public visitor click counts
    auth()->logout();
    $this->postJson(route('public.invitation.opened', $invitation->slug), [
        'token' => $guest->token,
    ])->assertOk()->assertJsonPath('recorded', true);
    expect($guest->fresh()->opened_at)->not->toBeNull();
});

test('tokenized guest rsvp performs upsert while non-token rsvp creates separate records and enforces rate limit', function () {
    $this->seed(TemplateSeeder::class);
    $template = Template::firstOrFail();

    $invitation = Invitation::factory()->published()->create([
        'template_id' => $template->id,
    ]);

    $guest = Guest::factory()->create([
        'invitation_id' => $invitation->id,
        'name' => 'Dimas Mahendra',
    ]);

    // First submit by tokenized guest
    $this->postJson(route('public.invitation.rsvp', $invitation->slug), [
        'guest_token' => $guest->token,
        'guest_name' => 'Dimas Mahendra',
        'status' => 'ragu',
        'guest_count' => 1,
        'message' => 'InsyaAllah diusahakan',
    ])->assertOk();

    // Second submit by same tokenized guest -> upsert (still 1 record)
    $this->postJson(route('public.invitation.rsvp', $invitation->slug), [
        'guest_token' => $guest->token,
        'guest_name' => 'Dimas Mahendra',
        'status' => 'hadir',
        'guest_count' => 2,
        'message' => 'Jadi hadir berdua!',
    ])->assertOk();

    expect(Rsvp::where('guest_id', $guest->id)->count())->toBe(1);
    expect(Rsvp::where('guest_id', $guest->id)->first()->status)->toBe('hadir');
    expect(Rsvp::where('guest_id', $guest->id)->first()->guest_count)->toBe(2);

    // Non-token guests create separate records
    $this->postJson(route('public.invitation.rsvp', $invitation->slug), [
        'guest_name' => 'Tamu Umum 1',
        'status' => 'hadir',
        'guest_count' => 1,
        'message' => 'Selamat!',
    ])->assertCreated();

    $this->postJson(route('public.invitation.rsvp', $invitation->slug), [
        'guest_name' => 'Tamu Umum 2',
        'status' => 'hadir',
        'guest_count' => 2,
        'message' => 'Selamat menempuh hidup baru!',
    ])->assertCreated();

    expect($invitation->rsvps()->whereNull('guest_id')->count())->toBe(2);

    // Honeypot filled should ignore silently without saving
    $this->postJson(route('public.invitation.rsvp', $invitation->slug), [
        'guest_name' => 'Bot Spam',
        'status' => 'hadir',
        'guest_count' => 1,
        'website' => 'https://spam.example.com',
    ])->assertOk();
    expect(Rsvp::where('guest_name', 'Bot Spam')->exists())->toBeFalse();

    // Rate limit 10 requests per minute (6 already sent above, send 5 more to trigger 429)
    $responses = [];
    for ($i = 0; $i < 6; $i++) {
        $responses[] = $this->postJson(route('public.invitation.rsvp', $invitation->slug), [
            'guest_name' => "Tamu Rate {$i}",
            'status' => 'hadir',
            'guest_count' => 1,
        ])->status();
    }
    expect(in_array(429, $responses, true))->toBeTrue();
});

test('guest bulk import normalizes phone numbers, marks sent, and toggles rsvp visibility', function () {
    $this->seed(TemplateSeeder::class);
    $owner = User::factory()->create();
    $template = Template::firstOrFail();

    $invitation = Invitation::factory()->create([
        'user_id' => $owner->id,
        'template_id' => $template->id,
    ]);

    $this->actingAs($owner)->post(route('invitations.guests.store', $invitation), [
        'raw_names' => "Bapak Arifin, 08123456789\nSinta Maharani",
        'group_name' => 'Keluarga',
        'session_label' => 'Sesi 1',
    ])->assertRedirect();

    $arifin = $invitation->guests()->where('name', 'Bapak Arifin')->first();
    expect($arifin)->not->toBeNull();
    expect($arifin->phone)->toBe('628123456789');

    $this->actingAs($owner)->postJson(route('invitations.guests.mark-sent', ['invitation' => $invitation->id, 'guest' => $arifin->id]))
        ->assertOk();
    expect($arifin->fresh()->sent_at)->not->toBeNull();

    $rsvp = Rsvp::factory()->create(['invitation_id' => $invitation->id, 'is_hidden' => false]);
    $this->actingAs($owner)->patch(route('invitations.rsvps.toggle-hidden', ['invitation' => $invitation->id, 'rsvp' => $rsvp->id]))
        ->assertRedirect();
    expect($rsvp->fresh()->is_hidden)->toBeTrue();
});

test('print route works via owner session and temporary signed url', function () {
    $this->seed(TemplateSeeder::class);
    $owner = User::factory()->create();
    $template = Template::firstOrFail();

    $invitation = Invitation::factory()->create([
        'user_id' => $owner->id,
        'template_id' => $template->id,
    ]);

    $this->actingAs($owner)->get(route('invitations.print', $invitation))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('invitations/print'));

    auth()->logout();
    $signedUrl = URL::temporarySignedRoute('invitations.print', now()->addMinutes(5), ['invitation' => $invitation->id]);
    $this->get($signedUrl)->assertOk();
});

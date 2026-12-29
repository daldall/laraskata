<?php

declare(strict_types=1);

use App\Models\Guest;
use App\Models\GuestPhoto;
use App\Models\Invitation;
use App\Models\InvitationCollaborator;
use App\Models\Plan;
use App\Models\Rsvp;
use App\Models\Template;
use App\Models\User;
use App\Notifications\NewRsvpNotification;
use Database\Seeders\PlanSeeder;
use Database\Seeders\TemplateSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;

beforeEach(function (): void {
    $this->seed([PlanSeeder::class, TemplateSeeder::class]);
    $this->template = Template::where('slug', 'editorial-serif')->firstOrFail();
    $this->owner = User::factory()->create([
        'plan' => 'pro',
        'plan_id' => Plan::where('slug', 'elegan')->firstOrFail()->id,
    ]);
    $this->invitation = Invitation::factory()->create([
        'user_id' => $this->owner->id,
        'template_id' => $this->template->id,
        'status' => Invitation::STATUS_PUBLISHED,
        'published_at' => now(),
    ]);
});

it('shows detailed guest and catering statistics on dashboard', function (): void {
    $g1 = Guest::factory()->create([
        'invitation_id' => $this->invitation->id,
        'sent_at' => now(),
        'opened_at' => now(),
        'checked_in_at' => now(),
    ]);
    $g2 = Guest::factory()->create([
        'invitation_id' => $this->invitation->id,
        'sent_at' => now(),
        'opened_at' => null,
    ]);
    Guest::factory()->create([
        'invitation_id' => $this->invitation->id,
        'sent_at' => null,
    ]);

    Rsvp::factory()->create([
        'invitation_id' => $this->invitation->id,
        'guest_id' => $g1->id,
        'status' => Rsvp::STATUS_HADIR,
        'guest_count' => 3,
    ]);
    Rsvp::factory()->create([
        'invitation_id' => $this->invitation->id,
        'guest_id' => $g2->id,
        'status' => Rsvp::STATUS_TIDAK_HADIR,
        'guest_count' => 1,
    ]);

    $this->actingAs($this->owner)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard')
            ->where('invitations.0.guests_count', 3)
            ->where('invitations.0.sent_guests_count', 2)
            ->where('invitations.0.opened_guests_count', 1)
            ->where('invitations.0.unreplied_guests_count', 1)
            ->where('invitations.0.checked_in_guests_count', 1)
            ->where('invitations.0.total_attending_people', 3)
            ->where('invitations.0.user_role', 'owner'));
});

it('imports guests from CSV with BOM and semicolon delimiter and downloads template', function (): void {
    $csvContent = "\xEF\xBB\xBFNama;WhatsApp;Kelompok;Sesi\nBapak Joko;081234567890;Keluarga;Sesi 1\nRina Melati;085611112222;Teman;Sesi 2\n";
    $file = UploadedFile::fake()->createWithContent('tamu.csv', $csvContent);

    $this->actingAs($this->owner)
        ->post(route('invitations.guests.import', $this->invitation), [
            'file' => $file,
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('guests', [
        'invitation_id' => $this->invitation->id,
        'name' => 'Bapak Joko',
        'phone' => '6281234567890',
        'group_name' => 'Keluarga',
        'session_label' => 'Sesi 1',
    ]);
    $this->assertDatabaseHas('guests', [
        'invitation_id' => $this->invitation->id,
        'name' => 'Rina Melati',
        'phone' => '6285611112222',
        'group_name' => 'Teman',
        'session_label' => 'Sesi 2',
    ]);

    $this->actingAs($this->owner)
        ->get(route('invitations.guests.template', $this->invitation))
        ->assertOk()
        ->assertHeader('content-disposition', 'attachment; filename=contoh-tamu-laraskata.csv');
});

it('imports guests from XLSX spreadsheet', function (): void {
    $tmpPath = tempnam(sys_get_temp_dir(), 'lkxlsx').'.xlsx';
    $zip = new ZipArchive;
    expect($zip->open($tmpPath, ZipArchive::CREATE | ZipArchive::OVERWRITE))->toBeTrue();
    $zip->addFromString('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"></Types>');
    $zip->addFromString('xl/sharedStrings.xml', '<?xml version="1.0" encoding="UTF-8"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><si><t>Nama</t></si><si><t>WhatsApp</t></si><si><t>Kelompok</t></si><si><t>Sesi</t></si><si><t>Andi Wijaya</t></si><si><t>081900001111</t></si><si><t>Kantor</t></si><si><t>Sesi 2</t></si></sst>');
    $zip->addFromString('xl/worksheets/sheet1.xml', '<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="C1" t="s"><v>2</v></c><c r="D1" t="s"><v>3</v></c></row><row r="2"><c r="A2" t="s"><v>4</v></c><c r="B2" t="s"><v>5</v></c><c r="C2" t="s"><v>6</v></c><c r="D2" t="s"><v>7</v></c></row></sheetData></worksheet>');
    $zip->close();

    $file = new UploadedFile($tmpPath, 'tamu.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', null, true);

    $this->actingAs($this->owner)
        ->post(route('invitations.guests.import', $this->invitation), [
            'file' => $file,
        ])
        ->assertRedirect();

    @unlink($tmpPath);

    $this->assertDatabaseHas('guests', [
        'invitation_id' => $this->invitation->id,
        'name' => 'Andi Wijaya',
        'phone' => '6281900001111',
        'group_name' => 'Kantor',
        'session_label' => 'Sesi 2',
    ]);
});

it('dispatches queued RSVP notifications to owner and collaborators', function (): void {
    Notification::fake();

    $collaborator = User::factory()->create();
    InvitationCollaborator::create([
        'invitation_id' => $this->invitation->id,
        'user_id' => $collaborator->id,
        'role' => InvitationCollaborator::ROLE_EDITOR,
    ]);

    $this->postJson(route('public.invitation.rsvp', $this->invitation->slug), [
        'guest_name' => 'Siti Aminah',
        'status' => 'hadir',
        'guest_count' => 2,
        'message' => 'InsyaAllah hadir ya!',
    ])->assertCreated();

    Notification::assertSentTo([$this->owner, $collaborator], NewRsvpNotification::class, function (NewRsvpNotification $n): bool {
        return $n->rsvp->guest_name === 'Siti Aminah' && $n->isUpdated === false;
    });
});

it('marks user notifications as read', function (): void {
    $rsvp = Rsvp::factory()->create([
        'invitation_id' => $this->invitation->id,
        'guest_name' => 'Dian Sastro',
        'status' => Rsvp::STATUS_HADIR,
        'guest_count' => 2,
    ]);

    $this->owner->notifyNow(new NewRsvpNotification($this->invitation, $rsvp), ['database']);
    $notification = $this->owner->unreadNotifications()->firstOrFail();

    $this->actingAs($this->owner)
        ->postJson(route('notifications.read', $notification->id))
        ->assertOk()
        ->assertJson(['unread_count' => 0]);

    expect($this->owner->fresh()->unreadNotifications()->count())->toBe(0);
});

it('enforces collaborator permissions for editor and panitia roles', function (): void {
    $editor = User::factory()->create();
    $panitia = User::factory()->create();
    $stranger = User::factory()->create();

    $this->actingAs($this->owner)
        ->post(route('invitations.collaborators.store', $this->invitation), [
            'email' => $editor->email,
            'role' => 'editor',
        ])
        ->assertRedirect();

    $this->actingAs($this->owner)
        ->post(route('invitations.collaborators.store', $this->invitation), [
            'email' => $panitia->email,
            'role' => 'panitia',
        ])
        ->assertRedirect();

    // Unregistered email fails validation
    $this->actingAs($this->owner)
        ->post(route('invitations.collaborators.store', $this->invitation), [
            'email' => 'belum-daftar@example.com',
            'role' => 'panitia',
        ])
        ->assertSessionHasErrors('email');

    // Editor can edit, manage guests, check-in, post-event; cannot delete or manage collaborators
    $this->actingAs($editor)->get(route('invitations.edit', $this->invitation))->assertOk();
    $this->actingAs($editor)->get(route('invitations.guests.index', $this->invitation))->assertOk();
    $this->actingAs($editor)->get(route('invitations.check-in.index', $this->invitation))->assertOk();
    $this->actingAs($editor)->get(route('invitations.post-event.index', $this->invitation))->assertOk();
    $this->actingAs($editor)->get(route('invitations.collaborators.index', $this->invitation))->assertForbidden();
    $this->actingAs($editor)->delete(route('invitations.destroy', $this->invitation))->assertForbidden();

    // Panitia can manage guests & check-in; cannot edit, post-event, collaborators, or delete
    $this->actingAs($panitia)->get(route('invitations.guests.index', $this->invitation))->assertOk();
    $this->actingAs($panitia)->get(route('invitations.check-in.index', $this->invitation))->assertOk();
    $this->actingAs($panitia)->get(route('invitations.edit', $this->invitation))->assertForbidden();
    $this->actingAs($panitia)->get(route('invitations.post-event.index', $this->invitation))->assertForbidden();
    $this->actingAs($panitia)->get(route('invitations.collaborators.index', $this->invitation))->assertForbidden();
    $this->actingAs($panitia)->delete(route('invitations.destroy', $this->invitation))->assertForbidden();

    // Stranger blocked everywhere
    $this->actingAs($stranger)->get(route('invitations.check-in.index', $this->invitation))->assertForbidden();
    $this->actingAs($stranger)->get(route('invitations.guests.index', $this->invitation))->assertForbidden();
});

it('handles QR check-in, duplicate warning, URL extraction, and undo', function (): void {
    $guest = Guest::factory()->create([
        'invitation_id' => $this->invitation->id,
        'name' => 'Budi Santoso',
    ]);

    // First scan using full URL format
    $this->actingAs($this->owner)
        ->postJson(route('invitations.check-in.scan', $this->invitation), [
            'token' => "https://laraskata.com/u/{$this->invitation->slug}?g={$guest->token}",
        ])
        ->assertOk()
        ->assertJsonPath('status', 'checked_in')
        ->assertJsonPath('stats.checked_in_guests', 1);

    $firstTimestamp = $guest->fresh()->checked_in_at;
    expect($firstTimestamp)->not->toBeNull();

    // Second scan warns already_checked_in
    $this->actingAs($this->owner)
        ->postJson(route('invitations.check-in.scan', $this->invitation), [
            'token' => $guest->token,
        ])
        ->assertOk()
        ->assertJsonPath('status', 'already_checked_in');

    // Undo check-in
    $this->actingAs($this->owner)
        ->postJson(route('invitations.check-in.undo', [$this->invitation, $guest]))
        ->assertOk()
        ->assertJsonPath('status', 'undone')
        ->assertJsonPath('stats.checked_in_guests', 0);

    expect($guest->fresh()->checked_in_at)->toBeNull();
});

it('supports post-event thank-you settings and moderated guest photo album', function (): void {
    Storage::fake('public');

    // Enable thank-you & guest album
    $this->actingAs($this->owner)
        ->patch(route('invitations.post-event.update', $this->invitation), [
            'thank_you_enabled' => true,
            'thank_you_message' => 'Terima kasih atas kehadiran seluruh keluarga dan sahabat.',
            'guest_album_enabled' => true,
        ])
        ->assertRedirect();

    $photoFile = UploadedFile::fake()->image('moment.jpg', 1200, 900);

    // Public guest uploads photo -> pending approval
    $this->postJson(route('public.invitation.photos.store', $this->invitation->slug), [
        'photo' => $photoFile,
        'uploader_name' => 'Raka',
        'caption' => 'Momen akad nikah',
    ])
        ->assertCreated();

    $photo = GuestPhoto::firstOrFail();
    expect($photo->is_approved)->toBeFalse();

    // Unapproved photo is NOT shown on public page
    $this->get(route('public.invitation.show', $this->invitation->slug))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('guestPhotos', []));

    // Owner approves photo -> now visible publicly
    $this->actingAs($this->owner)
        ->patch(route('invitations.post-event.photos.toggle-approve', [$this->invitation, $photo]))
        ->assertRedirect();

    expect($photo->fresh()->is_approved)->toBeTrue();

    $this->get(route('public.invitation.show', $this->invitation->slug))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('guestPhotos', 1));

    // Owner deletes photo permanently
    $this->actingAs($this->owner)
        ->delete(route('invitations.post-event.photos.destroy', [$this->invitation, $photo]))
        ->assertRedirect();

    $this->assertDatabaseMissing('guest_photos', ['id' => $photo->id]);
});

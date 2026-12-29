<?php

use App\Http\Controllers\CheckInController;
use App\Http\Controllers\CollaboratorController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\GuestController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\InvitationMediaController;
use App\Http\Controllers\InvitationPdfController;
use App\Http\Controllers\LandingController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\PostEventController;
use App\Http\Controllers\PricingController;
use App\Http\Controllers\PublicInvitationController;
use App\Http\Controllers\TryEditorController;
use App\Http\Controllers\VendorController;
use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\PlanController;
use App\Http\Controllers\Admin\TemplateController;
use App\Http\Controllers\Admin\UserController;
use Illuminate\Support\Facades\Route;

Route::get('/', [LandingController::class, 'index'])->name('home');
Route::get('/coba', [TryEditorController::class, 'show'])->name('try-editor');
Route::get('/paket', PricingController::class)->name('pricing');

// Client approval / review route (WO/Vendor workflow, public via token)
Route::get('/review/{token}', [VendorController::class, 'showClientReview'])->name('client-review.show');
Route::post('/review/{token}', [VendorController::class, 'submitClientReview'])
    ->middleware('throttle:10,1')
    ->name('client-review.submit');

// Public invitation routes
Route::get('/u/{slug}', [PublicInvitationController::class, 'show'])->name('public.invitation.show');
Route::post('/u/{slug}/opened', [PublicInvitationController::class, 'markOpened'])
    ->middleware('throttle:30,1')
    ->name('public.invitation.opened');
Route::post('/u/{slug}/rsvp', [PublicInvitationController::class, 'storeRsvp'])
    ->middleware('throttle:10,1')
    ->name('public.invitation.rsvp');
Route::post('/u/{slug}/photos', [PublicInvitationController::class, 'uploadGuestPhoto'])
    ->middleware('throttle:10,1')
    ->name('public.invitation.photos.store');
Route::get('/u/{slug}/rsvps', [PublicInvitationController::class, 'rsvps'])->name('public.invitation.rsvps');

// Print route (accessible via signed URL for Browsershot or owner/collaborator session)
Route::get('/invitations/{invitation}/print', [InvitationPdfController::class, 'print'])->name('invitations.print');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    // Notifications
    Route::post('notifications/read-all', [NotificationController::class, 'markAllRead'])->name('notifications.read-all');
    Route::post('notifications/{id}/read', [NotificationController::class, 'markRead'])->name('notifications.read');

    Route::post('invitations', [InvitationController::class, 'store'])->name('invitations.store');
    Route::post('invitations/import-draft', [TryEditorController::class, 'importDraft'])->name('invitations.import-draft');
    Route::get('invitations/{invitation}/edit', [InvitationController::class, 'edit'])->name('invitations.edit');
    Route::patch('invitations/{invitation}', [InvitationController::class, 'update'])->name('invitations.update');
    Route::patch('invitations/{invitation}/status', [InvitationController::class, 'toggleStatus'])->name('invitations.status');
    Route::get('invitations/{invitation}/check-slug', [InvitationController::class, 'checkSlug'])->name('invitations.check-slug');
    Route::post('invitations/{invitation}/duplicate', [VendorController::class, 'duplicate'])->name('invitations.duplicate');
    Route::post('invitations/{invitation}/client-approval', [VendorController::class, 'requestClientApproval'])
        ->name('invitations.client-approval.request');
    Route::delete('invitations/{invitation}', [InvitationController::class, 'destroy'])->name('invitations.destroy');

    // Separate media endpoints
    Route::post('invitations/{invitation}/media/image', [InvitationMediaController::class, 'uploadImage'])
        ->name('invitations.media.image.upload');
    Route::delete('invitations/{invitation}/media/image', [InvitationMediaController::class, 'deleteImage'])
        ->name('invitations.media.image.delete');
    Route::post('invitations/{invitation}/media/audio', [InvitationMediaController::class, 'uploadAudio'])
        ->name('invitations.media.audio.upload');
    Route::post('invitations/{invitation}/media/audio/library', [InvitationMediaController::class, 'selectLibraryTrack'])
        ->name('invitations.media.audio.library');
    Route::delete('invitations/{invitation}/media/audio', [InvitationMediaController::class, 'deleteAudio'])
        ->name('invitations.media.audio.delete');

    // PDF download
    Route::get('invitations/{invitation}/pdf', [InvitationPdfController::class, 'download'])->name('invitations.pdf');

    // Guest & RSVP management (+ Fase 2 spreadsheet import & sample download)
    Route::get('invitations/{invitation}/guests', [GuestController::class, 'index'])->name('invitations.guests.index');
    Route::post('invitations/{invitation}/guests', [GuestController::class, 'storeBulk'])->name('invitations.guests.store');
    Route::post('invitations/{invitation}/guests/import', [GuestController::class, 'importSpreadsheet'])
        ->name('invitations.guests.import');
    Route::get('invitations/{invitation}/guests/template', [GuestController::class, 'downloadTemplate'])
        ->name('invitations.guests.template');
    Route::post('invitations/{invitation}/guests/{guest}/mark-sent', [GuestController::class, 'markSent'])
        ->name('invitations.guests.mark-sent');
    Route::delete('invitations/{invitation}/guests/{guest}', [GuestController::class, 'destroy'])
        ->name('invitations.guests.destroy');
    Route::patch('invitations/{invitation}/rsvps/{rsvp}/toggle-hidden', [GuestController::class, 'toggleRsvpVisibility'])
        ->name('invitations.rsvps.toggle-hidden');

    // Fase 2: Check-in Hari-H (QR Scanner + manual lookup)
    Route::get('invitations/{invitation}/check-in', [CheckInController::class, 'index'])->name('invitations.check-in.index');
    Route::get('invitations/{invitation}/check-in/stats', [CheckInController::class, 'stats'])->name('invitations.check-in.stats');
    Route::post('invitations/{invitation}/check-in/scan', [CheckInController::class, 'scan'])->name('invitations.check-in.scan');
    Route::post('invitations/{invitation}/check-in/{guest}/undo', [CheckInController::class, 'undo'])->name('invitations.check-in.undo');

    // Fase 2: Collaborators (owner only)
    Route::get('invitations/{invitation}/collaborators', [CollaboratorController::class, 'index'])
        ->name('invitations.collaborators.index');
    Route::post('invitations/{invitation}/collaborators', [CollaboratorController::class, 'store'])
        ->name('invitations.collaborators.store');
    Route::patch('invitations/{invitation}/collaborators/{collaborator}', [CollaboratorController::class, 'update'])
        ->name('invitations.collaborators.update');
    Route::delete('invitations/{invitation}/collaborators/{collaborator}', [CollaboratorController::class, 'destroy'])
        ->name('invitations.collaborators.destroy');

    // Fase 2: Post-event thank-you page & guest photo album moderation
    Route::get('invitations/{invitation}/post-event', [PostEventController::class, 'index'])
        ->name('invitations.post-event.index');
    Route::patch('invitations/{invitation}/post-event', [PostEventController::class, 'update'])
        ->name('invitations.post-event.update');
    Route::patch('invitations/{invitation}/post-event/photos/{photo}/toggle-approve', [PostEventController::class, 'toggleApprove'])
        ->name('invitations.post-event.photos.toggle-approve');
    Route::delete('invitations/{invitation}/post-event/photos/{photo}', [PostEventController::class, 'destroyPhoto'])
        ->name('invitations.post-event.photos.destroy');
});

// Admin routes
Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminController::class, 'index'])->name('dashboard');

    Route::get('/plans', [PlanController::class, 'index'])->name('plans.index');
    Route::get('/plans/create', [PlanController::class, 'create'])->name('plans.create');
    Route::post('/plans', [PlanController::class, 'store'])->name('plans.store');
    Route::get('/plans/{plan}/edit', [PlanController::class, 'edit'])->name('plans.edit');
    Route::put('/plans/{plan}', [PlanController::class, 'update'])->name('plans.update');
    Route::post('/plans/{plan}/duplicate', [PlanController::class, 'duplicate'])->name('plans.duplicate');
    Route::patch('/plans/{plan}/toggle', [PlanController::class, 'toggle'])->name('plans.toggle');
    Route::delete('/plans/{plan}', [PlanController::class, 'destroy'])->name('plans.destroy');

    Route::get('/templates', [TemplateController::class, 'index'])->name('templates.index');
    Route::get('/templates/create', [TemplateController::class, 'create'])->name('templates.create');
    Route::post('/templates', [TemplateController::class, 'store'])->name('templates.store');
    Route::get('/templates/{template}/edit', [TemplateController::class, 'edit'])->name('templates.edit');
    Route::post('/templates/{template}', [TemplateController::class, 'update'])->name('templates.update');
    Route::patch('/templates/{template}/toggle', [TemplateController::class, 'toggle'])->name('templates.toggle');
    Route::delete('/templates/{template}', [TemplateController::class, 'destroy'])->name('templates.destroy');

    Route::get('/users', [UserController::class, 'index'])->name('users.index');
    Route::patch('/users/{user}/plan', [UserController::class, 'assign'])->name('users.assign-plan');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';

<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Invitation;
use App\Models\InvitationCollaborator;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CollaboratorController extends Controller
{
    public function index(Invitation $invitation): Response
    {
        Gate::authorize('manageCollaborators', $invitation);

        $invitation->load('template', 'user:id,name,email');

        $collaborators = $invitation->collaboratorRecords()
            ->with('user:id,name,email')
            ->latest()
            ->get()
            ->map(fn (InvitationCollaborator $record): array => [
                'id' => $record->id,
                'user_id' => $record->user_id,
                'name' => $record->user?->name ?? 'Pengguna',
                'email' => $record->user?->email ?? '-',
                'role' => $record->role,
                'created_at' => $record->created_at?->toISOString(),
            ]);

        return Inertia::render('invitations/collaborators', [
            'invitation' => $invitation,
            'owner' => $invitation->user,
            'collaborators' => $collaborators,
        ]);
    }

    public function store(Request $request, Invitation $invitation): RedirectResponse
    {
        Gate::authorize('manageCollaborators', $invitation);

        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'role' => ['required', Rule::in([InvitationCollaborator::ROLE_EDITOR, InvitationCollaborator::ROLE_PANITIA])],
        ]);

        $email = mb_strtolower(trim($validated['email']));
        $targetUser = User::query()->whereRaw('LOWER(email) = ?', [$email])->first();

        if (! $targetUser) {
            return back()->withErrors([
                'email' => 'Akun dengan email ini belum terdaftar di LarasKata. Minta pasangan atau panitia mendaftar terlebih dahulu.',
            ]);
        }

        if ($targetUser->id === $invitation->user_id) {
            return back()->withErrors([
                'email' => 'Email tersebut adalah pemilik utama undangan ini.',
            ]);
        }

        $exists = $invitation->collaboratorRecords()
            ->where('user_id', $targetUser->id)
            ->exists();

        if ($exists) {
            return back()->withErrors([
                'email' => 'Pengguna ini sudah menjadi kolaborator pada undangan ini.',
            ]);
        }

        $invitation->collaboratorRecords()->create([
            'user_id' => $targetUser->id,
            'role' => $validated['role'],
        ]);

        return back()->with('success', "{$targetUser->name} berhasil ditambahkan sebagai kolaborator.");
    }

    public function update(Request $request, Invitation $invitation, InvitationCollaborator $collaborator): RedirectResponse
    {
        Gate::authorize('manageCollaborators', $invitation);
        abort_unless($collaborator->invitation_id === $invitation->id, 404);

        $validated = $request->validate([
            'role' => ['required', Rule::in([InvitationCollaborator::ROLE_EDITOR, InvitationCollaborator::ROLE_PANITIA])],
        ]);

        $collaborator->update(['role' => $validated['role']]);

        return back()->with('success', 'Peran kolaborator berhasil diperbarui.');
    }

    public function destroy(Invitation $invitation, InvitationCollaborator $collaborator): RedirectResponse
    {
        Gate::authorize('manageCollaborators', $invitation);
        abort_unless($collaborator->invitation_id === $invitation->id, 404);

        $name = $collaborator->user?->name ?? 'Kolaborator';
        $collaborator->delete();

        return back()->with('success', "{$name} dihapus dari kolaborator undangan ini.");
    }
}

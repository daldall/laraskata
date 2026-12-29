<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Guest;
use App\Models\Invitation;
use App\Models\Rsvp;
use App\Services\SpreadsheetGuestReader;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class GuestController extends Controller
{
    public function index(Invitation $invitation): Response
    {
        Gate::authorize('manageGuests', $invitation);

        $invitation->load('template');

        $guests = $invitation->guests()
            ->with('rsvp')
            ->latest()
            ->get();

        $rsvps = $invitation->rsvps()
            ->latest()
            ->get();

        $stats = [
            'total_guests' => $guests->count(),
            'sent_count' => $guests->whereNotNull('sent_at')->count(),
            'unsent_count' => $guests->whereNull('sent_at')->count(),
            'opened_count' => $guests->whereNotNull('opened_at')->count(),
            'unreplied_count' => $guests->filter(fn (Guest $g): bool => $g->rsvp === null)->count(),
            'checked_in_count' => $guests->whereNotNull('checked_in_at')->count(),
            'hadir_count' => $rsvps->where('status', Rsvp::STATUS_HADIR)->count(),
            'tidak_hadir_count' => $rsvps->where('status', Rsvp::STATUS_TIDAK_HADIR)->count(),
            'ragu_count' => $rsvps->where('status', Rsvp::STATUS_RAGU)->count(),
            'total_attending_people' => (int) $rsvps->where('status', Rsvp::STATUS_HADIR)->sum('guest_count'),
        ];

        return Inertia::render('invitations/guests', [
            'invitation' => $invitation,
            'guests' => $guests,
            'rsvps' => $rsvps,
            'stats' => $stats,
            'userRole' => $invitation->roleForUser(request()->user()),
        ]);
    }

    public function storeBulk(Request $request, Invitation $invitation): RedirectResponse
    {
        Gate::authorize('manageGuests', $invitation);

        $validated = $request->validate([
            'raw_names' => ['required', 'string', 'max:20000'],
            'group_name' => ['nullable', 'string', 'max:80'],
            'session_label' => ['nullable', 'string', 'max:80'],
        ]);

        $lines = preg_split('/\r\n|\r|\n/', $validated['raw_names']) ?: [];
        $existingNames = $invitation->guests()
            ->pluck('name')
            ->map(fn (string $n): string => mb_strtolower(trim($n)))
            ->all();

        $seenInBatch = [];
        $duplicates = [];
        $createdCount = 0;

        foreach ($lines as $rawLine) {
            $trimmed = trim($rawLine);
            if ($trimmed === '') {
                continue;
            }

            // Optional format: "Nama Tamu, 0812345678"
            $parts = array_map('trim', explode(',', $trimmed, 2));
            $name = $parts[0];
            if ($name === '') {
                continue;
            }

            $phone = isset($parts[1]) ? SpreadsheetGuestReader::normalizePhone($parts[1]) : null;
            $normalizedName = mb_strtolower($name);

            if (in_array($normalizedName, $existingNames, true) || in_array($normalizedName, $seenInBatch, true)) {
                $duplicates[] = $name;
            }
            $seenInBatch[] = $normalizedName;

            $invitation->guests()->create([
                'name' => $name,
                'phone' => $phone ?: null,
                'group_name' => $validated['group_name'] ?: null,
                'session_label' => $validated['session_label'] ?: null,
            ]);
            $createdCount++;
        }

        if ($createdCount === 0) {
            return back()->with('error', 'Tidak ada nama tamu valid yang ditemukan.');
        }

        $message = "{$createdCount} tamu berhasil ditambahkan.";
        if ($duplicates !== []) {
            $uniqueDupes = implode(', ', array_unique($duplicates));
            $message .= " Catatan: nama ganda terdeteksi ({$uniqueDupes}).";
        }

        return back()->with('success', $message);
    }

    public function importSpreadsheet(Request $request, Invitation $invitation, SpreadsheetGuestReader $reader): RedirectResponse
    {
        Gate::authorize('manageGuests', $invitation);

        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt,tsv,xlsx', 'max:5120'],
            'default_group' => ['nullable', 'string', 'max:80'],
            'default_session' => ['nullable', 'string', 'max:80'],
        ], [
            'file.required' => 'Pilih file CSV atau Excel (.xlsx) terlebih dahulu.',
            'file.mimes' => 'Format file harus berupa .csv, .tsv, atau .xlsx.',
            'file.max' => 'Ukuran file maksimal 5MB.',
        ]);

        $rows = $reader->read($request->file('file'));
        if ($rows === []) {
            return back()->with('error', 'File tidak berisi data tamu yang dapat dibaca. Pastikan terdapat kolom Nama.');
        }

        $existingNames = $invitation->guests()
            ->pluck('name')
            ->map(fn (string $n): string => mb_strtolower(trim($n)))
            ->all();

        $seenInBatch = [];
        $duplicates = [];
        $createdCount = 0;
        $defaultGroup = $request->input('default_group') ?: null;
        $defaultSession = $request->input('default_session') ?: null;

        foreach ($rows as $row) {
            $normalizedName = mb_strtolower($row['name']);
            if (in_array($normalizedName, $existingNames, true) || in_array($normalizedName, $seenInBatch, true)) {
                $duplicates[] = $row['name'];
            }
            $seenInBatch[] = $normalizedName;

            $invitation->guests()->create([
                'name' => $row['name'],
                'phone' => $row['phone'] ?: null,
                'group_name' => $row['group_name'] ?: $defaultGroup,
                'session_label' => $row['session_label'] ?: $defaultSession,
            ]);
            $createdCount++;
        }

        $message = "{$createdCount} tamu berhasil diimpor dari file.";
        if ($duplicates !== []) {
            $uniqueDupes = implode(', ', array_slice(array_unique($duplicates), 0, 10));
            $message .= " Catatan: nama ganda terdeteksi ({$uniqueDupes}).";
        }

        return back()->with('success', $message);
    }

    public function downloadTemplate(Invitation $invitation): StreamedResponse
    {
        Gate::authorize('manageGuests', $invitation);

        return response()->streamDownload(function (): void {
            $out = fopen('php://output', 'w');
            if ($out === false) {
                return;
            }
            // UTF-8 BOM so Microsoft Excel opens Indonesian characters cleanly
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['Nama', 'WhatsApp', 'Kelompok', 'Sesi']);
            fputcsv($out, ['Bapak Hendro & Ibu Sari', '081234567890', 'Keluarga Besar', 'Sesi 1 (11.00 - 12.30 WIB)']);
            fputcsv($out, ['Raka Pratama', '085612345678', 'Teman Kuliah', 'Sesi 2 (12.30 - 14.00 WIB)']);
            fclose($out);
        }, 'contoh-tamu-laraskata.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function markSent(Invitation $invitation, Guest $guest): JsonResponse|RedirectResponse
    {
        Gate::authorize('manageGuests', $invitation);
        abort_unless($guest->invitation_id === $invitation->id, 404);

        $guest->update(['sent_at' => now()]);

        if (request()->expectsJson()) {
            return response()->json([
                'guest' => $guest->fresh(),
            ]);
        }

        return back()->with('success', "Tamu \"{$guest->name}\" ditandai terkirim.");
    }

    public function destroy(Invitation $invitation, Guest $guest): RedirectResponse
    {
        Gate::authorize('manageGuests', $invitation);
        abort_unless($guest->invitation_id === $invitation->id, 404);

        $name = $guest->name;
        $guest->delete();

        return back()->with('success', "Tamu \"{$name}\" dihapus permanen.");
    }

    public function toggleRsvpVisibility(Invitation $invitation, Rsvp $rsvp): RedirectResponse
    {
        Gate::authorize('manageGuests', $invitation);
        abort_unless($rsvp->invitation_id === $invitation->id, 404);

        $rsvp->update(['is_hidden' => ! $rsvp->is_hidden]);

        return back()->with('success', $rsvp->is_hidden ? 'Ucapan disembunyikan dari publik.' : 'Ucapan ditampilkan kembali.');
    }
}

<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Invitation;
use App\Services\PlanLimitService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\URL;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Browsershot\Browsershot;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Throwable;

class InvitationPdfController extends Controller
{
    public function print(Request $request, Invitation $invitation): Response
    {
        if (! $request->hasValidSignature()) {
            Gate::authorize('view', $invitation);
        }

        $invitation->load('template');
        $paper = $request->query('paper', 'a5') === 'a4' ? 'a4' : 'a5';

        return Inertia::render('invitations/print', [
            'invitation' => $invitation,
            'paper' => $paper,
            'autoPrint' => $request->boolean('autoprint'),
            'showWatermark' => $invitation->shouldShowWatermark(),
        ]);
    }

    public function download(Request $request, Invitation $invitation, PlanLimitService $planLimits): BinaryFileResponse|RedirectResponse
    {
        Gate::authorize('downloadPdf', $invitation);

        if (! $planLimits->canExportPdf($invitation->user)) {
            return redirect()->back()->withErrors(['pdf' => 'Ekspor PDF tersedia pada paket Elegan atau Eksklusif.']);
        }

        $paper = $request->query('paper', 'a5') === 'a4' ? 'a4' : 'a5';
        $timestamp = $invitation->updated_at?->timestamp ?? 0;

        $pdfDirectory = storage_path('app/private/pdfs');
        File::ensureDirectoryExists($pdfDirectory);

        $cachePath = "{$pdfDirectory}/invitation-{$invitation->id}-{$timestamp}-{$paper}.pdf";

        if (! File::exists($cachePath)) {
            // Remove older cached versions for this invitation
            foreach (File::glob("{$pdfDirectory}/invitation-{$invitation->id}-*-{$paper}.pdf") as $oldFile) {
                File::delete($oldFile);
            }

            $signedUrl = URL::temporarySignedRoute(
                'invitations.print',
                now()->addMinutes(5),
                ['invitation' => $invitation->id, 'paper' => $paper],
            );

            try {
                Browsershot::url($signedUrl)
                    ->format($paper === 'a4' ? 'A4' : 'A5')
                    ->showBackground()
                    ->margins(0, 0, 0, 0)
                    ->waitUntilNetworkIdle()
                    ->timeout(30)
                    ->save($cachePath);
            } catch (Throwable) {
                // Graceful fallback to browser print view if Headless Chrome / Puppeteer is unavailable
                return redirect()->route('invitations.print', [
                    'invitation' => $invitation->id,
                    'paper' => $paper,
                    'autoprint' => 1,
                ]);
            }
        }

        return response()->download($cachePath, "undangan-{$invitation->slug}.pdf", [
            'Content-Type' => 'application/pdf',
        ]);
    }
}

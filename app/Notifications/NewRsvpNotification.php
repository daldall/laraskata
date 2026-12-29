<?php

declare(strict_types=1);

namespace App\Notifications;

use App\Models\Invitation;
use App\Models\Rsvp;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NewRsvpNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Invitation $invitation,
        public Rsvp $rsvp,
        public bool $isUpdated = false,
    ) {}

    /**
     * @return list<string>
     */
    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $coupleName = "{$this->invitation->groom_nickname} & {$this->invitation->bride_nickname}";
        $statusLabel = $this->statusLabel();
        $actionWord = $this->isUpdated ? 'memperbarui konfirmasi' : 'mengirim konfirmasi baru';

        $mail = (new MailMessage)
            ->subject("RSVP {$statusLabel} — {$this->rsvp->guest_name} ({$coupleName})")
            ->greeting("Halo {$notifiable->name},")
            ->line("{$this->rsvp->guest_name} {$actionWord} untuk undangan {$coupleName}.")
            ->line("Status: {$statusLabel}".($this->rsvp->status === Rsvp::STATUS_HADIR ? " ({$this->rsvp->guest_count} orang)" : ''));

        if ($this->rsvp->message) {
            $mail->line("Ucapan: \"{$this->rsvp->message}\"");
        }

        return $mail
            ->action('Lihat Rekap Tamu', route('invitations.guests.index', $this->invitation->id))
            ->line('Terima kasih telah menggunakan LarasKata.');
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'invitation_id' => $this->invitation->id,
            'invitation_title' => "{$this->invitation->groom_nickname} & {$this->invitation->bride_nickname}",
            'rsvp_id' => $this->rsvp->id,
            'guest_name' => $this->rsvp->guest_name,
            'status' => $this->rsvp->status,
            'status_label' => $this->statusLabel(),
            'guest_count' => $this->rsvp->guest_count,
            'message' => $this->rsvp->message,
            'is_updated' => $this->isUpdated,
            'url' => route('invitations.guests.index', $this->invitation->id),
        ];
    }

    private function statusLabel(): string
    {
        return match ($this->rsvp->status) {
            Rsvp::STATUS_HADIR => 'Hadir',
            Rsvp::STATUS_TIDAK_HADIR => 'Tidak Hadir',
            default => 'Masih Ragu',
        };
    }
}

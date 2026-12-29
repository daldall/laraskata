<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

class Invitation extends Model
{
    /** @use HasFactory<\Database\Factories\InvitationFactory> */
    use HasFactory;

    public const STATUS_DRAFT = 'draft';

    public const STATUS_PUBLISHED = 'published';

    public const EVENT_WEDDING = 'wedding';

    public const EVENT_ENGAGEMENT = 'engagement';

    public const EVENT_AQIQAH = 'aqiqah';

    public const EVENT_KHITANAN = 'khitanan';

    public const EVENT_BIRTHDAY = 'birthday';

    public const EVENT_TYPES = [
        self::EVENT_WEDDING => 'Pernikahan',
        self::EVENT_ENGAGEMENT => 'Lamaran',
        self::EVENT_AQIQAH => 'Aqiqah',
        self::EVENT_KHITANAN => 'Khitanan',
        self::EVENT_BIRTHDAY => 'Ulang Tahun',
    ];

    protected $fillable = [
        'user_id',
        'template_id',
        'event_type',
        'slug',
        'status',
        'published_at',
        'theme_palette',
        'custom_accent_color',
        'custom_background_color',
        'theme_font',
        'sections_visibility',
        'groom_name',
        'groom_nickname',
        'groom_parents',
        'groom_photo',
        'bride_name',
        'bride_nickname',
        'bride_parents',
        'bride_photo',
        'cover_photo',
        'opening_greeting',
        'quote',
        'closing_text',
        'events',
        'gallery',
        'music_enabled',
        'music_path',
        'music_title',
        'gift_accounts',
        'qris_path',
        'gift_address',
        'thank_you_enabled',
        'thank_you_message',
        'guest_album_enabled',
        'hide_watermark',
        'client_name',
        'client_review_token',
        'client_approval_status',
        'client_approval_note',
        'client_approved_at',
    ];

    protected function casts(): array
    {
        return [
            'published_at' => 'datetime',
            'sections_visibility' => 'array',
            'events' => 'array',
            'gallery' => 'array',
            'music_enabled' => 'boolean',
            'gift_accounts' => 'array',
            'thank_you_enabled' => 'boolean',
            'guest_album_enabled' => 'boolean',
            'hide_watermark' => 'boolean',
            'client_approved_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function template(): BelongsTo
    {
        return $this->belongsTo(Template::class);
    }

    public function slugRedirects(): HasMany
    {
        return $this->hasMany(SlugRedirect::class);
    }

    public function guests(): HasMany
    {
        return $this->hasMany(Guest::class);
    }

    public function rsvps(): HasMany
    {
        return $this->hasMany(Rsvp::class);
    }

    public function collaboratorRecords(): HasMany
    {
        return $this->hasMany(InvitationCollaborator::class);
    }

    public function collaborators(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'invitation_collaborators')
            ->withPivot('role')
            ->withTimestamps();
    }

    public function guestPhotos(): HasMany
    {
        return $this->hasMany(GuestPhoto::class);
    }

    public function roleForUser(?User $user): ?string
    {
        if (! $user) {
            return null;
        }

        if ($this->user_id === $user->id) {
            return 'owner';
        }

        $record = $this->relationLoaded('collaboratorRecords')
            ? $this->collaboratorRecords->firstWhere('user_id', $user->id)
            : $this->collaboratorRecords()->where('user_id', $user->id)->first();

        return $record?->role;
    }

    public function hasLastEventPassed(): bool
    {
        $events = is_array($this->events) ? $this->events : [];
        $latestEnd = null;

        foreach ($events as $event) {
            if (empty($event['date'])) {
                continue;
            }
            $tz = in_array($event['timezone'] ?? '', ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'], true)
                ? $event['timezone']
                : 'Asia/Jakarta';
            $time = ! empty($event['end_time']) ? $event['end_time'] : '23:59';
            try {
                $candidate = Carbon::parse("{$event['date']} {$time}", $tz);
                if (! $latestEnd || $candidate->greaterThan($latestEnd)) {
                    $latestEnd = $candidate;
                }
            } catch (\Throwable) {
                continue;
            }
        }

        return $latestEnd !== null && $latestEnd->isPast();
    }

    /**
     * @return list<User>
     */
    public function managementRecipients(): array
    {
        $this->loadMissing(['user', 'collaborators']);

        $recipients = collect([$this->user])
            ->merge($this->collaborators)
            ->filter()
            ->unique('id')
            ->values();

        return $recipients->all();
    }

    public function isPublished(): bool
    {
        return $this->status === self::STATUS_PUBLISHED;
    }

    public function eventTypeLabel(): string
    {
        return self::EVENT_TYPES[$this->event_type] ?? 'Pernikahan';
    }

    public function shouldShowWatermark(): bool
    {
        $this->loadMissing('user');
        if (! $this->user) {
            return true;
        }

        $limits = app(\App\Services\PlanLimitService::class)->limits($this->user);

        return (bool) ($limits['show_watermark'] ?? true);
    }

    /**
     * @return array<string, mixed>
     */
    public static function defaultContentForEventType(string $eventType): array
    {
        $base = self::defaultContentAttributes();
        $base['event_type'] = array_key_exists($eventType, self::EVENT_TYPES) ? $eventType : self::EVENT_WEDDING;
        $date = now()->addMonths(2)->format('Y-m-d');

        return match ($base['event_type']) {
            self::EVENT_ENGAGEMENT => array_merge($base, [
                'opening_greeting' => "Assalamu'alaikum Warahmatullahi Wabarakatuh.\nDengan penuh syukur, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pertunangan / lamaran putra-putri kami.",
                'quote' => '“Langkah awal menuju ikatan suci dimulai dari niat baik dan restu kedua keluarga.”',
                'closing_text' => 'Kehadiran dan doa restu Anda menjadi anugerah terindah bagi langkah baru kami.',
                'events' => [
                    [
                        'id' => 'lamaran',
                        'title' => 'Prosesi Lamaran',
                        'date' => $date,
                        'start_time' => '10:00',
                        'end_time' => '12:30',
                        'timezone' => 'Asia/Jakarta',
                        'venue_name' => 'Kediaman Mempelai Wanita',
                        'address' => 'Jl. Cempaka Putih No. 15, Jakarta Pusat',
                        'maps_url' => 'https://maps.google.com/?q=Jakarta+Pusat',
                    ],
                ],
            ]),
            self::EVENT_AQIQAH => array_merge($base, [
                'groom_name' => 'Rayyan Malik Pratama',
                'groom_nickname' => 'Rayyan',
                'groom_parents' => 'Putra tercinta dari Bapak Rizky Pratama & Ibu Nadia Kusuma',
                'bride_name' => 'Keluarga Besar Pratama',
                'bride_nickname' => 'Aqiqah',
                'bride_parents' => 'Mohon doa agar menjadi anak yang saleh, sehat, dan berbakti kepada orang tua.',
                'opening_greeting' => "Assalamu'alaikum Warahmatullahi Wabarakatuh.\nAlhamdulillah telah lahir buah hati kami. Dengan penuh rasa syukur kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri tasyakuran aqiqah putra kami.",
                'quote' => '“Setiap anak tergadai dengan aqiqahnya yang disembelih untuknya pada hari ketujuh, dicukur rambutnya, dan diberi nama.”',
                'closing_text' => 'Terima kasih atas kehadiran dan doa terbaik untuk buah hati kami.',
                'events' => [
                    [
                        'id' => 'aqiqah',
                        'title' => 'Tasyakuran Aqiqah',
                        'date' => $date,
                        'start_time' => '10:00',
                        'end_time' => '13:00',
                        'timezone' => 'Asia/Jakarta',
                        'venue_name' => 'Kediaman Keluarga Pratama',
                        'address' => 'Jl. Kemang Timur No. 18, Jakarta Selatan',
                        'maps_url' => 'https://maps.google.com/?q=Kemang+Jakarta+Selatan',
                    ],
                ],
            ]),
            self::EVENT_KHITANAN => array_merge($base, [
                'groom_name' => 'Arkaan Fathan Wijaya',
                'groom_nickname' => 'Arkaan',
                'groom_parents' => 'Putra pertama dari Bapak Hendra Wijaya & Ibu Ratna Sari',
                'bride_name' => 'Keluarga Besar Wijaya',
                'bride_nickname' => 'Khitanan',
                'bride_parents' => 'Mohon doa restu agar ananda senantiasa sehat, cerdas, dan saleh.',
                'opening_greeting' => "Assalamu'alaikum Warahmatullahi Wabarakatuh.\nDengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri walimatul khitan putra kami.",
                'quote' => '“Semoga menjadi langkah awal menuju kedewasaan yang penuh keberkahan dan kebaikan.”',
                'closing_text' => 'Doa dan kehadiran Bapak/Ibu/Saudara/i merupakan kehormatan bagi keluarga kami.',
                'events' => [
                    [
                        'id' => 'khitanan',
                        'title' => 'Walimatul Khitan',
                        'date' => $date,
                        'start_time' => '10:00',
                        'end_time' => '14:00',
                        'timezone' => 'Asia/Jakarta',
                        'venue_name' => 'Aula Graha Kencana',
                        'address' => 'Jl. Pemuda No. 45, Jakarta Timur',
                        'maps_url' => 'https://maps.google.com/?q=Jakarta+Timur',
                    ],
                ],
            ]),
            self::EVENT_BIRTHDAY => array_merge($base, [
                'groom_name' => 'Alya Maharani',
                'groom_nickname' => 'Alya',
                'groom_parents' => 'Merayakan ulang tahun ke-17 dengan penuh syukur & kebahagiaan',
                'bride_name' => 'Keluarga Maharani',
                'bride_nickname' => '17th',
                'bride_parents' => 'Dress code: Earth tone / krem hangat',
                'opening_greeting' => "Halo teman-teman & keluarga tercinta!\nYuk hadir dan rayakan momen spesial bersama kami di hari ulang tahun ini.",
                'quote' => '“Setiap tahun adalah bab baru yang layak dirayakan bersama orang-orang tersayang.”',
                'closing_text' => 'Sampai jumpa di hari perayaan! Kehadiran Anda membuat suasana semakin hangat.',
                'events' => [
                    [
                        'id' => 'pesta',
                        'title' => 'Jamuan Ulang Tahun',
                        'date' => $date,
                        'start_time' => '18:30',
                        'end_time' => '21:30',
                        'timezone' => 'Asia/Jakarta',
                        'venue_name' => 'Kafe Senja Menteng',
                        'address' => 'Jl. Sunda No. 12, Menteng, Jakarta Pusat',
                        'maps_url' => 'https://maps.google.com/?q=Menteng+Jakarta+Pusat',
                    ],
                ],
            ]),
            default => $base,
        };
    }

    /**
     * @return array<string, bool>
     */
    public static function defaultSectionsVisibility(): array
    {
        return [
            'couple_photos' => true,
            'quote' => true,
            'countdown' => true,
            'gallery' => true,
            'gift' => true,
            'rsvp' => true,
        ];
    }

    /**
     * @return list<array<string, string>>
     */
    public static function defaultEvents(): array
    {
        return [
            [
                'id' => 'akad',
                'title' => 'Akad Nikah',
                'date' => now()->addMonths(2)->format('Y-m-d'),
                'start_time' => '08:00',
                'end_time' => '10:00',
                'timezone' => 'Asia/Jakarta',
                'venue_name' => 'Masjid Agung Al-Azhar',
                'address' => 'Jl. Sisingamangaraja No. 1, Kebayoran Baru, Jakarta Selatan',
                'maps_url' => 'https://maps.google.com/?q=Masjid+Agung+Al+Azhar+Jakarta',
            ],
            [
                'id' => 'resepsi',
                'title' => 'Resepsi Pernikahan',
                'date' => now()->addMonths(2)->format('Y-m-d'),
                'start_time' => '11:00',
                'end_time' => '14:00',
                'timezone' => 'Asia/Jakarta',
                'venue_name' => 'Glass House Plataran Menteng',
                'address' => 'Jl. HOS. Cokroaminoto No. 42, Menteng, Jakarta Pusat',
                'maps_url' => 'https://maps.google.com/?q=Plataran+Menteng+Jakarta',
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function defaultContentAttributes(): array
    {
        return [
            'event_type' => 'wedding',
            'status' => self::STATUS_DRAFT,
            'theme_palette' => 'template_default',
            'theme_font' => 'template_default',
            'sections_visibility' => self::defaultSectionsVisibility(),
            'groom_name' => 'Rizky Pratama Wijaya, S.T.',
            'groom_nickname' => 'Rizky',
            'groom_parents' => 'Putra pertama dari Bapak Hendra Wijaya & Ibu Ratna Sari',
            'bride_name' => 'Nadia Kusuma Wardhani, S.Ars.',
            'bride_nickname' => 'Nadia',
            'bride_parents' => 'Putri kedua dari Bapak Bambang Kusuma & Ibu Dewi Lestari',
            'opening_greeting' => "Assalamu'alaikum Warahmatullahi Wabarakatuh.\nDengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami.",
            'quote' => '“Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.” — QS. Ar-Rum: 21',
            'closing_text' => 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu.',
            'events' => self::defaultEvents(),
            'gallery' => [],
            'music_enabled' => false,
            'gift_accounts' => [
                [
                    'bank' => 'BCA',
                    'account_number' => '5240981234',
                    'account_name' => 'Rizky Pratama Wijaya',
                ],
            ],
            'gift_address' => 'Jl. Kemang Timur No. 18, Pasar Minggu, Jakarta Selatan 12510',
        ];
    }

    public static function generateUniqueSlug(string $baseText): string
    {
        $base = Str::slug($baseText) ?: 'undangan-kami';
        $candidate = $base;
        $counter = 2;

        while (
            self::where('slug', $candidate)->exists()
            || SlugRedirect::where('old_slug', $candidate)->exists()
        ) {
            $candidate = "{$base}-{$counter}";
            $counter++;
        }

        return $candidate;
    }
}

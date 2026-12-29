<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'google_id',
        'avatar',
        'plan',
        'role',
        'plan_id',
        'plan_expires_at',
        'password',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'plan_expires_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function invitations(): HasMany
    {
        return $this->hasMany(Invitation::class);
    }

    public function collaboratedInvitations(): BelongsToMany
    {
        return $this->belongsToMany(Invitation::class, 'invitation_collaborators')
            ->withPivot('role')
            ->withTimestamps();
    }

    public function canHideWatermark(): bool
    {
        return ! app(\App\Services\PlanLimitService::class)->showWatermark($this);
    }

    public function canUseProFeatures(): bool
    {
        $limits = app(\App\Services\PlanLimitService::class)->limits($this);

        return (bool) ($limits['allow_pdf_export'] || $limits['allow_pro_templates']);
    }

    public function isVendor(): bool
    {
        $planSlug = $this->plan()->value('slug');

        return $planSlug === 'eksklusif' || ($planSlug === null && $this->getAttribute('plan') === 'vendor');
    }

    public function plan(): BelongsTo
    {
        return $this->belongsTo(Plan::class);
    }

    public function isAdmin(): bool
    {
        return ($this->role ?? 'user') === 'admin';
    }
}

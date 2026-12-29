<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InvitationCollaborator extends Model
{
    public const ROLE_EDITOR = 'editor';

    public const ROLE_PANITIA = 'panitia';

    protected $fillable = [
        'invitation_id',
        'user_id',
        'role',
    ];

    public function invitation(): BelongsTo
    {
        return $this->belongsTo(Invitation::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

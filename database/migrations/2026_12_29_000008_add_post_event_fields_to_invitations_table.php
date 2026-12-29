<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('invitations', function (Blueprint $table): void {
            $table->boolean('thank_you_enabled')->default(false)->after('gift_address');
            $table->text('thank_you_message')->nullable()->after('thank_you_enabled');
            $table->boolean('guest_album_enabled')->default(false)->after('thank_you_message');
        });
    }

    public function down(): void
    {
        Schema::table('invitations', function (Blueprint $table): void {
            $table->dropColumn([
                'thank_you_enabled',
                'thank_you_message',
                'guest_album_enabled',
            ]);
        });
    }
};

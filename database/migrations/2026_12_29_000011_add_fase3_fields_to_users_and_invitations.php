<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('google_id')->nullable()->unique()->after('email');
            $table->string('avatar')->nullable()->after('google_id');
            $table->string('plan', 20)->default('free')->after('avatar');
        });

        Schema::table('invitations', function (Blueprint $table): void {
            $table->boolean('hide_watermark')->default(false)->after('guest_album_enabled');
            $table->string('client_name', 120)->nullable()->after('hide_watermark');
            $table->string('client_review_token', 64)->nullable()->unique()->after('client_name');
            $table->string('client_approval_status', 24)->default('none')->after('client_review_token');
            $table->text('client_approval_note')->nullable()->after('client_approval_status');
            $table->timestamp('client_approved_at')->nullable()->after('client_approval_note');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn(['google_id', 'avatar', 'plan']);
        });

        Schema::table('invitations', function (Blueprint $table): void {
            $table->dropColumn([
                'hide_watermark',
                'client_name',
                'client_review_token',
                'client_approval_status',
                'client_approval_note',
                'client_approved_at',
            ]);
        });
    }
};

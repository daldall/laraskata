<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invitations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('template_id')->constrained()->restrictOnDelete();
            $table->string('event_type')->default('wedding');
            $table->string('slug')->unique();
            $table->string('status')->default('draft');
            $table->timestamp('published_at')->nullable();

            $table->string('theme_palette')->default('template_default');
            $table->string('custom_accent_color', 7)->nullable();
            $table->string('theme_font')->default('template_default');
            $table->json('sections_visibility');

            $table->string('groom_name');
            $table->string('groom_nickname');
            $table->string('groom_parents')->nullable();
            $table->string('groom_photo')->nullable();
            $table->string('bride_name');
            $table->string('bride_nickname');
            $table->string('bride_parents')->nullable();
            $table->string('bride_photo')->nullable();
            $table->string('cover_photo')->nullable();
            $table->text('opening_greeting')->nullable();
            $table->text('quote')->nullable();
            $table->text('closing_text')->nullable();

            $table->json('events');
            $table->json('gallery')->nullable();

            $table->boolean('music_enabled')->default(false);
            $table->string('music_path')->nullable();
            $table->string('music_title')->nullable();

            $table->json('gift_accounts')->nullable();
            $table->string('qris_path')->nullable();
            $table->text('gift_address')->nullable();

            $table->timestamps();

            $table->index(['user_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('invitations');
    }
};

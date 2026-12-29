<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('guest_photos', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('invitation_id')->constrained()->cascadeOnDelete();
            $table->foreignId('guest_id')->nullable()->constrained()->nullOnDelete();
            $table->string('uploader_name', 80)->nullable();
            $table->string('caption', 200)->nullable();
            $table->string('path');
            $table->boolean('is_approved')->default(false);
            $table->timestamps();

            $table->index(['invitation_id', 'is_approved']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('guest_photos');
    }
};

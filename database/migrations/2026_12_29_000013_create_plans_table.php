<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('plans', function (Blueprint $table): void {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('tagline')->nullable();
            $table->unsignedInteger('price')->default(0);
            $table->unsignedInteger('duration_days')->nullable();
            $table->json('limits');
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->string('role', 20)->default('user')->index()->after('plan');
            $table->foreignId('plan_id')->nullable()->after('role')->nullOnDelete()->constrained('plans');
            $table->timestamp('plan_expires_at')->nullable()->after('plan_id');
        });

        Schema::table('templates', function (Blueprint $table): void {
            $table->string('tier', 10)->default('free')->after('is_active');
            $table->string('badge_label')->nullable()->after('tier');
            $table->integer('sort_order')->default(0)->after('badge_label');
        });
    }

    public function down(): void
    {
        Schema::table('templates', function (Blueprint $table): void {
            $table->dropColumn(['tier', 'badge_label', 'sort_order']);
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('plan_id');
            $table->dropColumn(['role', 'plan_expires_at']);
        });

        Schema::dropIfExists('plans');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('articles', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('kicker')->nullable();
            $table->string('title');
            $table->text('excerpt')->nullable();
            $table->string('author')->default('Studio ÉPURE');
            $table->unsignedTinyInteger('reading_time')->default(5);
            $table->string('cover_tone')->default('prime');
            $table->string('cover_label')->nullable();
            $table->json('blocks')->nullable();
            $table->string('status')->default('draft'); // draft | published
            $table->date('published_at')->nullable();
            $table->text('seo_description')->nullable();
            $table->timestamps();

            $table->index(['status', 'published_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('articles');
    }
};

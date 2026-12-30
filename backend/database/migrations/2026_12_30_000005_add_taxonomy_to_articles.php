<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('articles', function (Blueprint $table) {
            // Facultatifs en base : un brouillon reste enregistrable, l'admin les exige à la publication.
            $table->string('category')->nullable();
            $table->string('service')->nullable();
            $table->string('study')->nullable();
            $table->string('locale', 5)->default('fr');
        });
    }

    public function down(): void
    {
        Schema::table('articles', function (Blueprint $table) {
            $table->dropColumn(['category', 'service', 'study', 'locale']);
        });
    }
};

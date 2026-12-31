<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', fn (Blueprint $table) => $table->json('protection')->nullable()->after('costs'));

        // Site déjà en service : rien n'est publié sans relecture, `content:import` montre puis écrit le contenu.
        if (DB::table('pages')->where('slug', 'home')->exists()) {
            return;
        }
        foreach (json_decode(file_get_contents(database_path('data/services.json')), true, flags: JSON_THROW_ON_ERROR) as $service) {
            DB::table('services')->where('slug', $service['slug'])->update(['protection' => json_encode($service['protection'], JSON_THROW_ON_ERROR)]);
        }
    }

    public function down(): void
    {
        Schema::table('services', fn (Blueprint $table) => $table->dropColumn('protection'));
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            foreach (['name', 'title', 'need', 'description'] as $column) {
                $table->string($column);
            }
            $table->text('lead');
            $table->text('body');
            foreach (['offers', 'examples', 'steps', 'costs', 'faq'] as $column) {
                $table->json($column);
            }
            $table->unsignedSmallInteger('position')->default(99);
            $table->boolean('is_published')->default(false);
            $table->timestamps();
        });

        // Ici et non dans un seeder : la production n'amorce que la home, et `db:seed` ne doit pas écraser l'admin.
        $position = 0;
        foreach (['services' => true, 'services-drafts' => false] as $file => $published) {
            $services = json_decode(file_get_contents(database_path("data/$file.json")), true, flags: JSON_THROW_ON_ERROR);
            foreach ($services as $service) {
                unset($service['protection']); // colonne ajoutée par une migration suivante
                DB::table('services')->insert([
                    ...array_map(fn ($v) => is_array($v) ? json_encode($v, JSON_THROW_ON_ERROR) : $v, $service),
                    'position' => $position++, 'is_published' => $published, 'created_at' => now(), 'updated_at' => now(),
                ]);
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('services');
    }
};

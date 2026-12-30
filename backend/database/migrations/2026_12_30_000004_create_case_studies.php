<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('case_studies', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            foreach (['name', 'title', 'description'] as $column) {
                $table->string($column);
            }
            foreach (['lead', 'problem', 'role', 'solution'] as $column) {
                $table->text($column);
            }
            foreach (['context', 'audience', 'architecture', 'lessons', 'next'] as $column) {
                $table->text($column)->nullable();
            }
            foreach (['constraints', 'decisions', 'tools', 'difficulties', 'results', 'services'] as $column) {
                $table->json($column);
            }
            $table->unsignedSmallInteger('position')->default(99);
            $table->boolean('is_published')->default(false);
            $table->timestamps();
        });

        // Ici et non dans un seeder, comme les prestations : `db:seed` ne doit pas écraser l'admin.
        $position = 0;
        foreach (['case-studies' => true, 'case-studies-drafts' => false] as $file => $published) {
            $studies = json_decode(file_get_contents(database_path("data/$file.json")), true, flags: JSON_THROW_ON_ERROR);
            foreach ($studies as $study) {
                DB::table('case_studies')->insert([
                    ...array_map(fn ($v) => is_array($v) ? json_encode($v, JSON_THROW_ON_ERROR) : $v, $study),
                    'position' => $position++, 'is_published' => $published, 'created_at' => now(), 'updated_at' => now(),
                ]);
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('case_studies');
    }
};

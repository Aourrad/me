<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_requests', function (Blueprint $table) {
            $table->id();
            $table->uuid('submission_id')->unique();
            $table->string('reference', 10)->unique();
            $table->string('name', 120);
            $table->string('email', 254);
            $table->string('phone', 30)->nullable();
            $table->string('customer_type', 20);
            $table->string('company', 160)->nullable();
            $table->json('project_types');
            $table->string('project_stage');
            $table->text('description');
            $table->text('objectives')->nullable();
            $table->string('existing_url', 500)->nullable();
            $table->text('desired_features')->nullable();
            $table->string('budget_range')->nullable();
            $table->string('desired_deadline', 120)->nullable();
            $table->string('hosting_required', 10)->nullable();
            $table->string('maintenance_required', 10)->nullable();
            $table->string('preferred_contact', 10);
            $table->string('availability', 200)->nullable();
            $table->string('privacy_notice_version', 10);
            $table->string('status', 20)->default('new')->index();
            $table->timestamp('notified_at')->nullable();
            $table->timestamp('acknowledged_at')->nullable();
            $table->string('mail_error')->nullable();
            $table->timestamps();
            $table->index('created_at');
            $table->index('updated_at');
        });

        Schema::create('project_request_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_request_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('type', 10);
            $table->string('from_status', 20)->nullable();
            $table->string('to_status', 20)->nullable();
            $table->text('note')->nullable();
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('project_request_options', function (Blueprint $table) {
            $table->id();
            $table->string('kind', 10);
            $table->string('slug', 60);
            $table->string('label', 80);
            $table->unsignedSmallInteger('position')->default(0);
            $table->boolean('is_active')->default(true);
            $table->unique(['kind', 'slug']);
        });

        // Ici et non dans un seeder : le formulaire doit marcher sans seed, et `db:seed` ne doit pas écraser l'admin.
        // Les prestations reprennent les adresses /services/… prévues. Aucune tranche de budget au départ.
        $options = [
            'type' => [
                'creation-site-internet' => 'Site internet',
                'e-commerce' => 'Boutique en ligne',
                'application-web' => 'Application web',
                'application-mobile' => 'Application mobile',
                'identite-visuelle' => 'Identité visuelle',
                'architecture-conseil' => 'Architecture et conseil',
                'infrastructure-hebergement' => 'Hébergement et maintenance',
                'accompagnement-numerique' => 'Accompagnement numérique',
                'intelligence-artificielle' => 'Intelligence artificielle',
                'a-definir' => 'Je ne sais pas encore',
            ],
            'stage' => [
                'idee' => 'Une idée',
                'besoin-decrit' => 'Un besoin déjà décrit',
                'projet-commence' => 'Un projet commencé',
                'existant' => 'Un site ou une application à faire évoluer',
                'a-definir' => 'Je ne sais pas encore',
            ],
        ];
        foreach ($options as $kind => $items) {
            $position = 0;
            foreach ($items as $slug => $label) {
                DB::table('project_request_options')->insert(compact('kind', 'slug', 'label') + ['position' => $position++]);
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('project_request_options');
        Schema::dropIfExists('project_request_events');
        Schema::dropIfExists('project_requests');
    }
};

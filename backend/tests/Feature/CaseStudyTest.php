<?php

namespace Tests\Feature;

use App\Filament\Resources\CaseStudyResource\Pages\ManageCaseStudies;
use App\Models\CaseStudy;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

class CaseStudyTest extends TestCase
{
    use RefreshDatabase;

    private const DRAFTS = ['identite-centralisee', 'industrialisation-devops', 'assistant-documentaire'];

    private function admin(): void
    {
        config(['admin.email' => 'admin@test.local']);
        $this->actingAs(User::create(['name' => 'Admin', 'email' => 'admin@test.local', 'password' => 'x']));
    }

    private function slugs(): array
    {
        return $this->getJson('/api/v1/case-studies')->assertOk()->json('*.slug');
    }

    public function test_api_returns_the_shipped_study_and_no_draft(): void
    {
        $shipped = json_decode(file_get_contents(database_path('data/case-studies.json')), true, flags: JSON_THROW_ON_ERROR);

        $this->assertEquals($shipped, $this->getJson('/api/v1/case-studies')->assertOk()->json());
        $this->assertEqualsCanonicalizing(self::DRAFTS, CaseStudy::where('is_published', false)->pluck('slug')->all());
    }

    public function test_seeding_again_keeps_admin_changes(): void
    {
        CaseStudy::where('slug', 'epure')->update(['is_published' => false]);
        $this->seed(DatabaseSeeder::class);

        $this->assertSame(4, CaseStudy::count());
        $this->assertSame([], $this->slugs());
    }

    public function test_admin_only(): void
    {
        $this->get('/admin/case-studies')->assertRedirect('/admin/login');
        $this->admin();
        $this->get('/admin/case-studies')->assertOk()->assertSee('Connexion unique');
    }

    public function test_publishing_requires_the_confirmation(): void
    {
        $this->admin();
        $draft = CaseStudy::firstWhere('slug', 'identite-centralisee');

        Livewire::test(ManageCaseStudies::class)
            ->callTableAction('publish', $draft, ['confirmed' => false])
            ->assertHasTableActionErrors(['confirmed']);
        $this->assertSame(['epure'], $this->slugs());

        Livewire::test(ManageCaseStudies::class)
            ->callTableAction('publish', $draft, ['confirmed' => true])
            ->assertHasNoTableActionErrors();
        $this->assertSame(['epure', 'identite-centralisee'], $this->slugs());

        Livewire::test(ManageCaseStudies::class)->callTableAction('unpublish', $draft->refresh());
        $this->assertSame(['epure'], $this->slugs());
    }

    public function test_editing_a_published_study_requires_the_confirmation(): void
    {
        $this->admin();
        $page = Livewire::test(ManageCaseStudies::class);
        $page->callTableAction('edit', CaseStudy::firstWhere('slug', 'epure'), ['name' => 'Nom modifié'])
            ->assertHasTableActionErrors(['confirmed']);

        $this->assertDatabaseMissing('case_studies', ['name' => 'Nom modifié']);
    }

    public function test_every_study_can_be_saved_unchanged(): void
    {
        $this->admin();
        foreach (CaseStudy::all() as $study) {
            $before = $study->only(CaseStudy::PUBLIC);
            Livewire::test(ManageCaseStudies::class)->callTableAction('edit', $study, $study->is_published ? ['confirmed' => true] : [])->assertHasNoTableActionErrors();
            $after = $study->fresh()->only(CaseStudy::PUBLIC);
            $this->assertEquals($before, $after, $study->slug);
            // assertEquals confond null et '' ; la garde du front refuse ''.
            $this->assertNotContains('', $after, $study->slug);
        }
    }

    public function test_emptied_sections_stay_in_the_contract(): void
    {
        $this->admin();
        Livewire::test(ManageCaseStudies::class)->callTableAction('edit', CaseStudy::firstWhere('slug', 'epure'), [
            'context' => '', 'lessons' => '', 'decisions' => [], 'tools' => [], 'services' => [], 'confirmed' => true,
        ])->assertHasNoTableActionErrors();

        $study = $this->getJson('/api/v1/case-studies')->json('0');
        $this->assertNull($study['context']);
        $this->assertNull($study['lessons']);
        foreach (['decisions', 'tools', 'services'] as $list) {
            $this->assertSame([], $study[$list], $list);
        }
    }

    public function test_incomplete_study_is_refused(): void
    {
        $this->admin();
        Livewire::test(ManageCaseStudies::class)
            ->callTableAction('edit', CaseStudy::first(), ['problem' => '', 'role' => '', 'solution' => '', 'description' => ''])
            ->assertHasTableActionErrors(['problem', 'role', 'solution', 'description']);
        Livewire::test(ManageCaseStudies::class)
            ->callAction('create', ['slug' => 'Mauvaise adresse/'])
            ->assertHasActionErrors(['slug', 'name']);
        $this->assertSame(4, CaseStudy::count());
    }

    public function test_a_new_study_starts_as_a_draft(): void
    {
        $this->admin();
        Livewire::test(ManageCaseStudies::class)->callAction('create', [
            'name' => 'Essai', 'slug' => 'essai', 'title' => 'Essai', 'lead' => 'x', 'problem' => 'x', 'role' => 'x', 'solution' => 'x', 'description' => 'x',
        ])->assertHasNoActionErrors();

        $this->assertDatabaseHas('case_studies', ['slug' => 'essai', 'is_published' => false]);
        $this->assertSame(['epure'], $this->slugs());
    }
}

<?php

namespace Tests\Feature;

use App\Filament\Pages\HomeContent;
use App\Models\Article;
use App\Models\ContentRevision;
use App\Models\Page;
use App\Models\Service;
use App\Models\User;
use Database\Seeders\HomeContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

class ContentVersioningTest extends TestCase
{
    use RefreshDatabase;

    private array $source;

    protected function setUp(): void
    {
        parent::setUp();
        $this->source = json_decode(file_get_contents(database_path('data/home-content.json')), true);
    }

    /** Contenu d'avant les champs facultatifs, avec un titre modifié en base. */
    private function oldContent(): array
    {
        $old = $this->source;
        unset($old['hero'], $old['footer'], $old['parcours'], $old['iaPage'], $old['faq'], $old['about']['skills'], $old['projets']['items'][0]['detail'], $old['stack']['items'][0]['plain']);
        $old['about']['title'] = 'Titre saisi en base';

        return $old;
    }

    private function home(array $sections): Page
    {
        return Page::create(['slug' => 'home', 'title' => 'Home', 'sections' => $sections]);
    }

    public function test_import_links_waiting_cards_and_keeps_chosen_links(): void
    {
        $old = $this->source;
        $old['projets']['items'][0]['href'] = '#projets';
        $old['projets']['items'][1]['href'] = 'https://exemple.fr';
        $old['projets']['items'][2]['href'] = '#projets';
        $old['projets']['items'][2]['h'] = 'Projet ajouté dans l’admin';
        $page = $this->home($old);

        $this->artisan('content:import', ['--apply' => true])->assertSuccessful();

        $this->assertSame(['/projets/identite-centralisee', 'https://exemple.fr', '#projets'], array_column($page->refresh()->sections['projets']['items'], 'href'));
    }

    public function test_import_is_a_dry_run_by_default(): void
    {
        $page = $this->home($this->oldContent());

        $this->artisan('content:import')
            ->expectsOutputToContain('faq')
            ->expectsOutputToContain('about.skills')
            ->assertSuccessful();

        $this->assertEquals($this->oldContent(), $page->refresh()->sections);
        $this->assertSame(1, $page->content_version);
        $this->assertSame(0, ContentRevision::count());
    }

    public function test_applied_import_only_adds_missing_keys_after_saving(): void
    {
        $page = $this->home($this->oldContent());

        $this->artisan('content:import', ['--apply' => true])->assertSuccessful();

        $expected = $this->source;
        $expected['about']['title'] = 'Titre saisi en base';
        $this->assertEquals($expected, $page->refresh()->sections);
        $this->assertSame(2, $page->content_version);
        $revision = ContentRevision::sole();
        $this->assertSame([1, 'import'], [$revision->version, $revision->reason]);
        $this->assertEquals($this->oldContent(), $revision->sections);

        // Plus rien à ajouter : pas de nouvelle version.
        $this->artisan('content:import', ['--apply' => true])->assertSuccessful();
        $this->assertSame(2, $page->refresh()->content_version);
    }

    public function test_named_block_is_replaced_only_on_request_and_can_be_restored(): void
    {
        $old = $this->source;
        $old['ia']['title'] = 'Ancien titre';
        $old['about']['title'] = 'Titre saisi en base';
        $page = $this->home($old);

        $this->artisan('content:import', ['--replace' => ['inconnu'], '--apply' => true])->assertFailed();
        $this->artisan('content:import', ['--apply' => true])->assertSuccessful();
        $this->artisan('content:import', ['--replace' => ['ia']])->expectsOutputToContain('ia (remplacé)')->assertSuccessful();
        $this->assertEquals($old, $page->refresh()->sections);

        $this->artisan('content:import', ['--replace' => ['ia'], '--apply' => true])->assertSuccessful();
        $this->assertEquals([...$old, 'ia' => $this->source['ia']], $page->refresh()->sections);
        $this->assertEquals($old, ContentRevision::sole()->sections);
    }

    public function test_import_shows_then_fills_only_untouched_protection(): void
    {
        $page = $this->home($this->source);
        $hosting = Service::firstWhere('slug', 'infrastructure-hebergement');
        $shipped = $hosting->protection;
        $hosting->update(['protection' => null]); // site en service avant ce champ

        $this->artisan('content:import')->expectsOutputToContain('services[infrastructure-hebergement].protection')->assertSuccessful();
        $this->assertNull($hosting->refresh()->protection);

        $this->artisan('content:import', ['--apply' => true])->assertSuccessful();
        $this->assertEquals($shipped, $hosting->refresh()->protection);
        $this->assertSame([1, 0], [$page->refresh()->content_version, ContentRevision::count()]);

        $hosting->update(['protection' => []]);
        $this->artisan('content:import', ['--apply' => true])->assertSuccessful();
        $this->assertSame([], $hosting->refresh()->protection);
    }

    public function test_protection_column_stays_empty_on_a_running_site(): void
    {
        $this->home($this->source);
        $migration = require database_path('migrations/2026_12_31_000001_add_protection_to_services.php');
        $migration->down();
        $migration->up();

        $this->assertSame(0, Service::whereNotNull('protection')->count());
    }

    public function test_import_never_gives_a_detail_to_another_project(): void
    {
        $old = $this->oldContent();
        $old['projets']['items'][0]['h'] = 'Un autre projet à la même place';
        $page = $this->home($old);

        $this->artisan('content:import', ['--apply' => true])->assertSuccessful();

        $this->assertArrayNotHasKey('detail', $page->refresh()->sections['projets']['items'][0]);
    }

    public function test_import_is_refused_when_the_result_would_be_invalid(): void
    {
        $broken = $this->oldContent();
        $broken['about']['title'] = '';
        $page = $this->home($broken);

        $this->artisan('content:import', ['--apply' => true])->assertFailed();

        $this->assertEquals($broken, $page->refresh()->sections);
        $this->assertSame(0, ContentRevision::count());
    }

    public function test_import_is_refused_without_content(): void
    {
        $this->artisan('content:import', ['--apply' => true])->assertFailed();

        $this->assertSame(0, Page::count());
    }

    public function test_save_keeps_the_previous_version_and_it_can_be_restored(): void
    {
        $this->seed(HomeContentSeeder::class);
        $this->actingAs($admin = User::create(['name' => 'Admin', 'email' => 'admin@test.local', 'password' => 'secret']));

        Livewire::test(HomeContent::class)->set('data.about.title', 'Titre édité')->call('save')->assertHasNoErrors();

        $revision = ContentRevision::sole();
        $this->assertSame([1, 'save', $admin->id], [$revision->version, $revision->reason, $revision->user_id]);
        $this->assertSame($this->source['about']['title'], $revision->sections['about']['title']);

        Livewire::test(HomeContent::class)
            ->callAction('restore', data: ['revision' => $revision->id])
            ->assertHasNoActionErrors()
            ->assertSet('data.about.title', $this->source['about']['title']);

        $page = Page::where('slug', 'home')->sole();
        $this->assertSame($this->source['about']['title'], $page->sections['about']['title']);
        $this->assertSame(3, $page->content_version);
        $this->assertSame('restore', ContentRevision::latest('id')->first()->reason);
    }

    public function test_an_invalid_version_is_not_restored(): void
    {
        $page = $this->home($this->source);
        $revision = ContentRevision::create(['page_id' => $page->id, 'version' => 1, 'sections' => ['about' => []], 'reason' => 'save']);
        $this->actingAs(User::create(['name' => 'Admin', 'email' => 'admin@test.local', 'password' => 'secret']));

        Livewire::test(HomeContent::class)->callAction('restore', data: ['revision' => $revision->id])
            ->assertNotified('Version invalide, rien n’est restauré');

        $this->assertEquals($this->source, $page->refresh()->sections);
    }

    public function test_production_seed_creates_no_demo_content(): void
    {
        $this->app->detectEnvironment(fn () => 'production');
        config(['admin.password' => 'a-long-test-password']);

        $this->artisan('db:seed', ['--force' => true])->assertSuccessful();

        $this->assertSame(0, Article::count());
        $this->assertSame(['home'], Page::pluck('slug')->all());
    }
}

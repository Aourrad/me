<?php

namespace Tests\Feature;

use App\Filament\Resources\ServiceResource\Pages\ManageServices;
use App\Models\Service;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

class ServiceTest extends TestCase
{
    use RefreshDatabase;

    private const DRAFTS = ['e-commerce', 'application-mobile', 'identite-visuelle'];

    private function admin(): void
    {
        config(['admin.email' => 'admin@test.local']);
        $this->actingAs(User::create(['name' => 'Admin', 'email' => 'admin@test.local', 'password' => 'x']));
    }

    public function test_api_returns_the_shipped_services_and_no_draft(): void
    {
        $shipped = json_decode(file_get_contents(database_path('data/services.json')), true, flags: JSON_THROW_ON_ERROR);

        // assertEquals : l'ordre des clés ne compte pas, et rien d'autre ne sort (ni id, ni état).
        $this->assertEquals($shipped, $this->getJson('/api/v1/services')->assertOk()->json());
        $this->assertEqualsCanonicalizing(self::DRAFTS, Service::where('is_published', false)->pluck('slug')->all());
    }

    public function test_seeding_again_keeps_admin_changes(): void
    {
        Service::where('slug', 'application-web')->update(['title' => 'Modifié', 'is_published' => false]);
        $this->seed(DatabaseSeeder::class);

        $this->assertSame(8, Service::count());
        $this->assertNotContains('application-web', $this->getJson('/api/v1/services')->json('*.slug'));
    }

    public function test_admin_only(): void
    {
        $this->get('/admin/services')->assertRedirect('/admin/login');
        $this->admin();
        $this->get('/admin/services')->assertOk()->assertSee('Boutique en ligne');
    }

    public function test_one_click_publishes_and_order_follows_the_admin(): void
    {
        $this->admin();
        $shop = Service::firstWhere('slug', 'e-commerce');
        $order = [$shop->id, ...Service::whereKeyNot($shop->id)->orderBy('position')->pluck('id')];
        Livewire::test(ManageServices::class)
            ->call('updateTableColumnState', 'is_published', (string) $shop->id, true)
            ->call('reorderTable', array_map(strval(...), $order));

        $slugs = $this->getJson('/api/v1/services')->json('*.slug');
        $this->assertCount(6, $slugs);
        $this->assertSame('e-commerce', $slugs[0]);
    }

    public function test_every_shipped_service_can_be_saved_unchanged(): void
    {
        $this->admin();
        foreach (Service::all() as $service) {
            $before = $service->only(Service::PUBLIC);
            Livewire::test(ManageServices::class)->callTableAction('edit', $service)->assertHasNoTableActionErrors();
            $this->assertEquals($before, $service->fresh()->only(Service::PUBLIC), $service->slug);
            $this->assertSame($before['protection'] === null, $service->fresh()->protection === null, $service->slug);
        }
    }

    public function test_protection_needs_a_known_scope_and_can_be_emptied(): void
    {
        $this->admin();
        $hosting = Service::firstWhere('slug', 'infrastructure-hebergement');
        $this->assertCount(11, $hosting->protection);
        $row = ['k' => 'Mesure', 'p' => 'Texte'];
        Livewire::test(ManageServices::class)
            ->callTableAction('edit', $hosting, ['protection' => [[...$row, 'scope' => null]]])->assertHasTableActionErrors();
        $this->assertCount(11, $hosting->fresh()->protection);
        Livewire::test(ManageServices::class)->callTableAction('edit', $hosting, ['protection' => []])->assertHasNoTableActionErrors();
        $this->assertSame([], $hosting->fresh()->protection);
    }

    public function test_thin_or_incomplete_service_is_refused(): void
    {
        $this->admin();
        Livewire::test(ManageServices::class)
            ->callTableAction('edit', Service::first(), ['body' => 'Trop court.', 'offers' => [], 'steps' => [], 'costs' => [], 'description' => ''])
            ->assertHasTableActionErrors(['body', 'offers', 'steps', 'costs', 'description']);
        Livewire::test(ManageServices::class)
            ->callAction('create', ['slug' => 'Mauvaise adresse/'])
            ->assertHasActionErrors(['slug', 'name']);
        $this->assertSame(8, Service::count());
    }
}

<?php

namespace Tests\Feature;

use App\Filament\Pages\HomeContent;
use App\Models\User;
use App\Support\HomeContentRules;
use Database\Seeders\HomeContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Validator;
use Livewire\Livewire;
use Tests\TestCase;

class HomeContentPageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(HomeContentSeeder::class);
        $this->actingAs(User::create(['name' => 'Admin', 'email' => 'admin@test.local', 'password' => 'secret']));
    }

    public function test_save_produces_a_contract_valid_response(): void
    {
        Livewire::test(HomeContent::class)
            ->set('data.about.title', 'Titre édité')
            ->call('save')
            ->assertHasNoErrors();

        $json = $this->getJson('/api/v1/home')->assertOk()->json();

        $this->assertSame('Titre édité', $json['about']['title']);
        $this->assertTrue(array_is_list($json['projets']['items']));
        $this->assertTrue(array_is_list($json['methode']['steps']));
        $this->assertStringNotContainsString('null', json_encode($json));
        $this->assertTrue(Validator::make($json, HomeContentRules::rules())->passes());
    }

    public function test_fourth_step_is_refused(): void
    {
        $steps = HomeContentRules::normalize($this->homeFixture())['methode']['steps'];
        $steps[] = ['b' => 'Suivi', 'p' => 'Une étape de trop.'];

        Livewire::test(HomeContent::class)
            ->set('data.methode.steps', $steps)
            ->call('save')
            ->assertHasErrors();

        $this->getJson('/api/v1/home')->assertJsonCount(3, 'methode.steps');
    }

    public function test_javascript_link_is_refused(): void
    {
        $items = $this->homeFixture()['projets']['items'];
        $items[0]['href'] = 'javascript:alert(1)';

        Livewire::test(HomeContent::class)
            ->set('data.projets.items', $items)
            ->call('save')
            ->assertHasErrors();
    }
}

<?php

namespace Tests\Feature;

use App\Filament\Pages\HomeContent;
use App\Models\Page;
use App\Models\User;
use App\Support\HomeContentRules;
use Database\Seeders\HomeContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Validator;
use Livewire\Livewire;
use PHPUnit\Framework\Attributes\DataProvider;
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

    public function test_saving_without_change_keeps_every_field(): void
    {
        $before = $this->getJson('/api/v1/home')->json();

        Livewire::test(HomeContent::class)->call('save')->assertHasNoErrors();

        $this->assertArrayHasKey('example', $before['ia']['nodes'][0]);
        $this->assertEquals($before, $this->getJson('/api/v1/home')->json());
    }

    public function test_faq_title_without_question_is_refused(): void
    {
        Livewire::test(HomeContent::class)
            ->set('data.faq.items', [])
            ->call('save')
            ->assertHasErrors(['data.faq.items']);
    }

    public function test_faq_without_title_is_refused(): void
    {
        Livewire::test(HomeContent::class)
            ->set('data.faq.title', '')
            ->call('save')
            ->assertHasErrors(['data.faq.title']);
    }

    public function test_incomplete_project_detail_is_refused(): void
    {
        $page = Livewire::test(HomeContent::class);
        $item = array_key_first($page->get('data.projets.items'));

        $page->set("data.projets.items.$item.detail.decision", '')
            ->call('save')
            ->assertHasErrors(["data.projets.items.$item.detail.decision"]);
    }

    public function test_optional_blocks_can_all_be_emptied(): void
    {
        Livewire::test(HomeContent::class)
            ->set('data.faq.title', '')
            ->set('data.faq.items', [])
            ->set('data.about.skills', [])
            ->set('data.hero', ['tagline' => '', 'lead' => '', 'mark' => ''])
            ->set('data.footer', ['title' => '', 'body' => ''])
            ->set('data.parcours.items', [])
            ->set('data.iaPage', ['title' => '', 'lead' => '', 'notions' => [], 'rules' => []])
            ->call('save')
            ->assertHasNoErrors();

        $this->getJson('/api/v1/home')->assertOk()->assertJsonMissingPath('faq')->assertJsonMissingPath('about.skills')
            ->assertJsonMissingPath('hero')->assertJsonMissingPath('footer')->assertJsonMissingPath('parcours')
            ->assertJsonMissingPath('iaPage');
    }

    public function test_older_content_shows_the_default_blocks_so_that_none_is_lost(): void
    {
        $old = $this->homeFixture();
        unset($old['hero'], $old['footer'], $old['parcours'], $old['iaPage'], $old['ia']['nodes'][0]['example']);
        Page::where('slug', 'home')->first()->update(['sections' => $old]);

        Livewire::test(HomeContent::class)
            ->assertCount('data.parcours.items', 5)
            ->assertCount('data.iaPage.notions', 5)
            ->set('data.parcours.items.nouvelle', ['period' => '2027', 'company' => 'C', 'role' => 'R', 'text' => 'T'])
            ->call('save')
            ->assertHasNoErrors();

        $this->getJson('/api/v1/home')->assertJsonCount(6, 'parcours.items')
            ->assertJsonMissingPath('ia.nodes.0.example')
            ->assertJsonPath('hero.tagline', $this->homeFixture()['hero']['tagline']);
    }

    public function test_a_half_filled_block_is_refused_on_its_field(): void
    {
        Livewire::test(HomeContent::class)
            ->set('data.hero.lead', '')
            ->set('data.footer.body', '')
            ->call('save')
            ->assertHasErrors(['data.hero.lead', 'data.footer.body']);
    }

    public function test_emptied_plain_wording_is_left_out(): void
    {
        $page = Livewire::test(HomeContent::class);
        $item = array_key_first($page->get('data.stack.items'));

        $page->set("data.stack.items.$item.plain", '')
            ->call('save')
            ->assertHasNoErrors();

        $this->getJson('/api/v1/home')->assertOk()
            ->assertJsonMissingPath('stack.items.0.plain')
            ->assertJsonPath('stack.items.1.plain', $this->homeFixture()['stack']['items'][1]['plain']);
    }

    public function test_site_address_is_saved_without_trailing_slash_and_left_out_when_empty(): void
    {
        Livewire::test(HomeContent::class)
            ->set('data.site.url', 'https://exemple.fr/')
            ->call('save')
            ->assertHasNoErrors();
        $this->getJson('/api/v1/home')->assertJsonPath('site.url', 'https://exemple.fr');

        Livewire::test(HomeContent::class)->set('data.site.url', '')->call('save')->assertHasNoErrors();
        $this->getJson('/api/v1/home')->assertJsonMissingPath('site');
    }

    public function test_address_with_a_path_is_refused(): void
    {
        Livewire::test(HomeContent::class)
            ->set('data.site.url', 'https://exemple.fr/page')
            ->call('save')
            ->assertHasErrors(['data.site.url']);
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

    #[DataProvider('duplicatedLists')]
    public function test_duplicate_label_error_is_attached_to_the_field(string $list): void
    {
        $page = Livewire::test(HomeContent::class);
        [$first, $second] = array_keys($page->get("data.$list"));

        $page->set("data.$list.$second.k", $page->get("data.$list.$first.k"))
            ->call('save')
            ->assertHasErrors(["data.$list.$second.k"])
            ->assertDispatched('form-validation-error', livewireId: $page->instance()->getId());
    }

    public static function duplicatedLists(): array
    {
        return [['projets.items'], ['ia.nodes'], ['stack.items']];
    }

    public function test_too_long_tag_error_is_attached_to_the_tags_field(): void
    {
        $page = Livewire::test(HomeContent::class);
        $node = array_keys($page->get('data.ia.nodes'))[1];
        $tags = ['court', str_repeat('x', 31)];

        $page->set("data.ia.nodes.$node.tags", $tags)
            ->set('data.ia.hub.tags', $tags)
            ->call('save')
            ->assertHasErrors(["data.ia.nodes.$node.tags", 'data.ia.hub.tags']);
    }

    public function test_home_can_be_saved_without_any_stored_content(): void
    {
        Page::query()->delete();

        Livewire::test(HomeContent::class)
            ->assertCount('data.methode.steps', 3)
            ->call('save')
            ->assertHasNoErrors();

        $this->getJson('/api/v1/home')->assertOk()->assertExactJson($this->homeFixture());
    }

    public function test_saving_untouched_form_keeps_stored_content(): void
    {
        $sections = $this->homeFixture();
        $sections['about']['title'] = 'Titre en base';
        Page::where('slug', 'home')->first()->update(['sections' => $sections]);

        Livewire::test(HomeContent::class)->call('save')->assertHasNoErrors();

        $this->getJson('/api/v1/home')->assertOk()->assertJsonPath('about.title', 'Titre en base');
    }
}

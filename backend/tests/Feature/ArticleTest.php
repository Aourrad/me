<?php

namespace Tests\Feature;

use App\Filament\Resources\ArticleResource\Pages\CreateArticle;
use App\Models\Article;
use App\Models\Service;
use App\Models\User;
use Database\Seeders\ArticleDraftSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

class ArticleTest extends TestCase
{
    use RefreshDatabase;

    private function article(array $attributes = []): Article
    {
        return Article::create($attributes + [
            'slug' => 'essai', 'title' => 'Essai', 'excerpt' => 'Résumé', 'status' => 'published',
            'published_at' => now()->subDay(), 'category' => 'devops', 'service' => 'application-web',
        ]);
    }

    private function admin(): void
    {
        config(['admin.email' => 'admin@test.local']);
        $this->actingAs(User::create(['name' => 'Admin', 'email' => 'admin@test.local', 'password' => 'x']));
    }

    public function test_drafts_and_future_articles_stay_invisible(): void
    {
        $this->article(['slug' => 'brouillon', 'status' => 'draft']);
        $this->article(['slug' => 'futur', 'published_at' => now()->addDays(2)]);

        $this->getJson('/api/v1/articles')->assertOk()->assertExactJson([]);
        foreach (['brouillon', 'futur'] as $slug) {
            $this->getJson("/api/v1/articles/$slug")->assertNotFound();
        }
    }

    public function test_api_exposes_category_links_and_description(): void
    {
        $this->article(['study' => 'epure', 'seo_description' => 'Pour les moteurs']);

        $fields = ['kicker' => 'JOURNAL · DEVOPS', 'category' => ['key' => 'devops', 'label' => 'DevOps'], 'locale' => 'fr'];
        $this->getJson('/api/v1/articles')->assertOk()->assertJsonFragment($fields);
        $this->getJson('/api/v1/articles/essai')->assertOk()->assertJson($fields + [
            'service' => 'application-web', 'study' => 'epure', 'description' => 'Pour les moteurs',
        ]);
    }

    public function test_unpublished_links_are_not_exposed(): void
    {
        Service::where('slug', 'application-web')->update(['is_published' => false]);
        $this->article(['study' => 'identite-centralisee']);

        $this->getJson('/api/v1/articles/essai')->assertOk()->assertJsonPath('service', null)->assertJsonPath('study', null);
    }

    public function test_paragraph_html_is_sanitized(): void
    {
        $this->article(['blocks' => [['type' => 'paragraph', 'data' => ['html' => '<strong>ok</strong><img src=x onerror=alert(1)><script>alert(2)</script><a href="javascript:alert(3)">x</a>']]]]);

        $html = $this->getJson('/api/v1/articles/essai')->assertOk()->json('blocks.0.html');
        $this->assertStringContainsString('<strong>ok</strong>', $html);
        foreach (['onerror', '<script', 'javascript:'] as $unsafe) {
            $this->assertStringNotContainsString($unsafe, $html);
        }
    }

    /** `set` et non `fillForm` : ce dernier laisse ce formulaire vide. */
    private function create(array $data)
    {
        $page = Livewire::test(CreateArticle::class);
        foreach (['title' => 'Essai', 'slug' => 'essai'] + $data as $key => $value) {
            $page->set("data.$key", $value);
        }

        return $page->call('create');
    }

    public function test_block_data_cannot_change_its_type(): void
    {
        $this->article(['blocks' => [['type' => 'quote', 'data' => ['type' => 'paragraph', 'html' => '<img src=x onerror=alert(1)>']]]]);

        $this->getJson('/api/v1/articles/essai')->assertOk()->assertJsonPath('blocks.0.type', 'quote');
    }

    public function test_publishing_requires_date_summary_category_and_service(): void
    {
        $this->admin();
        $this->create(['status' => 'published'])->assertHasFormErrors(['published_at', 'excerpt', 'category', 'service']);

        $this->create([])->assertHasNoFormErrors();
        $this->assertDatabaseHas('articles', ['slug' => 'essai', 'status' => 'draft', 'locale' => 'fr']);
    }

    public function test_prototype_address_cannot_run_script(): void
    {
        $this->admin();
        foreach (['javascript:alert(1)', '//pirate.example', '/\\pirate.example', "/\t/pirate.example"] as $url) {
            $this->create(['blocks' => ['a' => ['type' => 'prototype', 'data' => ['url' => $url]]]])
                ->assertHasFormErrors(['blocks.a.data.url']);
        }
        $this->assertSame(0, Article::count());

        $this->create(['blocks' => ['a' => ['type' => 'prototype', 'data' => ['url' => '/contact']]]])->assertHasNoFormErrors();
    }

    public function test_prepared_drafts_are_complete_invisible_and_never_overwritten(): void
    {
        $this->seed(ArticleDraftSeeder::class);

        $drafts = Article::all();
        $this->assertCount(5, $drafts);
        foreach ($drafts as $draft) {
            $this->assertSame('draft', $draft->status);
            $this->assertNull($draft->published_at);
            $this->assertArrayHasKey($draft->category, Article::CATEGORIES);
            $this->assertTrue(Service::where('slug', $draft->service)->where('is_published', true)->exists(), $draft->slug);
            $this->assertNotEmpty($draft->excerpt);
            $this->assertLessThanOrEqual(300, mb_strlen($draft->excerpt));
            $this->assertLessThanOrEqual(160, mb_strlen($draft->seo_description));
            $this->assertStringContainsString('<a href="/', collect($draft->blocks)->pluck('data.html')->implode(' '));
        }
        $this->getJson('/api/v1/articles')->assertOk()->assertExactJson([]);

        // Le lien interne survit à l'assainissement une fois l'article publié.
        $drafts[0]->update(['title' => 'Retouché', 'status' => 'published', 'published_at' => now()->subDay()]);
        $this->assertStringContainsString('href="/contact"', collect($this->getJson("/api/v1/articles/{$drafts[0]->slug}")->assertOk()->json('blocks'))->pluck('html')->implode(' '));
        $this->seed(ArticleDraftSeeder::class);
        $this->assertSame(5, Article::count());
        $this->assertSame('Retouché', $drafts[0]->fresh()->title);
    }
}

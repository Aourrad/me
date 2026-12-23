<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\Page;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminPagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_pages_respond(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->get('/admin/login')->assertOk();
        $this->get('/admin')->assertRedirect('/admin/login');

        $this->actingAs(User::firstOrFail());
        $page = Page::where('slug', '!=', 'home')->firstOrFail();
        $article = Article::firstOrFail();

        foreach (['', '/home-content', '/articles', '/articles/create', "/articles/{$article->slug}/edit",
            '/pages', '/pages/create', "/pages/{$page->slug}/edit"] as $path) {
            $this->assertSame(200, $this->get("/admin$path")->status(), "/admin$path");
        }
    }
}

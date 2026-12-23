<?php

namespace Tests\Feature;

use Database\Seeders\HomeContentSeeder;
use App\Models\Page;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HomeApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_returns_seeded_fixture(): void
    {
        $this->seed(HomeContentSeeder::class);

        $this->getJson('/api/v1/home')->assertOk()->assertExactJson($this->homeFixture());
    }

    public function test_seeder_never_overwrites_edited_content(): void
    {
        $this->seed(HomeContentSeeder::class);
        $edited = $this->homeFixture();
        $edited['about']['title'] = 'Modifié dans Filament';
        Page::where('slug', 'home')->first()->update(['sections' => $edited]);

        $this->seed(HomeContentSeeder::class);

        $this->getJson('/api/v1/home')->assertOk()->assertJsonPath('about.title', 'Modifié dans Filament');
    }

    public function test_404_without_home_row(): void
    {
        $this->getJson('/api/v1/home')->assertNotFound();
    }

    public function test_404_when_sections_empty(): void
    {
        Page::create(['slug' => 'home', 'title' => 'Home']);

        $this->getJson('/api/v1/home')->assertNotFound();
    }
}

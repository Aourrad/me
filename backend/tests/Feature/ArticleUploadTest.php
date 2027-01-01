<?php

namespace Tests\Feature;

use App\Filament\Resources\ArticleResource\Pages\CreateArticle;
use App\Models\Article;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Livewire\Livewire;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ArticleUploadTest extends TestCase
{
    use RefreshDatabase;

    public static function fields(): array
    {
        return [
            'couverture' => ['cover'],
            'bloc image' => ['blocks.a.data.src'],
            'galerie' => ['blocks.b.data.items.c.src'],
        ];
    }

    /** Un SVG peut porter du script, servi depuis l'origine de l'admin. */
    #[DataProvider('fields')]
    public function test_svg_is_refused_and_png_accepted(string $field): void
    {
        Storage::fake('public');
        config(['admin.email' => 'admin@test.local']);
        $this->actingAs(User::create(['name' => 'Admin', 'email' => 'admin@test.local', 'password' => 'x']));

        $form = Livewire::test(CreateArticle::class)
            ->set('data.title', 'Essai')
            ->set('data.slug', 'essai')
            ->set('data.blocks', [
                'a' => ['type' => 'image', 'data' => ['src' => []]],
                'b' => ['type' => 'gallery', 'data' => ['items' => ['c' => ['src' => []]]]],
            ]);

        $form->set("data.$field", [UploadedFile::fake()->createWithContent('x.svg', '<svg xmlns="http://www.w3.org/2000/svg"><script>1</script></svg>')])
            ->call('create')
            ->assertHasErrors("data.$field");
        $this->assertDatabaseCount('articles', 0);

        // Titre vidé : la validation passe en revue le fichier sans lancer la conversion WebP.
        $form->set("data.$field", [UploadedFile::fake()->image('x.png', 40, 40)])
            ->set('data.title', '')
            ->call('create')
            ->assertHasErrors('data.title')
            ->assertHasNoErrors("data.$field");
    }

    public static function formats(): array
    {
        return ['jpeg' => ['jpeg'], 'png' => ['png'], 'webp' => ['webp'], 'avif' => ['avif']];
    }

    /** Les vignettes sont en WebP : GD doit lire chaque format accepté et écrire celui-là. */
    #[DataProvider('formats')]
    public function test_cover_is_saved_with_its_conversions(string $format): void
    {
        Storage::fake('public');
        config(['admin.email' => 'admin@test.local']);
        $this->actingAs(User::create(['name' => 'Admin', 'email' => 'admin@test.local', 'password' => 'x']));
        ob_start();
        ("image$format")(imagecreatetruecolor(40, 40));
        $file = UploadedFile::fake()->createWithContent("x.$format", ob_get_clean());

        Livewire::test(CreateArticle::class)
            ->set('data.title', 'Essai')
            ->set('data.slug', 'essai')
            ->set('data.cover', [$file])
            ->call('create')
            ->assertHasNoErrors();

        $cover = Article::sole()->getFirstMedia('cover');
        $this->assertTrue($cover->hasGeneratedConversion('thumb'));
        $this->assertTrue($cover->hasGeneratedConversion('hero'));
    }
}

<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\TestCase;

class AdminAccessTest extends TestCase
{
    use RefreshDatabase;

    /** Appel direct : db:seed demanderait une confirmation en production. */
    private function seedAs(string $env): void
    {
        $this->app['env'] = $env;
        app(DatabaseSeeder::class)->setContainer($this->app)->__invoke();
    }

    public static function refusedPasswords(): array
    {
        return ['absent' => [null], 'vide' => [''], 'espaces' => ['  '], 'défaut de dev' => ['password']];
    }

    #[DataProvider('refusedPasswords')]
    public function test_production_seed_fails_without_a_real_password(?string $password): void
    {
        config(['admin.password' => $password]);

        try {
            $this->seedAs('production');
            $this->fail('Le seed aurait dû échouer.');
        } catch (RuntimeException $e) {
            $this->assertStringContainsString('ADMIN_PASSWORD', $e->getMessage());
        }

        $this->assertDatabaseCount('users', 0);
    }

    public function test_production_seed_creates_the_configured_admin(): void
    {
        $password = bin2hex(random_bytes(12));
        config(['admin.email' => 'boss@test.local', 'admin.password' => $password]);

        $this->seedAs('production');

        $this->assertTrue(Hash::check($password, User::where('email', 'boss@test.local')->firstOrFail()->password));
    }

    public function test_local_seed_keeps_the_dev_password(): void
    {
        config(['admin.password' => null]);

        $this->seedAs('local');

        $this->assertTrue(Hash::check('password', User::firstOrFail()->password));
    }

    public function test_only_listed_administrators_reach_the_panel(): void
    {
        config(['admin.email' => 'boss@test.local', 'admin.emails' => ' second@test.local, third@test.local,']);
        $user = fn (string $email) => User::create(['name' => 'U', 'email' => $email, 'password' => 'x']);

        $this->actingAs($user('intrus@test.local'))->get('/admin')->assertForbidden();

        foreach (['boss@test.local', 'second@test.local', 'third@test.local'] as $email) {
            $this->flushSession(); // AuthenticateSession déconnecte sinon au changement de compte
            $this->actingAs($user($email))->get('/admin')->assertOk();
        }
    }

    public function test_administrator_emails_ignore_case_and_surrounding_spaces(): void
    {
        config(['admin.email' => ' Boss@Test.local ', 'admin.emails' => 'SECOND@test.local']);
        $panel = filament()->getPanel('admin');

        foreach (['boss@test.local', 'Second@Test.local'] as $email) {
            $this->assertTrue((new User(['email' => $email]))->canAccessPanel($panel), $email);
        }

        $this->assertFalse((new User(['email' => 'intrus@test.local']))->canAccessPanel($panel));
    }
}

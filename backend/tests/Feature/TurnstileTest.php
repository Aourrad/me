<?php

namespace Tests\Feature;

use App\Filament\Resources\ProjectRequestResource\Pages\ListProjectRequests;
use App\Models\ProjectRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Log\Events\MessageLogged;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Livewire\Livewire;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/** Aucun appel réel : toute requête sortante non prévue fait échouer le test. */
class TurnstileTest extends TestCase
{
    use RefreshDatabase;

    private const OK = ['success' => true, 'hostname' => 'epure.test', 'action' => 'project-request', 'error-codes' => []];

    protected function setUp(): void
    {
        parent::setUp();
        Http::preventStrayRequests();
        config([
            'contact.mail_enabled' => false, 'admin.email' => 'admin@test.local',
            'contact.turnstile' => ['enabled' => true, 'site_key' => 'cle-publique', 'secret' => 'cle-secrete', 'hostnames' => ['epure.test']],
        ]);
    }

    private function send(array $over = [])
    {
        return $this->postJson('/api/v1/project-requests', [...[
            'submission_id' => (string) Str::uuid(), 'verification' => 'jeton-du-visiteur', 'privacy_notice_version' => '2026-12-31',
            'project_types' => ['application-web'], 'project_stage' => 'idee', 'description' => 'Suivre mes commandes.',
            'customer_type' => 'individual', 'name' => 'Camille Test', 'email' => 'camille@test.local', 'preferred_contact' => 'email',
        ], ...$over]);
    }

    private function siteverify(mixed $body, int $status = 200): void
    {
        Http::fake(['challenges.cloudflare.com/*' => Http::response($body, $status)]);
    }

    public function test_a_valid_token_stores_the_request(): void
    {
        $this->siteverify(self::OK);
        $reference = $this->send()->assertCreated()->json('reference');

        $this->assertSame($reference, ProjectRequest::sole()->reference);
        Http::assertSentCount(1);
        Http::assertSent(fn ($r) => $r->url() === 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
            && $r->data() === ['secret' => 'cle-secrete', 'response' => 'jeton-du-visiteur']);
    }

    public static function refusals(): array
    {
        return [
            'refusé ou expiré' => [['success' => false, 'error-codes' => ['invalid-input-response']]],
            'déjà consommé' => [['success' => false, 'error-codes' => ['timeout-or-duplicate']]],
            'autre domaine' => [[...self::OK, 'hostname' => 'pirate.test']],
            'sans domaine' => [['success' => true, 'action' => 'project-request']],
            'autre action' => [[...self::OK, 'action' => 'login']],
        ];
    }

    #[DataProvider('refusals')]
    public function test_a_refused_token_stores_nothing(array $answer): void
    {
        $this->siteverify($answer);
        $response = $this->send()->assertUnprocessable()->assertJsonPath('code', 'verification');

        $this->assertArrayNotHasKey('reference', $response->json());
        $this->assertDatabaseCount('project_requests', 0);
    }

    public function test_a_missing_token_is_refused_without_a_call(): void
    {
        foreach ([null, ''] as $token) {
            $this->send(['verification' => $token])->assertUnprocessable()->assertJsonPath('code', 'verification');
        }
        $this->send(['verification' => str_repeat('a', 2049)])->assertJsonValidationErrorFor('verification');
        Http::assertNothingSent();
        $this->assertDatabaseCount('project_requests', 0);
    }

    public function test_an_unreachable_or_misused_service_stores_nothing_and_tells_the_administrator(): void
    {
        $logs = '';
        Event::listen(function (MessageLogged $e) use (&$logs) {
            $logs .= $e->message.json_encode($e->context, JSON_UNESCAPED_UNICODE);
        });
        $admin = User::create(['name' => 'Admin', 'email' => 'admin@test.local', 'password' => 'x']);
        $answers = [
            'ConnectionException' => fn () => throw new ConnectionException('délai dépassé pour cle-secrete'),
            'réponse illisible' => Http::response('<html>', 502),
            'internal-error' => Http::response(['success' => false, 'error-codes' => ['internal-error']]),
            'invalid-input-secret' => Http::response(['success' => false, 'error-codes' => ['invalid-input-secret']]),
        ];
        $answer = null;
        Http::fake(function () use (&$answer) {
            return $answer instanceof \Closure ? $answer() : $answer;
        });
        foreach ($answers as $cause => $answer) {
            $this->send()->assertServiceUnavailable()->assertJsonPath('code', 'verification-unavailable');
            $this->assertStringContainsString($cause, $logs);
            $this->actingAs($admin);
            Livewire::test(ListProjectRequests::class)->assertSee($cause);
        }
        $this->assertDatabaseCount('project_requests', 0);
        $this->assertDoesNotMatchRegularExpression('/jeton|cle-secrete|camille|commandes/i', $logs);

        $answer = Http::response(self::OK);
        $this->send()->assertCreated();
        Livewire::test(ListProjectRequests::class)->assertDontSee('impossible');
    }

    public function test_a_stored_request_is_found_again_without_a_new_token(): void
    {
        $this->siteverify(self::OK);
        $id = (string) Str::uuid();
        $first = $this->send(['submission_id' => $id])->assertCreated()->json();
        $this->send(['submission_id' => $id, 'verification' => null])->assertOk()->assertExactJson($first);
        Http::assertSentCount(1);
        $this->assertDatabaseCount('project_requests', 1);
    }

    public function test_two_simultaneous_sends_give_the_same_reference(): void
    {
        $id = (string) Str::uuid();
        // L'autre envoi, qui a consommé le jeton, enregistre pendant la vérification.
        Http::fake(function () use ($id) {
            (new ProjectRequest)->forceFill([
                'submission_id' => $id, 'reference' => 'P-ABCD2345', 'name' => 'C', 'email' => 'c@test.local', 'customer_type' => 'individual', 'project_types' => ['x'],
                'project_stage' => 'x', 'description' => 'x', 'preferred_contact' => 'email', 'privacy_notice_version' => '2026-12-31',
            ])->save();

            return Http::response(['success' => false, 'error-codes' => ['timeout-or-duplicate']]);
        });
        $this->send(['submission_id' => $id])->assertOk()->assertExactJson(['reference' => 'P-ABCD2345']);
        $this->assertDatabaseCount('project_requests', 1);
    }

    public function test_an_incomplete_setup_closes_the_form_and_names_the_cause(): void
    {
        $this->actingAs(User::create(['name' => 'Admin', 'email' => 'admin@test.local', 'password' => 'x']));
        foreach (['site_key' => 'TURNSTILE_SITE_KEY', 'secret' => 'TURNSTILE_SECRET_KEY', 'hostnames' => 'TURNSTILE_HOSTNAMES'] as $key => $name) {
            $before = config("contact.turnstile.$key");
            config(["contact.turnstile.$key" => null]);
            $this->getJson('/api/v1/project-requests/form')->assertJson(['open' => false, 'protection' => 'turnstile']);
            $this->send()->assertServiceUnavailable();
            Livewire::test(ListProjectRequests::class)->assertSee($name);
            config(["contact.turnstile.$key" => $before]);
        }
        $this->getJson('/api/v1/project-requests/form')->assertJson(['open' => true, 'protection' => 'turnstile']);
        Http::assertNothingSent();
        $this->assertDatabaseCount('project_requests', 0);
    }

    public function test_test_keys_work_locally_and_close_production(): void
    {
        config(['contact.turnstile.secret' => '1x0000000000000000000000000000000AA']);
        $this->siteverify(['success' => true, 'hostname' => 'example.com']);
        $this->send()->assertCreated();

        config(['contact.legal' => ['name' => 'N']]);
        $this->app['env'] = 'production';
        $this->getJson('/api/v1/project-requests/form')->assertJson(['open' => false]);
        $this->send()->assertServiceUnavailable();
    }

    public function test_disabled_by_default(): void
    {
        $this->assertFalse((require config_path('contact.php'))['turnstile']['enabled']);
        // Une faute de frappe n'ouvre pas le formulaire sans protection.
        $_SERVER['TURNSTILE_ENABLED'] = 'ture';
        $this->assertTrue((require config_path('contact.php'))['turnstile']['enabled']);
        unset($_SERVER['TURNSTILE_ENABLED']);
        config(['contact.turnstile.enabled' => false]);
        $this->getJson('/api/v1/project-requests/form')->assertJson(['protection' => null]);
        $this->send(['verification' => null])->assertCreated();
        Http::assertNothingSent();
    }
}

<?php

namespace Tests\Feature;

use App\Models\ProjectRequest;
use App\Models\ProjectRequestOption;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Log\Events\MessageLogged;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ProjectRequestApiTest extends TestCase
{
    use RefreshDatabase;

    private const LEGAL = ['name' => 'N', 'status' => 'S', 'siret' => '1', 'address' => 'A', 'phone' => 'T', 'vat' => null,
        'hostName' => 'H', 'hostAddress' => 'HA', 'hostPhone' => 'HT'];

    protected function setUp(): void
    {
        parent::setUp();
        config(['contact.mail_enabled' => false]);
    }

    private function payload(array $over = []): array
    {
        return [...[
            'submission_id' => (string) Str::uuid(), 'website' => '', 'privacy_notice_version' => '2026-12-30',
            'project_types' => ['application-web', 'identite-visuelle'], 'project_stage' => 'idee',
            'description' => 'Une application pour suivre mes commandes.', 'customer_type' => 'individual',
            'name' => 'Camille Test', 'email' => 'camille@test.local', 'preferred_contact' => 'email',
        ], ...$over];
    }

    private function send(array $over = [])
    {
        return $this->postJson('/api/v1/project-requests', $this->payload($over));
    }

    public function test_a_request_is_stored_with_readable_labels(): void
    {
        $reference = $this->send()->assertCreated()->json('reference');

        $this->assertMatchesRegularExpression('/^P-[A-Z2-9]{8}$/', $reference);
        $request = ProjectRequest::sole();
        $this->assertSame($reference, $request->reference);
        $this->assertSame(['Application web', 'Identité visuelle'], $request->project_types);
        $this->assertSame('Une idée', $request->project_stage);
        $this->assertSame('new', $request->status->value);
        $this->assertNull($request->company);
    }

    public function test_the_same_submission_is_stored_once(): void
    {
        $id = (string) Str::uuid();
        $first = $this->send(['submission_id' => $id])->assertCreated()->json();
        $this->send(['submission_id' => $id])->assertOk()->assertExactJson($first);
        $this->assertDatabaseCount('project_requests', 1);
    }

    public static function invalidFields(): array
    {
        return [
            'sans prestation' => ['project_types', []],
            'prestation inconnue' => ['project_types.0', ['pirate']],
            'prestation non textuelle' => ['project_types.0', [['x' => 1]]],
            'état inconnu' => ['project_stage', 'pirate'],
            'budget sans tranche définie' => ['budget_range', '10000'],
            'description courte' => ['description', 'Un site'],
            'description longue' => ['description', '5001'],
            'e-mail' => ['email', 'camille'],
            'e-mail avec commentaire' => ['email', 'camille(x)@test.local'],
            'e-mail entre guillemets' => ['email', '"camille"@test.local'],
            'e-mail tableau' => ['email', ['a@b.fr']],
            'téléphone fantaisiste' => ['phone', '<script>'],
            'adresse javascript' => ['existing_url', 'javascript:alert(1)'],
            'profil' => ['customer_type', 'admin'],
            'identifiant' => ['submission_id', '1'],
        ];
    }

    #[DataProvider('invalidFields')]
    public function test_invalid_values_are_refused_with_a_french_message(string $error, mixed $value): void
    {
        $field = explode('.', $error)[0];
        $response = $this->send([$field => $value === '5001' ? str_repeat('a', 5001) : $value])->assertUnprocessable();

        $this->assertArrayHasKey($error, $response->json('errors'));
        $this->assertStringNotContainsString('validation.', $response->getContent());
        $this->assertStringNotContainsString('The ', $response->getContent());
        $this->assertDatabaseCount('project_requests', 0);
    }

    public function test_too_long_and_missing_phone_have_their_own_message(): void
    {
        $this->send(['name' => str_repeat('a', 121), 'preferred_contact' => 'phone'])
            ->assertJsonPath('errors.name.0', 'Ce texte est trop long.')
            ->assertJsonPath('errors.phone.0', 'Indiquez un numéro pour être rappelé.');
    }

    public function test_a_trapped_submission_is_refused_openly_and_can_be_sent_again(): void
    {
        $id = (string) Str::uuid();
        $response = $this->send(['submission_id' => $id, 'website' => 'http://spam'])->assertUnprocessable()->assertJsonPath('code', 'blocked');
        $this->assertArrayNotHasKey('reference', $response->json());
        $this->assertDatabaseCount('project_requests', 0);

        $reference = $this->send(['submission_id' => $id])->assertCreated()->json('reference');
        $this->assertSame($reference, ProjectRequest::sole()->reference);
    }

    public function test_a_fast_submission_is_stored(): void
    {
        $reference = $this->send(['elapsed_ms' => 200])->assertCreated()->json('reference'); // champ d'un front plus ancien
        $this->assertSame($reference, ProjectRequest::sole()->reference);
    }

    public function test_the_rate_is_limited_by_visitor_address(): void
    {
        $send = fn (string $ip, int $i) => $this->withServerVariables(['REMOTE_ADDR' => '172.18.0.5'])->postJson(
            '/api/v1/project-requests', $this->payload(['email' => "c$i@test.local"]), ['X-Forwarded-For' => "1.1.1.$i, $ip"]);

        foreach (range(1, 5) as $i) {
            $send('203.0.113.7', $i)->assertCreated();
        }
        $send('203.0.113.7', 6)->assertTooManyRequests();
        $send('203.0.113.8', 7)->assertCreated();

        // IPv6 : changer d'adresse dans le même /64 ne contourne rien.
        foreach (range(1, 5) as $i) {
            $send("2001:db8::$i", 10 + $i)->assertCreated();
        }
        $send('2001:db8::99', 20)->assertTooManyRequests();
    }

    public function test_only_json_is_accepted(): void
    {
        $this->post('/api/v1/project-requests', $this->payload())->assertUnsupportedMediaType();
        $this->post('/api/v1/project-requests', ['a' => 'b'])->assertUnsupportedMediaType(); // avant la validation
        foreach (['text/plain; a=/json', 'text/plain; application/json', 'application/jsonp'] as $type) {
            $this->postJson('/api/v1/project-requests', $this->payload(), ['Content-Type' => $type])->assertUnsupportedMediaType();
        }
        $this->assertDatabaseCount('project_requests', 0);
    }

    public function test_json_with_a_charset_is_accepted(): void
    {
        $this->postJson('/api/v1/project-requests', $this->payload(), ['Content-Type' => 'application/json; charset=utf-8'])->assertCreated();
    }

    public function test_a_pasted_phone_with_non_breaking_spaces_is_accepted(): void
    {
        $this->send(['phone' => "06\u{A0}00\u{202F}00\u{A0}00\u{A0}00"])->assertCreated();
    }

    public function test_a_huge_choice_list_does_not_multiply_queries(): void
    {
        DB::enableQueryLog();
        $this->send(['project_types' => array_fill(0, 3000, 'pirate')])->assertUnprocessable();
        $this->assertLessThan(60, count(DB::getQueryLog()));
    }

    public function test_a_database_failure_returns_503_without_personal_data_in_the_logs(): void
    {
        $logs = [];
        Event::listen(function (MessageLogged $e) use (&$logs) {
            $logs[] = $e->message.json_encode($e->context, JSON_PARTIAL_OUTPUT_ON_ERROR).($e->context['exception'] ?? '');
        });
        Schema::drop('project_request_events');
        Schema::drop('project_requests');

        $this->send()->assertServiceUnavailable()->assertExactJson(['message' => 'Enregistrement impossible pour le moment.']);

        $this->assertNotEmpty($logs);
        $this->assertStringNotContainsString('camille', mb_strtolower(implode($logs)));
        $this->assertStringNotContainsString('commandes', implode($logs));
    }

    public function test_production_stays_closed_until_the_legal_identity_is_complete(): void
    {
        $this->app['env'] = 'production';
        config(['contact.legal' => [...self::LEGAL, 'siret' => ' ']]);
        $this->getJson('/api/v1/project-requests/form')->assertJson(['open' => false, 'legal' => null]);
        $this->send()->assertServiceUnavailable();
        $this->assertDatabaseCount('project_requests', 0);

        config(['contact.legal' => self::LEGAL]);
        $this->getJson('/api/v1/project-requests/form')->assertJson(['open' => true, 'legal' => self::LEGAL]);
        $this->send()->assertCreated();
    }

    public function test_the_form_contract_publishes_active_choices_and_limits(): void
    {
        ProjectRequestOption::where('slug', 'e-commerce')->update(['is_active' => false]);
        $json = $this->getJson('/api/v1/project-requests/form')->assertOk()->json();

        $this->assertSame(['open', 'protection', 'retentionMonths', 'legal', 'limits', 'types', 'stages', 'budgets'], array_keys($json));
        $this->assertTrue($json['open']);
        $this->assertSame([], $json['budgets']);
        $this->assertSame(['slug' => 'creation-site-internet', 'label' => 'Site internet'], $json['types'][0]);
        $this->assertNotContains('e-commerce', array_column($json['types'], 'slug'));
        $this->assertSame(5000, $json['limits']['description']);
        $this->send(['project_types' => ['e-commerce']])->assertUnprocessable();

        ProjectRequestOption::create(['kind' => 'budget', 'slug' => 'a-definir', 'label' => 'À définir ensemble']);
        $this->send(['budget_range' => 'a-definir'])->assertCreated();
        $this->assertSame('À définir ensemble', ProjectRequest::sole()->budget_range);
    }

    public function test_requests_cannot_be_read_through_the_api(): void
    {
        $this->getJson('/api/v1/project-requests')->assertMethodNotAllowed();
    }
}

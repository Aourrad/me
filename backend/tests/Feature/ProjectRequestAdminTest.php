<?php

namespace Tests\Feature;

use App\Enums\ProjectRequestStatus as Status;
use App\Filament\Resources\ProjectRequestOptionResource\Pages\ManageProjectRequestOptions;
use App\Filament\Resources\ProjectRequestResource\Pages\ListProjectRequests;
use App\Filament\Resources\ProjectRequestResource\Pages\ViewProjectRequest;
use App\Filament\Widgets\ProjectRequestsByMonth;
use App\Filament\Widgets\ProjectRequestsByType;
use App\Filament\Widgets\ProjectRequestStats;
use App\Models\ProjectRequest;
use App\Models\ProjectRequestEvent;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Livewire\Livewire;
use Tests\TestCase;

class ProjectRequestAdminTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        config(['admin.email' => 'admin@test.local', 'contact.mail_enabled' => false]);
        $this->actingAs($this->admin = User::create(['name' => 'Admin', 'email' => 'admin@test.local', 'password' => 'x']));
    }

    private function request(array $over = []): ProjectRequest
    {
        $request = new ProjectRequest;
        $request->forceFill([...[
            'submission_id' => (string) Str::uuid(), 'reference' => ProjectRequest::newReference(), 'name' => 'Camille', 'email' => 'camille@test.local',
            'customer_type' => 'individual', 'project_types' => ['Application web'], 'project_stage' => 'Une idée',
            'description' => 'Suivre mes commandes', 'preferred_contact' => 'email', 'privacy_notice_version' => '2026-12-30',
        ], ...$over])->save();

        return $request->refresh();
    }

    public function test_only_administrators_reach_the_requests(): void
    {
        $request = $this->request();
        auth()->logout();
        $this->get('/admin/project-requests')->assertRedirect('/admin/login');
        $this->actingAs($this->admin);

        foreach (['', '/project-requests', "/project-requests/{$request->id}", '/project-request-options'] as $path) {
            $this->assertSame(200, $this->get("/admin$path")->status(), $path);
        }

        $this->flushSession();
        $this->actingAs(User::create(['name' => 'I', 'email' => 'intrus@test.local', 'password' => 'x']));
        $this->get("/admin/project-requests/{$request->id}")->assertForbidden();
    }

    public function test_requests_are_never_created_by_hand(): void
    {
        $this->get('/admin/project-requests/create')->assertNotFound();
    }

    public function test_search_filters_and_tabs(): void
    {
        $web = $this->request(['budget_range' => 'A', 'created_at' => '2026-01-10']);
        $logo = $this->request(['name' => 'Dominique', 'project_types' => ['Identité visuelle'], 'description' => 'Un logo', 'status' => 'refused', 'created_at' => '2026-03-10']);
        $old = $this->request(['status' => 'archived']);
        $table = fn () => Livewire::test(ListProjectRequests::class);

        $table()->assertCanSeeTableRecords([$web, $logo])->assertCanNotSeeTableRecords([$old]);
        $table()->set('activeTab', 'archives')->assertCanSeeTableRecords([$old])->assertCanNotSeeTableRecords([$web]);
        foreach (['logo', $logo->reference, 'Dominique'] as $search) {
            $table()->searchTable($search)->assertCanSeeTableRecords([$logo])->assertCanNotSeeTableRecords([$web]);
        }
        $table()->filterTable('status', ['refused'])->assertCanSeeTableRecords([$logo])->assertCanNotSeeTableRecords([$web]);
        $table()->filterTable('type', 'Identité visuelle')->assertCanSeeTableRecords([$logo])->assertCanNotSeeTableRecords([$web]);
        $table()->filterTable('created_at', ['from' => '2026-02-01', 'until' => '2026-03-31'])->assertCanSeeTableRecords([$logo])->assertCanNotSeeTableRecords([$web]);
    }

    public function test_a_search_never_reaches_the_address_bar(): void
    {
        $url = Livewire::withQueryParams(['tableSearch' => 'Camille'])->test(ListProjectRequests::class)->assertSet('tableSearch', '');
        $this->assertArrayNotHasKey('tableSearch', $url->effects['url'] ?? []);
        $this->assertArrayHasKey('tableSortColumn', $url->effects['url'] ?? []); // les autres réglages y restent
    }

    public function test_days_are_those_of_paris_and_old_labels_stay_filterable(): void
    {
        $late = $this->request(['project_types' => ['Ancien libellé'], 'created_at' => '2026-01-31 23:30:00']); // 1er février, 0 h 30 à Paris
        $table = fn () => Livewire::test(ListProjectRequests::class);

        $table()->assertSee('01/02/2026 00:30');
        $table()->filterTable('created_at', ['from' => '2026-02-01'])->assertCanSeeTableRecords([$late]);
        $table()->filterTable('created_at', ['until' => '2026-01-31'])->assertCanNotSeeTableRecords([$late]);
        $table()->assertSeeHtml('Ancien libellé')->filterTable('type', 'Ancien libellé')->assertCanSeeTableRecords([$late]);
    }

    public function test_status_note_archive_and_delete_keep_a_history(): void
    {
        $request = $this->request(['description' => "Un\n<script>alert(1)</script>"]);
        $page = fn () => Livewire::test(ViewProjectRequest::class, ['record' => $request->id]);

        $page()->assertDontSee('<script>alert(1)</script>', false)
            ->assertSeeHtml("Un<br />\n&lt;script&gt;")
            ->callAction('status', ['status' => 'to_contact'])->assertHasNoActionErrors();
        $this->assertSame(Status::ToContact, $request->refresh()->status);
        $page()->callAction('status', ['status' => 'to_contact']); // sans changement : aucune trace
        $page()->callAction('note', ['note' => 'Rappeler mardi']);
        $request->addNote('<img src=x onerror=alert(2)>');
        $page()->assertDontSee('<img src=x onerror=alert(2)>', false);
        $page()->callAction('archive');

        $this->assertSame(Status::Archived, $request->refresh()->status);
        $this->assertSame(['À contacter → Archivée', '<img src=x onerror=alert(2)>', 'Rappeler mardi', 'Nouvelle → À contacter'], $request->events->map->summary()->all());
        $this->assertSame([$this->admin->id], $request->events->pluck('user_id')->unique()->all());
        $page()->assertSee('Rappeler mardi')->callAction('delete');
        $this->assertDatabaseCount('project_requests', 0);
        $this->assertDatabaseCount('project_request_events', 0);
    }

    public function test_the_export_is_filtered_traced_and_safe_in_a_spreadsheet(): void
    {
        $this->travelTo('2026-05-01 10:00');
        $request = $this->request(['name' => '=HYPERLINK("http://pirate")', 'phone' => '+33 6 00 00 00 00', 'description' => "Ligne 1\n; \"suite\""]);
        $other = $this->request(['name' => 'Autre', 'status' => 'refused']);
        $this->travel(1)->days();

        Log::spy();
        $response = Livewire::test(ListProjectRequests::class)->filterTable('status', ['new'])->callAction('export');
        $csv = base64_decode($response->effects['download']['content']);

        $this->assertStringStartsWith("\u{FEFF}", $csv);
        Log::shouldHaveReceived('info')->once()->with('Export de demandes de projets', ['user_id' => $this->admin->id, 'demandes' => 1]);
        $stream = fopen('php://memory', 'r+');
        fwrite($stream, substr($csv, 3));
        rewind($stream);
        $header = fgetcsv($stream, null, ';', '"', '');
        $row = array_combine($header, fgetcsv($stream, null, ';', '"', ''));
        $this->assertFalse(fgetcsv($stream, null, ';', '"', ''));

        $this->assertSame('\'=HYPERLINK("http://pirate")', $row['Nom']);
        $this->assertSame("'+33 6 00 00 00 00", $row['Téléphone']);
        $this->assertSame("Ligne 1\n; \"suite\"", $row['Description']);
        $this->assertSame('Nouvelle', $row['Statut']);
        $this->assertSame('2026-05-01 12:00', $row['Reçue le']); // heure de Paris
        $event = ProjectRequestEvent::sole();
        $this->assertSame([$request->id, 'export', $this->admin->id], [$event->project_request_id, $event->type, $event->user_id]);
        $this->assertSame('2026-05-01', $request->refresh()->updated_at->toDateString()); // pas une activité
    }

    public function test_choices_can_be_added_but_not_duplicated(): void
    {
        $page = fn (string $slug) => Livewire::test(ManageProjectRequestOptions::class)
            ->callAction('create', ['kind' => 'budget', 'label' => 'À définir ensemble', 'slug' => $slug, 'is_active' => true]);

        $page('a-definir')->assertHasNoActionErrors(); // même identifiant dans une autre liste : permis
        $page('a-definir')->assertHasActionErrors(['slug']);
        $page('Avec espace')->assertHasActionErrors(['slug']);
    }

    public function test_dashboard_figures(): void
    {
        $stats = fn () => Livewire::test(ProjectRequestStats::class);
        $stats()->assertSeeInOrder(['Nouvelles', '0', 'Qualifiées', '—', 'Transformation', '—']);

        $this->request();
        $won = $this->request();
        $won->changeStatus(Status::Accepted);
        $won->changeStatus(Status::Archived); // reste comptée comme acceptée
        $this->request(['project_types' => ['Application web', 'Identité visuelle']])->changeStatus(Status::Refused);
        $this->request()->changeStatus(Status::Refused);

        $stats()->assertSeeInOrder(['Nouvelles', '1', 'À traiter', '1', 'Qualifiées', '25 %', 'Transformation', '33 %']);

        $data = fn (string $widget) => (new \ReflectionMethod($widget, 'getData'))->invoke(new $widget);
        $this->assertSame(['Application web', 'Identité visuelle'], $data(ProjectRequestsByType::class)['labels']);
        $this->assertSame([4, 1], $data(ProjectRequestsByType::class)['datasets'][0]['data']);
        $months = $data(ProjectRequestsByMonth::class);
        $this->assertCount(12, $months['labels']);
        $this->assertSame(4, end($months['datasets'][0]['data']));
    }

    public function test_purge_spares_recent_and_won_requests(): void
    {
        $this->assertSame(12, config('contact.retention_months'));
        $this->travelTo(now()->subMonths(13));
        $old = $this->request();
        $won = $this->request(['status' => 'done']);
        $active = $this->request();
        $archivedWon = $this->request();
        $archivedWon->changeStatus(Status::Accepted);
        $archivedWon->changeStatus(Status::Archived);
        $archived = $this->request();
        $archived->changeStatus(Status::Archived);
        $this->travelBack();
        $active->addNote('Toujours intéressé');
        $recent = $this->request();

        $this->artisan('model:prune', ['--model' => [ProjectRequest::class]])->assertSuccessful();

        $this->assertModelMissing($old);
        $this->assertModelMissing($archived);
        foreach ([$won, $archivedWon, $active, $recent] as $kept) {
            $this->assertModelExists($kept);
        }
        $this->artisan('schedule:list')->expectsOutputToContain('model:prune')->assertSuccessful();
    }

    public function test_an_invalid_retention_never_purges_everything(): void
    {
        foreach (['', '0', '-3', 'abc'] as $value) {
            putenv("CONTACT_RETENTION_MONTHS=$value");
            $_ENV['CONTACT_RETENTION_MONTHS'] = $_SERVER['CONTACT_RETENTION_MONTHS'] = $value;
            $this->assertSame(12, (require config_path('contact.php'))['retention_months'], "« $value »");
        }
        putenv('CONTACT_RETENTION_MONTHS');
        unset($_ENV['CONTACT_RETENTION_MONTHS'], $_SERVER['CONTACT_RETENTION_MONTHS']);
    }
}

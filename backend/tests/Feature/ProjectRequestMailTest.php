<?php

namespace Tests\Feature;

use App\Jobs\SendProjectRequestMails;
use App\Models\ProjectRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Log\Events\MessageLogged;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Tests\TestCase;

class ProjectRequestMailTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config([
            'contact.mail_enabled' => true, 'contact.notify_to' => 'moi@test.local',
            'mail.from' => ['address' => 'site@test.local', 'name' => 'ÉPURE'],
            'mail.mailers.smtp' => ['transport' => 'array'],
        ]);
    }

    private function deposit(string $email = 'victime@test.local'): ProjectRequest
    {
        $this->postJson('/api/v1/project-requests', [
            'submission_id' => (string) Str::uuid(), 'privacy_notice_version' => '2026-12-30',
            'project_types' => ['application-web'], 'project_stage' => 'idee', 'description' => 'Visitez http://pirate.example',
            'customer_type' => 'individual', 'name' => 'Pirate Gagnant', 'email' => $email, 'preferred_contact' => 'email',
        ])->assertCreated();

        return ProjectRequest::latest('id')->first();
    }

    private function sent(): array
    {
        return Mail::mailer('smtp')->getSymfonyTransport()->messages()->map(fn ($m) => $m->getOriginalMessage())->all();
    }

    public function test_both_mails_leave_without_any_typed_text(): void
    {
        $request = $this->deposit();
        [$notification, $receipt] = $this->sent();

        $this->assertSame('moi@test.local', $notification->getTo()[0]->getAddress());
        $this->assertStringContainsString("/admin/project-requests/{$request->id}", $notification->getTextBody());
        $this->assertSame('victime@test.local', $receipt->getTo()[0]->getAddress());
        foreach ([$notification, $receipt] as $mail) {
            $this->assertStringContainsString($request->reference, $mail->getSubject());
            $this->assertStringNotContainsStringIgnoringCase('pirate', $mail->getSubject().$mail->getTextBody());
        }
        $this->assertNotNull($request->notified_at);
        $this->assertSame('Envoyés', $request->mailState());
    }

    public function test_ten_sends_of_the_same_request_notify_once(): void
    {
        $request = $this->deposit();
        $body = [
            'submission_id' => $request->submission_id, 'privacy_notice_version' => '2026-12-30', 'project_types' => ['application-web'], 'project_stage' => 'idee',
            'description' => 'Visitez http://pirate.example', 'customer_type' => 'individual', 'name' => 'P', 'email' => 'victime@test.local', 'preferred_contact' => 'email',
        ];
        foreach (range(1, 9) as $i) {
            $this->travel(1)->minutes(); // limite par visiteur
            $this->postJson('/api/v1/project-requests', $body)->assertOk()->assertExactJson(['reference' => $request->reference]);
        }
        $this->assertDatabaseCount('project_requests', 1);
        $this->assertCount(2, $this->sent());
    }

    public function test_an_unreachable_server_keeps_the_request_and_shows_the_failure(): void
    {
        $logs = '';
        Event::listen(function (MessageLogged $e) use (&$logs) {
            $logs .= $e->message.($e->context['exception'] ?? '');
        });
        config(['mail.mailers.smtp' => ['transport' => 'smtp', 'host' => '127.0.0.1', 'port' => 1]]);

        $request = $this->deposit();

        $this->assertSame('Non envoyés : TransportException', $request->mailState());
        $this->assertStringNotContainsString('victime', $logs);
    }

    public function test_a_retry_only_sends_what_is_missing(): void
    {
        $request = $this->deposit();
        $request->update(['acknowledged_at' => null, 'mail_error' => 'TransportException']);

        SendProjectRequestMails::dispatch($request->fresh());

        $this->assertCount(3, $this->sent());
        $this->assertSame('victime@test.local', $this->sent()[2]->getTo()[0]->getAddress());
        $this->assertSame('Envoyés', $request->refresh()->mailState());
    }

    public function test_receipts_are_capped_but_never_the_request_nor_the_notification(): void
    {
        foreach (['la.victime@gmail.com', 'LaVictime+1@gmail.com', 'l.a.victime@googlemail.com'] as $email) {
            $this->assertSame('Envoyés', $this->deposit($email)->mailState());
        }
        $capped = $this->deposit('lavictime+3@gmail.com');
        $this->assertSame('Non envoyés : plafond d’accusés atteint', $capped->mailState());
        $this->assertNotNull($capped->notified_at);
        $this->assertNull($capped->acknowledged_at);

        $this->travel(2)->minutes(); // limite par visiteur
        $this->assertSame('Envoyés', $this->deposit('autre@test.local')->mailState());
        RateLimiter::increment('receipts', 86400, SendProjectRequestMails::RECEIPTS_PER_DAY);
        $this->assertNull($this->deposit('encore@test.local')->acknowledged_at);
    }

    public function test_nothing_leaves_without_smtp(): void
    {
        config(['contact.mail_enabled' => false]);
        $this->assertSame('Non envoyés : SMTP non configuré', $this->deposit()->mailState());
        $this->assertSame([], $this->sent());
    }
}

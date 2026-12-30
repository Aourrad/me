<?php

namespace App\Jobs;

use App\Models\ProjectRequest;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;
use Throwable;

/**
 * Notification à l'administrateur et accusé de réception. Aucun des deux ne reprend la saisie : l'accusé
 * servirait sinon à écrire n'importe quoi à un tiers, la notification sortirait les données du site.
 */
class SendProjectRequestMails implements ShouldQueue
{
    use Queueable;

    public int $tries = 4;

    public bool $deleteWhenMissingModels = true;

    public function __construct(public ProjectRequest $request) {}

    public function handle(): void
    {
        if (! config('contact.mail_enabled')) {
            return;
        }

        $reference = $this->request->reference;
        $error = null;
        foreach ([
            'notified_at' => [config('contact.notify_to'), "Nouvelle demande de projet $reference",
                "Une demande de projet vient d'arriver.\n\nLa lire : ".url("/admin/project-requests/{$this->request->id}")],
            'acknowledged_at' => [$this->request->email, "Votre demande $reference est bien reçue",
                "Bonjour,\n\nVotre demande de projet est bien enregistrée sous la référence $reference.\n"
                ."Je la lis moi-même et je reviens vers vous.\n\n"
                ."Si vous n'êtes pas à l'origine de cette demande, ignorez ce message."],
        ] as $column => [$to, $subject, $text]) {
            if ($this->request->$column) {
                continue;
            }
            try {
                // Mailer nommé : celui par défaut (`log`) écrirait le message dans les journaux.
                Mail::mailer('smtp')->raw($text, fn ($message) => $message->to($to)->subject($subject));
                $this->save([$column => now()]);
            } catch (Throwable $e) {
                $error = class_basename($e); // le message peut contenir l'adresse
            }
        }
        $this->save(['mail_error' => $error]);

        if ($error && $this->attempts() < $this->tries) {
            $this->release([60, 600, 3600][$this->attempts() - 1]);
        }
    }

    /** Sans toucher `updated_at`, qui date la dernière activité. */
    private function save(array $values): void
    {
        ProjectRequest::withoutTimestamps(fn () => $this->request->update($values));
    }
}

<?php

namespace App\Support;

use App\Models\ProjectRequest;
use App\Models\ProjectRequestEvent;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Log;

/** Export pour tableur français (BOM, point-virgule). Pas d'export Filament : voir backend/README.md, openspout. */
class ProjectRequestCsv
{
    /** @param resource $out */
    public static function write(Builder $query, $out, ?int $userId): void
    {
        // Tout entre guillemets : fputcsv laisserait nue une cellule contenant une virgule, coupée par un autre séparateur.
        $row = fn (array $cells) => fwrite($out, implode(';', array_map(self::cell(...), $cells))."\r\n");

        fwrite($out, "\u{FEFF}");
        $row(['Référence', 'Reçue le', 'Statut', 'Nom', 'E-mail', 'Téléphone', 'Profil', 'Société', 'Prestations', 'État du projet',
            'Description', 'Objectifs', 'Fonctionnalités', 'Site existant', 'Budget', 'Échéance', 'Hébergement', 'Maintenance',
            'Contact préféré', 'Disponibilités']);

        // Trace qui survit à la suppression des demandes ; aucune donnée personnelle.
        Log::info('Export de demandes de projets', ['user_id' => $userId, 'demandes' => $query->count()]);
        $query->reorder()->chunkById(200, function ($requests) use ($row, $userId) {
            // Tracé avant d'écrire : un téléchargement interrompu a quand même sorti des données.
            ProjectRequestEvent::insert($requests->map(fn ($r) => [
                'project_request_id' => $r->id, 'user_id' => $userId, 'type' => 'export', 'created_at' => now(),
            ])->all());
            foreach ($requests as $r) {
                $row([$r->reference, $r->created_at->timezone(ProjectRequest::TIMEZONE)->format('Y-m-d H:i'), $r->status->getLabel(), $r->name, $r->email, $r->phone,
                    ProjectRequest::CUSTOMER_TYPES[$r->customer_type], $r->company, implode(', ', $r->project_types), $r->project_stage,
                    $r->description, $r->objectives, $r->desired_features, $r->existing_url, $r->budget_range, $r->desired_deadline,
                    ProjectRequest::NEEDS[$r->hosting_required] ?? '', ProjectRequest::NEEDS[$r->maintenance_required] ?? '',
                    ProjectRequest::CONTACTS[$r->preferred_contact], $r->availability]);
            }
        });
    }

    /** Un tableur exécute une cellule qui commence ainsi. */
    private static function cell(?string $value): string
    {
        $safe = preg_match('/^\s*[=+\-@\t\r]/', (string) $value) ? "'$value" : (string) $value;

        return '"'.str_replace('"', '""', $safe).'"';
    }
}

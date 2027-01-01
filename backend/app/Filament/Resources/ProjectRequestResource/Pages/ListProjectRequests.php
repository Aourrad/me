<?php

namespace App\Filament\Resources\ProjectRequestResource\Pages;

use App\Enums\ProjectRequestStatus;
use App\Filament\Resources\ProjectRequestResource;
use App\Support\ProjectRequestCsv;
use App\Support\Turnstile;
use Filament\Actions\Action;
use Filament\Resources\Components\Tab;
use Filament\Resources\Pages\ListRecords;
use Illuminate\Database\Eloquent\Builder;

class ListProjectRequests extends ListRecords
{
    protected static string $resource = ProjectRequestResource::class;

    /** Sans l'attribut #[Url] du parent : un nom ou un e-mail cherché finirait dans l'adresse, donc dans les journaux. */
    public $tableSearch = '';

    public function getSubheading(): ?string
    {
        return Turnstile::problem();
    }

    public function getTabs(): array
    {
        return [
            'actives' => Tab::make('Actives')->modifyQueryUsing(fn (Builder $query) => $query->where('status', '!=', ProjectRequestStatus::Archived)),
            'archives' => Tab::make('Archivées')->modifyQueryUsing(fn (Builder $query) => $query->where('status', ProjectRequestStatus::Archived)),
            'toutes' => Tab::make('Toutes'),
        ];
    }

    protected function getHeaderActions(): array
    {
        return [
            Action::make('export')
                ->label('Exporter en CSV')
                ->icon('heroicon-o-arrow-down-tray')
                ->requiresConfirmation()
                ->modalDescription('Exporte les demandes affichées (onglet, recherche et filtres compris). Le fichier contient des données personnelles ; l’export est noté dans l’historique de chaque demande.')
                ->action(function () {
                    $query = $this->getFilteredTableQuery();
                    $userId = auth()->id();

                    return response()->streamDownload(
                        fn () => ProjectRequestCsv::write($query, fopen('php://output', 'w'), $userId),
                        'demandes-'.now()->format('Y-m-d').'.csv',
                        ['Content-Type' => 'text/csv; charset=UTF-8'],
                    );
                }),
        ];
    }
}

<?php

namespace App\Filament\Resources\ProjectRequestResource\Pages;

use App\Enums\ProjectRequestStatus;
use App\Filament\Resources\ProjectRequestResource;
use App\Models\ProjectRequest;
use Filament\Actions\Action;
use Filament\Actions\DeleteAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Resources\Pages\ViewRecord;

class ViewProjectRequest extends ViewRecord
{
    protected static string $resource = ProjectRequestResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Action::make('status')
                ->label('Changer le statut')
                ->fillForm(fn (ProjectRequest $record) => ['status' => $record->status->value])
                ->form([Select::make('status')->label('Statut')->options(ProjectRequestStatus::class)->required()])
                ->action(function (ProjectRequest $record, array $data) {
                    $status = $data['status'];
                    $record->changeStatus($status instanceof ProjectRequestStatus ? $status : ProjectRequestStatus::from($status));
                }),
            Action::make('note')
                ->label('Ajouter une note')
                ->color('gray')
                ->form([Textarea::make('note')->label('Note interne')->required()->maxLength(5000)->rows(5)])
                ->action(fn (ProjectRequest $record, array $data) => $record->addNote($data['note'])),
            Action::make('archive')
                ->label('Archiver')
                ->color('gray')
                ->hidden(fn (ProjectRequest $record) => $record->status === ProjectRequestStatus::Archived)
                ->requiresConfirmation()
                ->action(fn (ProjectRequest $record) => $record->changeStatus(ProjectRequestStatus::Archived)),
            DeleteAction::make(),
        ];
    }
}

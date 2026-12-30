<?php

namespace App\Filament\Resources\ProjectRequestOptionResource\Pages;

use App\Filament\Resources\ProjectRequestOptionResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ManageRecords;

class ManageProjectRequestOptions extends ManageRecords
{
    protected static string $resource = ProjectRequestOptionResource::class;

    protected function getHeaderActions(): array
    {
        return [CreateAction::make()];
    }
}

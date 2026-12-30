<?php

namespace App\Filament\Widgets;

use App\Models\ProjectRequest;
use Filament\Widgets\ChartWidget;

class ProjectRequestsByType extends ChartWidget
{
    protected static ?string $heading = 'Demandes par prestation';

    protected static ?string $pollingInterval = null;

    protected function getData(): array
    {
        $types = ProjectRequest::pluck('project_types')->flatten()->countBy()->sortDesc();

        return [
            'datasets' => [['label' => 'Demandes', 'data' => $types->values()->all()]],
            'labels' => $types->keys()->all(),
        ];
    }

    protected function getType(): string
    {
        return 'bar';
    }

    protected function getOptions(): array
    {
        return ['indexAxis' => 'y'];
    }
}

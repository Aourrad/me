<?php

namespace App\Filament\Widgets;

use App\Models\ProjectRequest;
use Filament\Widgets\ChartWidget;

class ProjectRequestsByMonth extends ChartWidget
{
    protected static ?string $heading = 'Demandes par mois';

    protected static ?string $pollingInterval = null;

    protected function getData(): array
    {
        $start = now(ProjectRequest::TIMEZONE)->startOfMonth()->subMonths(11);
        $dates = ProjectRequest::where('created_at', '>=', $start->copy()->utc())->pluck('created_at')->countBy(fn ($date) => $date->timezone(ProjectRequest::TIMEZONE)->format('Y-m'));
        $months = collect(range(0, 11))->map(fn ($i) => $start->copy()->addMonths($i));

        return [
            'datasets' => [['label' => 'Demandes', 'data' => $months->map(fn ($m) => $dates[$m->format('Y-m')] ?? 0)->all()]],
            'labels' => $months->map(fn ($m) => $m->format('m/Y'))->all(),
        ];
    }

    protected function getType(): string
    {
        return 'bar';
    }
}

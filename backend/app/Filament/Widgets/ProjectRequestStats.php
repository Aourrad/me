<?php

namespace App\Filament\Widgets;

use App\Enums\ProjectRequestStatus as Status;
use App\Models\ProjectRequest;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class ProjectRequestStats extends StatsOverviewWidget
{
    protected function getStats(): array
    {
        $in = fn (array $statuses) => ProjectRequest::whereIn('status', $statuses)->count();
        // Une demande archivée ou refusée est passée par d'autres statuts : l'historique fait foi.
        $reached = fn (array $statuses) => ProjectRequest::where(fn ($q) => $q->whereIn('status', $statuses)
            ->orWhereHas('events', fn ($e) => $e->whereIn('to_status', $statuses)))->count();

        return [
            Stat::make('Nouvelles', $in([Status::New])),
            Stat::make('À traiter', $in(Status::TODO)),
            Stat::make('Qualifiées', self::share($reached(Status::QUALIFIED), ProjectRequest::count()))->description('« À contacter » ou au-delà'),
            Stat::make('Transformation', self::share($reached(Status::WON), $reached([...Status::WON, Status::Refused])))->description('Acceptées parmi les demandes acceptées ou refusées'),
        ];
    }

    public static function share(int $part, int $whole): string
    {
        return $whole === 0 ? '—' : round(100 * $part / $whole).' %';
    }
}

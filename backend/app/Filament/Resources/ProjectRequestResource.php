<?php

namespace App\Filament\Resources;

use App\Enums\ProjectRequestStatus;
use App\Filament\Resources\ProjectRequestResource\Pages;
use App\Models\ProjectRequest;
use Filament\Forms;
use Filament\Infolists\Components\RepeatableEntry;
use Filament\Infolists\Components\Section;
use Filament\Infolists\Components\TextEntry;
use Filament\Infolists\Infolist;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\HtmlString;

class ProjectRequestResource extends Resource
{
    protected static ?string $model = ProjectRequest::class;

    protected static ?string $slug = 'project-requests';

    protected static ?string $navigationIcon = 'heroicon-o-inbox';

    protected static ?string $navigationGroup = 'Demandes';

    protected static ?string $navigationLabel = 'Demandes de projets';

    protected static ?string $modelLabel = 'demande';

    protected static ?string $pluralModelLabel = 'demandes';

    protected static ?string $recordTitleAttribute = 'reference';

    public static function canCreate(): bool
    {
        return false;
    }

    public static function getNavigationBadge(): ?string
    {
        return (string) (ProjectRequest::where('status', ProjectRequestStatus::New)->count() ?: '') ?: null;
    }

    public static function table(Table $table): Table
    {
        // Libellés des demandes, et non les choix actuels : une option renommée laisserait les anciennes introuvables.
        $options = fn (string $column) => fn () => ProjectRequest::whereNotNull($column)->pluck($column)->flatten()->unique()->sort()->mapWithKeys(fn ($l) => [$l => $l])->all();
        $day = fn (string $date) => Carbon::parse($date, ProjectRequest::TIMEZONE);

        return $table
            ->defaultSort('created_at', 'desc')
            ->columns([
                Tables\Columns\TextColumn::make('reference')->label('Référence')->searchable(),
                Tables\Columns\TextColumn::make('created_at')->label('Reçue le')->dateTime('d/m/Y H:i', ProjectRequest::TIMEZONE)->sortable(),
                Tables\Columns\TextColumn::make('name')->label('Nom')->description(fn (ProjectRequest $record) => $record->company)
                    ->searchable(['name', 'email', 'company', 'description']),
                Tables\Columns\TextColumn::make('project_types')->label('Prestations')->badge()->color('gray'),
                Tables\Columns\TextColumn::make('budget_range')->label('Budget')->placeholder('—')->toggleable(),
                Tables\Columns\TextColumn::make('status')->label('Statut')->badge(),
                Tables\Columns\TextColumn::make('mail')->label('E-mails')->state(fn (ProjectRequest $record) => $record->mailState())
                    ->color(fn (ProjectRequest $record) => $record->mail_error ? 'danger' : 'gray')->toggleable(),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('status')->label('Statut')->options(ProjectRequestStatus::class)->multiple(),
                Tables\Filters\SelectFilter::make('type')->label('Prestation')->options($options('project_types'))
                    ->query(fn (Builder $query, array $data) => $query->when($data['value'] ?? null, fn ($q, $v) => $q->whereJsonContains('project_types', $v))),
                Tables\Filters\SelectFilter::make('budget_range')->label('Budget')->options($options('budget_range')),
                Tables\Filters\Filter::make('created_at')
                    ->form([
                        Forms\Components\DatePicker::make('from')->label('Reçue à partir du'),
                        Forms\Components\DatePicker::make('until')->label('Reçue jusqu’au'),
                    ])
                    ->query(fn (Builder $query, array $data) => $query
                        ->when($data['from'] ?? null, fn ($q, $d) => $q->where('created_at', '>=', $day($d)->startOfDay()->utc()))
                        ->when($data['until'] ?? null, fn ($q, $d) => $q->where('created_at', '<=', $day($d)->endOfDay()->utc()))),
            ])
            ->actions([Tables\Actions\ViewAction::make()]);
    }

    public static function infolist(Infolist $infolist): Infolist
    {
        // Saisie d'un visiteur : échappée, puis seuls les retours à la ligne deviennent du HTML.
        $lines = fn (?string $state) => new HtmlString(nl2br(e($state)));
        $text = fn (string $name, string $label) => TextEntry::make($name)->label($label)->placeholder('—')
            ->columnSpanFull()->formatStateUsing($lines)->extraAttributes(['style' => 'overflow-wrap: anywhere']);
        $entry = fn (string $name, string $label) => TextEntry::make($name)->label($label)->placeholder('—');
        $choice = fn (string $name, string $label, array $labels) => $entry($name, $label)->formatStateUsing(fn ($state) => $labels[$state] ?? $state);

        return $infolist->schema([
            Section::make('Suivi')->columns(3)->schema([
                $entry('status', 'Statut')->badge(),
                $entry('created_at', 'Reçue le')->dateTime('d/m/Y H:i', ProjectRequest::TIMEZONE),
                $entry('mail', 'E-mails')->state(fn (ProjectRequest $record) => $record->mailState()),
            ]),
            Section::make('Coordonnées')->columns(3)->schema([
                $entry('name', 'Nom'),
                $entry('email', 'E-mail')->copyable(),
                $entry('phone', 'Téléphone')->copyable(),
                $choice('customer_type', 'Profil', ProjectRequest::CUSTOMER_TYPES),
                $entry('company', 'Société'),
                $choice('preferred_contact', 'Contact préféré', ProjectRequest::CONTACTS),
                $entry('availability', 'Disponibilités'),
                $entry('privacy_notice_version', 'Page de confidentialité du'),
            ]),
            Section::make('Projet')->columns(3)->schema([
                $entry('project_types', 'Prestations')->badge()->color('gray'),
                $entry('project_stage', 'État du projet'),
                $entry('budget_range', 'Budget'),
                $entry('desired_deadline', 'Échéance'),
                $choice('hosting_required', 'Hébergement', ProjectRequest::NEEDS),
                $choice('maintenance_required', 'Maintenance', ProjectRequest::NEEDS),
                $text('description', 'Description'),
                $text('objectives', 'Objectifs'),
                $text('desired_features', 'Fonctionnalités'),
                $text('existing_url', 'Site existant'),
            ]),
            Section::make('Historique et notes')->schema([
                RepeatableEntry::make('events')->hiddenLabel()->placeholder('Aucune activité')->columns(3)->schema([
                    TextEntry::make('created_at')->hiddenLabel()->dateTime('d/m/Y H:i', ProjectRequest::TIMEZONE),
                    TextEntry::make('user.name')->hiddenLabel()->placeholder('—'),
                    TextEntry::make('summary')->hiddenLabel()->state(fn ($record) => $record->summary())
                        ->formatStateUsing($lines)->extraAttributes(['style' => 'overflow-wrap: anywhere']),
                ]),
            ]),
        ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListProjectRequests::route('/'),
            'view' => Pages\ViewProjectRequest::route('/{record}'),
        ];
    }
}

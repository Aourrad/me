<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ProjectRequestOptionResource\Pages;
use App\Models\ProjectRequestOption;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Validation\Rules\Unique;

class ProjectRequestOptionResource extends Resource
{
    protected static ?string $model = ProjectRequestOption::class;

    protected static ?string $slug = 'project-request-options';

    protected static ?string $navigationIcon = 'heroicon-o-list-bullet';

    protected static ?string $navigationGroup = 'Demandes';

    protected static ?string $navigationLabel = 'Choix du formulaire';

    protected static ?string $modelLabel = 'choix';

    protected static ?string $pluralModelLabel = 'choix du formulaire';

    public static function form(Form $form): Form
    {
        return $form->schema([
            Forms\Components\Select::make('kind')->label('Liste')->options(ProjectRequestOption::KINDS)->required()->disabledOn('edit')
                ->helperText('Sans tranche de budget active, la question du budget n’est pas posée.'),
            Forms\Components\TextInput::make('label')->label('Libellé')->required()->maxLength(80),
            Forms\Components\TextInput::make('slug')->label('Identifiant')->required()->maxLength(60)->disabledOn('edit')
                ->regex('/^[a-z0-9-]+$/')->helperText('Minuscules, chiffres et tirets. Sert aux liens /contact?type=…')
                ->unique(ignoreRecord: true, modifyRuleUsing: fn (Unique $rule, Forms\Get $get) => $rule->where('kind', $get('kind'))),
            Forms\Components\Toggle::make('is_active')->label('Proposé')->default(true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultGroup(Tables\Grouping\Group::make('kind')->label('Liste')->getTitleFromRecordUsing(fn ($record) => ProjectRequestOption::KINDS[$record->kind]))
            ->reorderable('position')
            ->defaultSort('position')
            ->paginated(false)
            ->columns([
                Tables\Columns\TextColumn::make('label')->label('Libellé'),
                Tables\Columns\TextColumn::make('slug')->label('Identifiant')->color('gray'),
                Tables\Columns\ToggleColumn::make('is_active')->label('Proposé'),
            ])
            ->actions([Tables\Actions\EditAction::make(), Tables\Actions\DeleteAction::make()]);
    }

    public static function getPages(): array
    {
        return ['index' => Pages\ManageProjectRequestOptions::route('/')];
    }
}

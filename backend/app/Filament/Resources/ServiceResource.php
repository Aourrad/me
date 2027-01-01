<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ServiceResource\Pages;
use App\Models\Service;
use Filament\Forms;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;

class ServiceResource extends Resource
{
    protected static ?string $model = Service::class;

    protected static ?string $navigationIcon = 'heroicon-o-briefcase';

    protected static ?string $navigationLabel = 'Services';

    protected static ?string $modelLabel = 'service';

    protected static ?string $pluralModelLabel = 'services';

    /** Tout est obligatoire, brouillon compris : publier se fait en un clic, sans repasser par ce formulaire. */
    public static function form(Form $form): Form
    {
        return $form->columns(1)->schema([
            Forms\Components\Section::make('Présentation')->columns(2)->schema([
                TextInput::make('name')->label('Nom')->required()->maxLength(80)->helperText('Menu, fil d’Ariane et moteurs de recherche.'),
                TextInput::make('slug')->label('Adresse')->prefix('/services/')->required()->maxLength(60)->disabledOn('edit')
                    ->regex('/^[a-z0-9]+(-[a-z0-9]+)*$/')->unique(ignoreRecord: true)
                    ->helperText('Définitive. Identique à un choix du formulaire, elle le coche d’avance.'),
                TextInput::make('title')->label('Titre de la page')->required()->maxLength(80),
                TextInput::make('need')->label('Besoin, avec les mots du client')->required()->maxLength(140)->helperText('Sans guillemets.'),
                Textarea::make('lead')->label('Introduction')->required()->maxLength(300)->rows(2)->columnSpanFull(),
                Textarea::make('body')->label('Texte')->required()->minLength(300)->maxLength(4000)->rows(9)->columnSpanFull()
                    ->helperText('Une ligne vide sépare deux paragraphes.'),
            ]),
            Forms\Components\Section::make('Détail')->schema([
                self::texts('offers', 'Ce que je fais'),
                self::texts('examples', 'Exemples'),
                self::pairs('steps', 'Déroulé', 'b', 'Étape', 'p', 'Texte')->minItems(1),
                self::pairs('costs', 'Coûts à prévoir', 'k', 'Poste', 'p', 'Texte')->minItems(1),
                self::pairs('protection', 'Mesures de protection', 'k', 'Mesure', 'p', 'Explication',
                    Select::make('scope')->label('Mention')->options(Service::SCOPES)->required()->native(false))->maxItems(12)
                    // Jamais remplies : reste nul, `content:import` peut encore les proposer.
                    ->mutateDehydratedStateUsing(fn (?array $state, ?Service $record) => $state || $record?->protection !== null ? array_values($state ?? []) : null)
                    ->helperText('Facultatif. Affiché sous « Protéger votre site et vos données ».'),
                self::pairs('faq', 'Questions', 'q', 'Question', 'a', 'Réponse'),
            ]),
            Forms\Components\Section::make('Moteurs de recherche')->schema([
                Textarea::make('description')->label('Description')->required()->maxLength(180)->rows(2),
            ]),
        ]);
    }

    private static function texts(string $name, string $label): Repeater
    {
        return Repeater::make($name)->label($label)->minItems(1)->maxItems(12)
            ->simple(TextInput::make('text')->required()->maxLength(160));
    }

    private static function pairs(string $name, string $label, string $head, string $headLabel, string $text, string $textLabel, Select ...$more): Repeater
    {
        return Repeater::make($name)->label($label)->maxItems(8)->defaultItems(0)->collapsible()
            ->itemLabel(fn (array $state) => $state[$head] ?? null)
            ->schema([
                TextInput::make($head)->label($headLabel)->required()->maxLength(140),
                Textarea::make($text)->label($textLabel)->required()->maxLength(500)->rows(2),
                ...$more,
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->reorderable('position')
            ->defaultSort('position')
            ->paginated(false)
            ->columns([
                Tables\Columns\TextColumn::make('name')->label('Nom')->weight('bold'),
                Tables\Columns\TextColumn::make('slug')->label('Adresse')->color('gray')->prefix('/services/'),
                Tables\Columns\ToggleColumn::make('is_published')->label('Publié'),
            ])
            ->actions([
                Tables\Actions\EditAction::make()->slideOver()->modalWidth('4xl'),
                Tables\Actions\DeleteAction::make(),
            ]);
    }

    public static function getPages(): array
    {
        return ['index' => Pages\ManageServices::route('/')];
    }
}

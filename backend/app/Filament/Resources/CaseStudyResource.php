<?php

namespace App\Filament\Resources;

use App\Filament\Resources\CaseStudyResource\Pages;
use App\Models\CaseStudy;
use App\Models\Service;
use Filament\Forms;
use Filament\Forms\Components\Checkbox;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;

class CaseStudyResource extends Resource
{
    protected static ?string $model = CaseStudy::class;

    protected static ?string $navigationIcon = 'heroicon-o-document-magnifying-glass';

    protected static ?string $navigationLabel = 'Études de cas';

    protected static ?string $modelLabel = 'étude de cas';

    protected static ?string $pluralModelLabel = 'études de cas';

    public static function form(Form $form): Form
    {
        return $form->columns(1)->schema([
            Forms\Components\Section::make('Présentation')->columns(2)->schema([
                TextInput::make('name')->label('Nom')->required()->maxLength(80)->helperText('Listes, fil d’Ariane et moteurs de recherche.'),
                TextInput::make('slug')->label('Adresse')->prefix('/projets/')->required()->maxLength(60)->disabledOn('edit')
                    ->regex('/^[a-z0-9]+(-[a-z0-9]+)*$/')->unique(ignoreRecord: true)
                    ->helperText('Définitive. Une carte de l’accueil y mène si son lien est /projets/ suivi de cette adresse.'),
                TextInput::make('title')->label('Titre de la page')->required()->maxLength(80)->columnSpanFull(),
                self::area('lead', 'Introduction', 300, 2)->required(),
            ]),
            Forms\Components\Section::make('Lecture simple')->description('Sans nom de client ni détail confidentiel. Une rubrique vide n’est pas affichée.')->schema([
                self::area('context', 'Contexte', 1000),
                self::area('problem', 'Problème', 1000)->required(),
                self::area('audience', 'Public', 600),
                self::area('role', 'Mon rôle', 600)->required(),
                self::area('solution', 'Solution', 2000, 6)->required(),
                self::texts('results', 'Résultats vérifiables'),
            ]),
            Forms\Components\Section::make('Lecture technique')->schema([
                self::texts('constraints', 'Contraintes'),
                self::area('architecture', 'Architecture', 2000, 6),
                self::pairs('decisions', 'Décisions'),
                self::texts('tools', 'Technologies'),
                self::pairs('difficulties', 'Difficultés'),
                self::area('lessons', 'Enseignements', 1000),
                self::area('next', 'Perspectives', 600),
            ]),
            Forms\Components\Section::make('Liens et moteurs de recherche')->schema([
                Select::make('services')->label('Prestations liées')->multiple()->maxItems(4)
                    ->options(fn () => Service::orderBy('position')->pluck('name', 'slug')->put('intelligence-artificielle', 'Intelligence artificielle'))
                    ->helperText('La première est cochée d’avance dans le formulaire. Seules les prestations publiées sont affichées.'),
                self::area('description', 'Description', 180, 2)->required(),
            ]),
            // Une étude publiée se modifie en ligne : même engagement qu'à la publication.
            self::confirmation()->dehydrated(false)->visible(fn (?CaseStudy $record) => (bool) $record?->is_published),
        ]);
    }

    private static function confirmation(): Checkbox
    {
        return Checkbox::make('confirmed')->accepted()->validationMessages(['accepted' => 'Cochez la case pour mettre ce texte en ligne.'])
            ->label('J’ai le droit de montrer ce projet, et le texte ne nomme ni client ni information confidentielle.');
    }

    private static function area(string $name, string $label, int $max, int $rows = 3): Textarea
    {
        return Textarea::make($name)->label($label)->maxLength($max)->rows($rows)->columnSpanFull()
            ->helperText($max >= 1000 ? 'Une ligne vide sépare deux paragraphes.' : null);
    }

    private static function texts(string $name, string $label): Repeater
    {
        return Repeater::make($name)->label($label)->maxItems(12)->defaultItems(0)
            ->simple(TextInput::make('text')->required()->maxLength(160));
    }

    private static function pairs(string $name, string $label): Repeater
    {
        return Repeater::make($name)->label($label)->maxItems(8)->defaultItems(0)->collapsible()
            ->itemLabel(fn (array $state) => $state['k'] ?? null)
            ->schema([
                TextInput::make('k')->label('Titre')->required()->maxLength(140),
                Textarea::make('p')->label('Texte')->required()->maxLength(600)->rows(2),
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
                Tables\Columns\TextColumn::make('slug')->label('Adresse')->color('gray')->prefix('/projets/'),
                Tables\Columns\IconColumn::make('is_published')->label('Publiée')->boolean(),
            ])
            ->actions([
                Tables\Actions\Action::make('publish')->label('Publier')->icon('heroicon-o-eye')
                    ->visible(fn (CaseStudy $record) => ! $record->is_published)
                    ->modalSubmitActionLabel('Publier')->modalCancelActionLabel('Annuler')
                    ->form([
                        self::confirmation(),
                    ])
                    ->action(fn (CaseStudy $record) => $record->update(['is_published' => true])),
                Tables\Actions\Action::make('unpublish')->label('Dépublier')->icon('heroicon-o-eye-slash')->color('gray')
                    ->visible(fn (CaseStudy $record) => $record->is_published)
                    ->action(fn (CaseStudy $record) => $record->update(['is_published' => false])),
                Tables\Actions\EditAction::make()->slideOver()->modalWidth('4xl'),
                Tables\Actions\DeleteAction::make(),
            ]);
    }

    public static function getPages(): array
    {
        return ['index' => Pages\ManageCaseStudies::route('/')];
    }
}

<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ArticleResource\Pages;
use App\Models\Article;
use App\Models\CaseStudy;
use App\Models\Service;
use Closure;
use Filament\Forms;
use Filament\Forms\Components\Builder;
use Filament\Forms\Components\SpatieMediaLibraryFileUpload;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Support\Str;

class ArticleResource extends Resource
{
    protected static ?string $model = Article::class;

    protected static ?string $navigationIcon = 'heroicon-o-document-text';

    protected static ?string $navigationLabel = 'Journal';

    protected static ?string $modelLabel = 'article';

    protected static ?string $pluralModelLabel = 'articles';

    /** Teintes d'accent partagées avec le frontend (--prime/iris/prime-2/amber). */
    public static function tones(): array
    {
        return [
            'prime' => 'Prime · teal',
            'iris' => 'Iris · violet',
            'blue' => 'Bleu',
            'amber' => 'Ambre',
        ];
    }

    public static function form(Form $form): Form
    {
        return $form->schema([
            Forms\Components\Section::make('Métadonnées')
                ->columns(2)
                ->schema([
                    Forms\Components\TextInput::make('title')
                        ->label('Titre')
                        ->required()
                        ->live(onBlur: true)
                        ->afterStateUpdated(function (?string $state, Forms\Set $set, string $operation) {
                            if ($operation === 'create') {
                                $set('slug', Str::slug((string) $state));
                            }
                        }),
                    Forms\Components\TextInput::make('slug')
                        ->required()
                        ->unique(ignoreRecord: true)
                        ->rules(['alpha_dash']),
                    Forms\Components\TextInput::make('kicker')
                        ->placeholder('JOURNAL · INGÉNIERIE'),
                    Forms\Components\TextInput::make('author')
                        ->default('Amirouche Ourrad'),
                    Forms\Components\Textarea::make('excerpt')
                        ->label('Résumé')
                        ->required(self::published())
                        ->maxLength(300)
                        ->rows(2)
                        ->columnSpanFull(),
                    Forms\Components\TextInput::make('reading_time')
                        ->label('Temps de lecture')
                        ->numeric()
                        ->default(5)
                        ->suffix('min'),
                    Forms\Components\Select::make('status')
                        ->label('Statut')
                        ->options(['draft' => 'Brouillon', 'published' => 'Publié'])
                        ->default('draft')
                        ->live()
                        ->required(),
                    Forms\Components\DatePicker::make('published_at')
                        ->label('Date de publication')
                        ->helperText('Une date future garde l’article invisible jusque-là.')
                        ->required(self::published())
                        ->native(false),
                ]),

            Forms\Components\Section::make('Classement et liens')
                ->columns(3)
                ->schema([
                    Forms\Components\Select::make('category')
                        ->label('Catégorie')
                        ->options(Article::CATEGORIES)
                        ->required(self::published()),
                    Forms\Components\Select::make('service')
                        ->label('Prestation liée')
                        ->options(fn () => Service::orderBy('position')->pluck('name', 'slug')->put('intelligence-artificielle', 'Intelligence artificielle'))
                        ->required(self::published()),
                    Forms\Components\Select::make('study')
                        ->label('Étude de cas liée')
                        ->options(fn () => CaseStudy::orderBy('position')->pluck('name', 'slug'))
                        ->helperText('Affichée seulement si l’étude est publiée.'),
                ]),

            Forms\Components\Section::make('Couverture')
                ->columns(2)
                ->schema([
                    SpatieMediaLibraryFileUpload::make('cover')
                        ->label('Image de couverture')
                        ->collection('cover')
                        ->acceptedFileTypes(Article::IMAGE_TYPES)
                        ->imageEditor()
                        ->columnSpanFull()
                        ->helperText('Optionnel — sans image, un placeholder aurora (teinte) est utilisé.'),
                    Forms\Components\Select::make('cover_tone')
                        ->label('Teinte (placeholder / accent)')
                        ->options(self::tones())
                        ->default('prime')
                        ->required(),
                    Forms\Components\TextInput::make('cover_label')
                        ->label('Étiquette')
                        ->placeholder('COVER · SYS.PARTICLES'),
                ]),

            Forms\Components\Section::make('Contenu')
                ->description('Composez l’article bloc par bloc — miroir exact du BlockRenderer du frontend.')
                ->schema([
                    self::blocksBuilder(),
                ]),

            Forms\Components\Section::make('SEO')
                ->collapsed()
                ->schema([
                    Forms\Components\Textarea::make('seo_description')
                        ->label('Meta description')
                        ->helperText('Vide : le résumé est repris.')
                        ->rows(2)
                        ->maxLength(180),
                ]),
        ]);
    }

    private static function published(): Closure
    {
        return fn (Forms\Get $get) => $get('status') === 'published';
    }

    protected static function blocksBuilder(): Builder
    {
        return Builder::make('blocks')
            ->label('Blocs')
            ->columnSpanFull()
            ->collapsible()
            ->cloneable()
            ->blockNumbers(false)
            ->blocks([
                Builder\Block::make('heading')
                    ->label('Titre de section')
                    ->icon('heroicon-o-hashtag')
                    ->schema([
                        Forms\Components\TextInput::make('text')->required(),
                        Forms\Components\Select::make('level')
                            ->options([2 => 'H2', 3 => 'H3'])->default(2),
                    ]),

                Builder\Block::make('paragraph')
                    ->label('Paragraphe')
                    ->icon('heroicon-o-bars-3-bottom-left')
                    ->schema([
                        Forms\Components\Textarea::make('html')
                            ->label('Texte')
                            ->rows(4)
                            ->required()
                            ->helperText('HTML léger autorisé : <strong> <em> <a> <code>'),
                    ]),

                Builder\Block::make('quote')
                    ->label('Citation')
                    ->icon('heroicon-o-chat-bubble-bottom-center-text')
                    ->schema([
                        Forms\Components\Textarea::make('text')->rows(2)->required(),
                        Forms\Components\TextInput::make('cite')->label('Attribution'),
                    ]),

                Builder\Block::make('list')
                    ->label('Liste')
                    ->icon('heroicon-o-list-bullet')
                    ->schema([
                        Forms\Components\Repeater::make('items')
                            ->simple(Forms\Components\TextInput::make('item')->required())
                            ->addActionLabel('Ajouter un élément'),
                    ]),

                Builder\Block::make('image')
                    ->label('Image')
                    ->icon('heroicon-o-photo')
                    ->columns(2)
                    ->schema([
                        Forms\Components\FileUpload::make('src')
                            ->acceptedFileTypes(Article::IMAGE_TYPES)
                            ->disk('public')
                            ->directory('articles')
                            ->imageEditor()
                            ->columnSpanFull(),
                        Forms\Components\Select::make('tone')->options(self::tones())->default('prime')
                            ->helperText('Teinte du placeholder si aucune image.'),
                        Forms\Components\TextInput::make('ratio')->default('16 / 10')->placeholder('16 / 9'),
                        Forms\Components\TextInput::make('label')->placeholder('FIG.01'),
                        Forms\Components\TextInput::make('caption')->label('Légende'),
                    ]),

                Builder\Block::make('gallery')
                    ->label('Galerie')
                    ->icon('heroicon-o-squares-2x2')
                    ->schema([
                        Forms\Components\TextInput::make('caption')->label('Légende'),
                        Forms\Components\Repeater::make('items')
                            ->grid(2)
                            ->columns(2)
                            ->schema([
                                Forms\Components\FileUpload::make('src')
                                    ->acceptedFileTypes(Article::IMAGE_TYPES)->disk('public')->directory('articles')->columnSpanFull(),
                                Forms\Components\Select::make('tone')->options(self::tones())->default('prime'),
                                Forms\Components\TextInput::make('label')->placeholder('ITER.01'),
                                Forms\Components\TextInput::make('caption')->columnSpanFull(),
                            ]),
                    ]),

                Builder\Block::make('schema')
                    ->label('Schéma')
                    ->icon('heroicon-o-cpu-chip')
                    ->schema([
                        Forms\Components\TextInput::make('caption')->label('Légende'),
                    ]),

                Builder\Block::make('prototype')
                    ->label('Prototype')
                    ->icon('heroicon-o-window')
                    ->schema([
                        // Chargée dans un cadre : page du site ou adresse https, jamais `javascript:`.
                        Forms\Components\TextInput::make('url')->required()->default('/')->regex('#^(/(?![/\\\\])|https://)\S*$#'),
                        Forms\Components\TextInput::make('title')->placeholder('epure — live'),
                        Forms\Components\TextInput::make('caption')->label('Légende'),
                    ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('title')
                    ->label('Titre')->searchable()->limit(44)->weight('bold'),
                Tables\Columns\TextColumn::make('category')->label('Catégorie')->badge()->color('gray')->toggleable()
                    ->formatStateUsing(fn (string $state) => Article::CATEGORIES[$state] ?? $state),
                Tables\Columns\TextColumn::make('status')
                    ->label('Statut')->badge()
                    ->color(fn (string $state) => $state === 'published' ? 'success' : 'warning')
                    ->formatStateUsing(fn (string $state) => $state === 'published' ? 'Publié' : 'Brouillon'),
                Tables\Columns\TextColumn::make('published_at')->label('Publié le')->date('d/m/Y')->sortable(),
            ])
            ->defaultSort('published_at', 'desc')
            ->filters([
                Tables\Filters\SelectFilter::make('status')
                    ->options(['draft' => 'Brouillon', 'published' => 'Publié']),
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListArticles::route('/'),
            'create' => Pages\CreateArticle::route('/create'),
            'edit' => Pages\EditArticle::route('/{record}/edit'),
        ];
    }
}

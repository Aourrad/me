<?php

namespace App\Filament\Resources;

use App\Filament\Resources\PageResource\Pages;
use App\Models\Page;
use Filament\Forms;
use Filament\Forms\Components\Builder;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder as EloquentBuilder;

class PageResource extends Resource
{
    protected static ?string $model = Page::class;

    protected static ?string $navigationIcon = 'heroicon-o-rectangle-group';

    protected static ?string $navigationLabel = 'Pages';

    protected static ?string $modelLabel = 'page';

    protected static ?string $pluralModelLabel = 'pages';

    public static function form(Form $form): Form
    {
        return $form->schema([
            Forms\Components\Section::make('Page')
                ->columns(2)
                ->schema([
                    Forms\Components\TextInput::make('slug')->required()->unique(ignoreRecord: true)->rules(['alpha_dash']),
                    Forms\Components\TextInput::make('title'),
                    Forms\Components\TextInput::make('seo.title')->label('SEO · titre')->columnSpanFull(),
                    Forms\Components\Textarea::make('seo.description')->label('SEO · description')->rows(2)->columnSpanFull(),
                ]),

            Forms\Components\Section::make('Sections')
                ->schema([
                    Builder::make('blocks')
                        ->label('Sections')
                        ->columnSpanFull()
                        ->collapsible()
                        ->blocks([
                            Builder\Block::make('hero')->icon('heroicon-o-star')->schema(self::sectionFields()),
                            Builder\Block::make('section')->icon('heroicon-o-bars-3')->schema(self::sectionFields()),
                            Builder\Block::make('services')->icon('heroicon-o-squares-2x2')->schema([
                                Forms\Components\TextInput::make('id'),
                                Forms\Components\TextInput::make('kicker'),
                                Forms\Components\TextInput::make('title'),
                                Forms\Components\Repeater::make('items')->schema([
                                    Forms\Components\TextInput::make('k')->label('Clé'),
                                    Forms\Components\TextInput::make('h')->label('Titre'),
                                    Forms\Components\Textarea::make('p')->label('Texte')->rows(2),
                                ])->columns(3),
                            ]),
                            Builder\Block::make('cta')->icon('heroicon-o-cursor-arrow-rays')->schema([
                                Forms\Components\TextInput::make('id'),
                                Forms\Components\TextInput::make('title'),
                            ]),
                        ]),
                ]),
        ]);
    }

    protected static function sectionFields(): array
    {
        return [
            Forms\Components\TextInput::make('id')->placeholder('s1'),
            Forms\Components\Select::make('align')->options(['l' => 'Gauche', 'c' => 'Centre', 'r' => 'Droite'])->default('l'),
            Forms\Components\TextInput::make('kicker')->columnSpanFull(),
            Forms\Components\TextInput::make('title')->columnSpanFull(),
            Forms\Components\Textarea::make('lead')->rows(3)->columnSpanFull(),
        ];
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('slug')->searchable()->weight('bold'),
                Tables\Columns\TextColumn::make('title')->toggleable(),
                Tables\Columns\TextColumn::make('updated_at')->dateTime('d/m/Y H:i')->sortable(),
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

    /** La ligne `home` s'édite dans la page « Contenu de la home » (structure fixe), pas ici. */
    public static function getEloquentQuery(): EloquentBuilder
    {
        return parent::getEloquentQuery()->where('slug', '!=', 'home');
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListPages::route('/'),
            'create' => Pages\CreatePage::route('/create'),
            'edit' => Pages\EditPage::route('/{record}/edit'),
        ];
    }
}

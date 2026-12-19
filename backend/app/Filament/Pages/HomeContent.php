<?php

namespace App\Filament\Pages;

use App\Models\Page as PageModel;
use App\Support\HomeContentRules;
use Filament\Actions\Action;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Tabs;
use Filament\Forms\Components\Tabs\Tab;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Concerns\InteractsWithForms;
use Filament\Forms\Contracts\HasForms;
use Filament\Forms\Form;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Illuminate\Support\Facades\Validator;

/**
 * Édition du contenu de la home (ligne pages.slug = home, colonne sections).
 * Structure fixe : un onglet par section, listes bornées, 3 étapes exactement.
 * Règles : HomeContentRules (miroir de shared/homeContent.ts).
 */
class HomeContent extends Page implements HasForms
{
    use InteractsWithForms;

    protected static ?string $navigationIcon = 'heroicon-o-home';

    protected static ?string $navigationLabel = 'Contenu de la home';

    protected static ?string $title = 'Contenu de la home';

    protected static string $view = 'filament.pages.home-content';

    public ?array $data = [];

    public function mount(): void
    {
        $this->form->fill(PageModel::where('slug', 'home')->first()?->sections ?? []);
    }

    public function form(Form $form): Form
    {
        $title = fn (string $name) => TextInput::make($name)->label('Titre')->required()->maxLength(120);
        $lead = fn (string $name) => Textarea::make($name)->label('Introduction')->required()->maxLength(400)->rows(3);
        $card = fn () => [
            TextInput::make('k')->label('Étiquette')->required()->maxLength(40),
            TextInput::make('h')->label('Titre')->required()->maxLength(80),
            Textarea::make('p')->label('Texte')->required()->maxLength(300)->rows(2),
            TagsInput::make('tags')->label('Mots-clés (4 max, 30 car.)')->rules(['array', 'max:4']),
        ];

        return $form->statePath('data')->schema([
            Tabs::make('Sections')->tabs([
                Tab::make('À propos')->schema([$title('about.title'), $lead('about.lead')]),
                Tab::make('Projets')->schema([
                    $title('projets.title'), $lead('projets.lead'),
                    Repeater::make('projets.items')->label('Projets')->minItems(1)->maxItems(6)->reorderable()
                        ->itemLabel(fn (array $state) => $state['h'] ?? null)
                        ->schema([
                            TextInput::make('k')->label('Étiquette')->required()->maxLength(40),
                            TextInput::make('h')->label('Titre')->required()->maxLength(80),
                            Textarea::make('p')->label('Texte')->required()->maxLength(300)->rows(2),
                            TextInput::make('href')->label('Lien (https://…, /chemin ou #ancre)')->required()->regex(HomeContentRules::LINK),
                            TextInput::make('img')->label('Image (/chemin local, optionnel)')->regex(HomeContentRules::PATH),
                        ]),
                ]),
                Tab::make('Méthode')->schema([
                    $title('methode.title'),
                    Repeater::make('methode.steps')->label('Étapes (3, numérotées dans le code)')
                        ->minItems(3)->maxItems(3)->addable(false)->deletable(false)->reorderable(false)
                        ->schema([
                            TextInput::make('b')->label('Nom')->required()->maxLength(40),
                            Textarea::make('p')->label('Texte')->required()->maxLength(300)->rows(2),
                        ]),
                ]),
                Tab::make('IA')->schema([
                    $title('ia.title'), $lead('ia.lead'),
                    Section::make('Orchestrateur (carte centrale)')->statePath('ia.hub')->schema($card()),
                    Repeater::make('ia.nodes')->label('Briques')->minItems(3)->maxItems(6)->reorderable()
                        ->itemLabel(fn (array $state) => $state['h'] ?? null)
                        ->schema($card()),
                ]),
                Tab::make('Stack')->schema([
                    $title('stack.title'),
                    Repeater::make('stack.items')->label('Technologies')->minItems(3)->maxItems(8)->reorderable()
                        ->itemLabel(fn (array $state) => $state['k'] ?? null)
                        ->schema([
                            TextInput::make('k')->label('Nom')->required()->maxLength(24),
                            TextInput::make('d')->label('Description (survol)')->required()->maxLength(160),
                        ]),
                ]),
                Tab::make('Colophon')->schema([
                    $title('colophon.title'),
                    Textarea::make('colophon.body')->label('Texte')->required()->maxLength(600)->rows(5),
                ]),
            ]),
        ]);
    }

    public function save(): void
    {
        $data = HomeContentRules::normalize($this->form->getState());

        // Autorité côté serveur : mêmes règles que la garde du front (distinct sur k, bornes, formats).
        Validator::make(['data' => $data], HomeContentRules::rules('data.'))->validate();

        PageModel::updateOrCreate(['slug' => 'home'], ['sections' => $data]);

        Notification::make()->success()->title('Contenu de la home enregistré')->send();
    }

    protected function getFormActions(): array
    {
        return [Action::make('save')->label('Enregistrer')->submit('save')];
    }
}

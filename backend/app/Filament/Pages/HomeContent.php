<?php

namespace App\Filament\Pages;

use App\Models\ContentRevision;
use App\Models\Page as PageModel;
use App\Support\HomeContentRules;
use Filament\Actions\Action;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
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
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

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
        $this->fillForm(PageModel::where('slug', 'home')->first()?->sections ?: []);
    }

    /**
     * Sans contenu en base (pas de seed), partir de la fixture : les 3 étapes ne sont pas ajoutables.
     * Bloc absent : montrer le texte que le site affiche, sinon ajouter une expérience effacerait les autres.
     */
    private function fillForm(array $sections): void
    {
        $default = json_decode(file_get_contents(database_path('data/home-content.json')), true, flags: JSON_THROW_ON_ERROR);
        $this->form->fill($sections ? $sections + Arr::only($default, ['hero', 'footer', 'parcours', 'iaPage']) : $default);
    }

    public function form(Form $form): Form
    {
        $title = fn (string $name) => TextInput::make($name)->label('Titre')->required()->maxLength(120);
        $lead = fn (string $name) => Textarea::make($name)->label('Introduction')->required()->maxLength(400)->rows(3);
        $embedded = 'Tout vider rétablit le texte par défaut du site.';
        $card = fn () => [
            TextInput::make('k')->label('Étiquette')->required()->maxLength(40),
            TextInput::make('h')->label('Titre')->required()->maxLength(80),
            Textarea::make('p')->label('Texte')->required()->maxLength(300)->rows(2),
            TagsInput::make('tags')->label('Mots-clés (4 max, 30 car.)')->rules(['array', 'max:4']),
        ];

        $notes = fn (string $name, string $label, int $max) => Repeater::make($name)->label("$label ($max max)")->maxItems($max)->reorderable()->defaultItems(0)
            ->itemLabel(fn (array $state) => $state['k'] ?? null)
            ->schema([
                TextInput::make('k')->label('Titre')->required()->maxLength(40),
                Textarea::make('d')->label('Texte')->required()->maxLength(300)->rows(2),
            ]);

        return $form->statePath('data')->schema([
            Tabs::make('Sections')->tabs([
                Tab::make('Accueil')->schema([
                    TextInput::make('hero.tagline')->label('Accroche')->helperText($embedded)->maxLength(120),
                    Textarea::make('hero.lead')->label('Phrase')->maxLength(400)->rows(3),
                    TextInput::make('hero.mark')->label('Repère')->maxLength(120),
                ]),
                Tab::make('À propos')->schema([
                    $title('about.title'), $lead('about.lead'),
                    Repeater::make('about.skills')->label('Domaines de compétences (aucun, ou 2 à 6)')->maxItems(6)->reorderable()->defaultItems(0)
                        ->itemLabel(fn (array $state) => $state['k'] ?? null)
                        ->schema([
                            TextInput::make('k')->label('Domaine')->required()->maxLength(40),
                            Textarea::make('d')->label('Description')->required()->maxLength(200)->rows(2),
                            TagsInput::make('tags')->label('Outils (6 max, 30 car.)')->rules(['array', 'max:6']),
                        ]),
                ]),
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
                            Section::make('Fiche détaillée (optionnelle : tout remplir ou tout laisser vide)')->statePath('detail')->collapsed()->schema([
                                Textarea::make('problem')->label('Problème')->maxLength(400)->rows(3),
                                Textarea::make('decision')->label('Décision')->maxLength(600)->rows(3),
                                Textarea::make('result')->label('Résultat')->maxLength(400)->rows(2),
                                TagsInput::make('tools')->label('Outils (1 à 8, 30 car.)')->rules(['array', 'max:8']),
                                Select::make('schema')->label('Schéma animé')->options([
                                    'sso' => 'Connexion unique', 'cicd' => 'Livraison', 'rag' => 'Recherche documentaire',
                                ]),
                            ]),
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
                    Section::make('Présentation de l’exemple sourcé (page IA)')
                        ->description('Seuls le titre et le texte s’affichent.')->statePath('ia.hub')->schema($card()),
                    Repeater::make('ia.nodes')->label('Univers (accueil et page IA)')->minItems(3)->maxItems(6)->reorderable()
                        ->itemLabel(fn (array $state) => $state['h'] ?? null)
                        ->schema([
                            ...$card(),
                            Textarea::make('example')->label('Exemple')->maxLength(200)->rows(2),
                            Textarea::make('benefit')->label('Intérêt')->maxLength(200)->rows(2),
                        ]),
                ]),
                Tab::make('Page IA')->schema([
                    TextInput::make('iaPage.title')->label('Titre')->helperText($embedded)->maxLength(120),
                    Textarea::make('iaPage.lead')->label('Introduction')->maxLength(400)->rows(3),
                    $notes('iaPage.notions', 'Mots techniques', 10),
                    $notes('iaPage.rules', 'Précautions', 8),
                ]),
                Tab::make('Stack')->schema([
                    $title('stack.title'),
                    Repeater::make('stack.items')->label('Technologies')->minItems(3)->maxItems(8)->reorderable()
                        ->itemLabel(fn (array $state) => $state['k'] ?? null)
                        ->schema([
                            TextInput::make('k')->label('Nom')->required()->maxLength(24),
                            TextInput::make('d')->label('Description')->required()->maxLength(160),
                            TextInput::make('plain')->label('En clair (facultatif)')->maxLength(160),
                        ]),
                ]),
                Tab::make('Questions fréquentes')->schema([
                    TextInput::make('faq.title')->label('Titre')->maxLength(120),
                    Repeater::make('faq.items')->label('Questions (8 max)')->maxItems(8)->reorderable()->defaultItems(0)
                        ->itemLabel(fn (array $state) => $state['q'] ?? null)
                        ->schema([
                            TextInput::make('q')->label('Question')->required()->maxLength(160),
                            Textarea::make('a')->label('Réponse')->required()->maxLength(600)->rows(3),
                        ]),
                ]),
                Tab::make('Parcours')->schema([
                    Repeater::make('parcours.items')->label('Expériences (12 max)')->helperText($embedded)->maxItems(12)->reorderable()->defaultItems(0)
                        ->itemLabel(fn (array $state) => $state['company'] ?? null)
                        ->schema([
                            TextInput::make('period')->label('Période')->required()->maxLength(60),
                            TextInput::make('company')->label('Entreprise')->required()->maxLength(60),
                            TextInput::make('role')->label('Rôle')->required()->maxLength(80),
                            Textarea::make('text')->label('Texte')->required()->maxLength(400)->rows(3),
                        ]),
                ]),
                Tab::make('Pied de page')->schema([
                    TextInput::make('footer.title')->label('Titre')->helperText($embedded)->maxLength(120),
                    Textarea::make('footer.body')->label('Texte')->maxLength(400)->rows(3),
                ]),
                Tab::make('Référencement')->schema([
                    TextInput::make('site.url')->label('Adresse publique du site')->placeholder('https://exemple.fr')
                        ->helperText('En https, sans chemin. Vide : l’adresse de la requête est utilisée.')->maxLength(200),
                    TextInput::make('site.googleVerification')->label('Code de vérification Search Console')
                        ->helperText('La seule valeur « content » de la balise fournie par Google.')->maxLength(100),
                ]),
                Tab::make('Coulisses')->schema([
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
        try {
            Validator::make(['data' => $data], HomeContentRules::rules('data.'))->validate();
        } catch (ValidationException $e) {
            // Validator::make contourne InteractsWithForms::validate : sans ceci, l'onglet fautif ne s'ouvre pas.
            $this->dispatch('form-validation-error', livewireId: $this->getId());

            throw ValidationException::withMessages(collect($e->errors())
                ->mapWithKeys(fn (array $messages, string $key) => [$this->formKey($key) => $messages])
                ->all());
        }

        PageModel::firstOrCreate(['slug' => 'home'], ['title' => 'Home'])->writeSections($data, 'save', auth()->id());

        Notification::make()->success()->title('Contenu de la home enregistré')->send();
    }

    /**
     * Clé du validateur (listes réindexées) vers clé du champ (UUID des Repeater),
     * sinon le message ne s'affiche nulle part. Un mot-clé renvoie au champ « tags ».
     */
    private function formKey(string $key): string
    {
        $node = $this->data;
        $path = [];

        foreach (explode('.', preg_replace('/(\.(?:tags|tools))\.\d+$/', '$1', Str::after($key, 'data.'))) as $segment) {
            if (is_numeric($segment)) {
                $segment = array_keys($node)[$segment];
            }

            $path[] = $segment;
            $node = $node[$segment] ?? null;
        }

        return 'data.'.implode('.', $path);
    }

    protected function getHeaderActions(): array
    {
        $reasons = ['save' => 'enregistrement', 'import' => 'import', 'restore' => 'restauration'];

        return [
            Action::make('restore')->label('Restaurer une version')->color('gray')
                ->modalDescription('Le contenu actuel est conservé comme nouvelle version.')
                ->modalSubmitActionLabel('Restaurer')->modalCancelActionLabel('Annuler')
                ->form([
                    Select::make('revision')->label('Version')->required()->options(fn () => PageModel::where('slug', 'home')->first()
                        ?->revisions()->latest('id')->limit(50)->get()
                        ->mapWithKeys(fn (ContentRevision $r) => [
                            $r->id => "Version {$r->version}, remplacée le {$r->created_at->format('d/m/Y H:i')} ({$reasons[$r->reason]})",
                        ])->all() ?? []),
                ])
                ->action(fn (array $data) => $this->restore((int) $data['revision'])),
        ];
    }

    private function restore(int $id): void
    {
        $page = PageModel::where('slug', 'home')->firstOrFail();
        $sections = $page->revisions()->findOrFail($id)->sections;

        if (Validator::make($sections, HomeContentRules::rules())->fails()) {
            Notification::make()->danger()->title('Version invalide, rien n’est restauré')->send();

            return;
        }

        $page->writeSections($sections, 'restore', auth()->id());
        $this->fillForm($sections);

        Notification::make()->success()->title('Version restaurée')->send();
    }

    protected function getFormActions(): array
    {
        return [Action::make('save')->label('Enregistrer')->submit('save')];
    }
}

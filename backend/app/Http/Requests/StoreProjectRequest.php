<?php

namespace App\Http\Requests;

use App\Models\ProjectRequest;
use App\Models\ProjectRequestOption;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProjectRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        // Un formulaire HTML d'un autre site ne peut pas envoyer de JSON sans l'accord de CORS.
        // Type exact : isJson() accepterait « text/plain; a=/json », que CORS laisse passer.
        abort_unless(preg_match('#^application/json\s*(;|$)#i', (string) $this->header('Content-Type')), 415);

        // `max:20` n'arrête pas les règles par élément (une requête SQL chacune) : on borne avant.
        if (is_array($types = $this->input('project_types'))) {
            $this->merge(['project_types' => array_slice($types, 0, 21)]);
        }
    }

    public function rules(): array
    {
        $option = fn (string $kind) => Rule::exists(ProjectRequestOption::class, 'slug')->where('kind', $kind)->where('is_active', true);

        $rules = [
            'submission_id' => ['required', 'uuid'],
            'verification' => ['nullable', 'string', 'max:2048'],
            'privacy_notice_version' => ['required', 'date_format:Y-m-d'],
            'project_types' => ['required', 'array', 'max:20'],
            'project_types.*' => ['string', 'distinct', $option('type')],
            'project_stage' => ['required', 'string', $option('stage')],
            'budget_range' => ['nullable', 'string', $option('budget')],
            'description' => ['required', 'string', 'min:10'],
            'objectives' => ['nullable', 'string'],
            'desired_features' => ['nullable', 'string'],
            'existing_url' => ['nullable', 'string', 'url:http,https'],
            'desired_deadline' => ['nullable', 'string'],
            'hosting_required' => ['nullable', Rule::in(array_keys(ProjectRequest::NEEDS))],
            'maintenance_required' => ['nullable', Rule::in(array_keys(ProjectRequest::NEEDS))],
            'customer_type' => ['required', Rule::in(array_keys(ProjectRequest::CUSTOMER_TYPES))],
            'company' => ['nullable', 'string'],
            'name' => ['required', 'string'],
            'email' => ['required', 'string', 'email:strict'],
            'phone' => ['nullable', 'required_if:preferred_contact,phone', 'string', 'regex:/^[0-9+().\s\p{Z}-]{6,}$/u'],
            'preferred_contact' => ['required', Rule::in(array_keys(ProjectRequest::CONTACTS))],
            'availability' => ['nullable', 'string'],
        ];
        foreach (ProjectRequest::LIMITS as $field => $max) {
            $rules[$field][] = "max:$max";
        }

        return $rules;
    }

    /** L'application n'a pas de traduction française des règles : une phrase par champ suffit. */
    public function messages(): array
    {
        return [
            '*.max' => 'Ce texte est trop long.',
            'project_types.*' => 'Choisissez au moins une prestation dans la liste.',
            'project_types.*.*' => 'Choisissez au moins une prestation dans la liste.',
            'project_stage.*' => 'Indiquez où en est votre projet.',
            'budget_range.*' => 'Choisissez une tranche dans la liste.',
            'description.*' => 'Décrivez votre projet en une phrase ou plus.',
            'existing_url.*' => 'Indiquez une adresse complète, par exemple https://exemple.fr.',
            'customer_type.*' => 'Indiquez si vous êtes un particulier ou un professionnel.',
            'name.*' => 'Indiquez votre nom.',
            'email.*' => 'Indiquez une adresse e-mail valide.',
            'phone.required_if' => 'Indiquez un numéro pour être rappelé.',
            'phone.*' => 'Indiquez un numéro de téléphone valide.',
            'preferred_contact.*' => 'Choisissez un moyen de contact.',
            '*' => 'Cette réponse n’est pas valide.',
        ];
    }

    /** Champs enregistrés, slugs remplacés par leurs libellés. */
    public function attributesToStore(): array
    {
        $data = $this->safe()->except(['submission_id', 'verification']);
        $labels = ProjectRequestOption::active()->get()->groupBy('kind')->map->pluck('label', 'slug');

        $data['project_types'] = array_map(fn ($slug) => $labels['type'][$slug], array_values($data['project_types']));
        $data['project_stage'] = $labels['stage'][$data['project_stage']];
        $data['budget_range'] = isset($data['budget_range']) ? $labels['budget'][$data['budget_range']] : null;

        return $data;
    }
}

<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Models\Template;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTemplateRequest extends FormRequest
{
    public function authorize(): bool { return $this->user()?->isAdmin() ?? false; }

    public function rules(): array
    {
        /** @var Template $template */
        $template = $this->route('template');

        return [
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['required', 'string', 'max:120', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('templates', 'slug')->ignore($template->id)],
            'component_key' => ['required', 'string', Rule::in(array_keys(config('laraskata.template_components')))],
            'category' => ['required', 'string', 'max:80'],
            'description' => ['nullable', 'string', 'max:500'],
            'tier' => ['required', Rule::in(['free', 'pro'])],
            'badge_label' => ['nullable', 'string', 'max:40'],
            'default_palette' => ['required', 'string', 'max:40'],
            'default_font' => ['required', 'string', 'max:40'],
            'sort_order' => ['integer', 'min:0'],
            'is_active' => ['boolean'],
            'thumbnail' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ];
    }
}

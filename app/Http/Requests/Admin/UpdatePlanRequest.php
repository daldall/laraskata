<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Models\Plan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePlanRequest extends FormRequest
{
    public function authorize(): bool { return $this->user()?->isAdmin() ?? false; }

    public function rules(): array
    {
        /** @var Plan $plan */
        $plan = $this->route('plan');

        return [
            'name' => ['required', 'string', 'max:80'],
            'slug' => ['required', 'string', 'max:80', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('plans', 'slug')->ignore($plan->id)],
            'tagline' => ['nullable', 'string', 'max:160'],
            'price' => ['required', 'integer', 'min:0'],
            'duration_days' => ['nullable', 'integer', 'min:1'],
            'is_featured' => ['boolean'],
            'is_active' => ['boolean'],
            'sort_order' => ['integer', 'min:0'],
            'limits' => ['required', 'array'],
            'limits.max_invitations' => ['required', 'integer', 'min:1'],
            'limits.max_gallery_photos' => ['required', 'integer', 'min:0'],
            'limits.max_events' => ['required', 'integer', 'min:1', 'max:3'],
            'limits.allow_music' => ['boolean'],
            'limits.allow_pdf_export' => ['boolean'],
            'limits.allow_custom_color' => ['boolean'],
            'limits.allow_qris_gift' => ['boolean'],
            'limits.allow_pro_templates' => ['boolean'],
            'limits.show_watermark' => ['boolean'],
        ];
    }
}

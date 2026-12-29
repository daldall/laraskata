<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Models\Invitation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class UpdateInvitationRequest extends FormRequest
{
    public function authorize(): bool
    {
        $invitation = $this->route('invitation');

        return $invitation instanceof Invitation
            && $this->user()?->can('update', $invitation);
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('slug') && is_string($this->input('slug'))) {
            $this->merge([
                'slug' => Str::slug($this->input('slug')),
            ]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var Invitation $invitation */
        $invitation = $this->route('invitation');

        return [
            'template_id' => ['sometimes', 'required', 'integer', Rule::exists('templates', 'id')->where('is_active', true)],
            'event_type' => ['sometimes', 'required', Rule::in(array_keys(Invitation::EVENT_TYPES))],
            'slug' => [
                'sometimes',
                'required',
                'string',
                'min:3',
                'max:80',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('invitations', 'slug')->ignore($invitation->id),
                Rule::unique('slug_redirects', 'old_slug')->where(fn ($q) => $q->where('invitation_id', '!=', $invitation->id)),
            ],
            'status' => ['sometimes', 'required', Rule::in([Invitation::STATUS_DRAFT, Invitation::STATUS_PUBLISHED])],

            'theme_palette' => [
                'sometimes',
                'required',
                Rule::in([
                    'template_default',
                    'ivory-classic',
                    'sage-garden',
                    'dusty-mauve',
                    'midnight-navy',
                    'warm-terracotta',
                    'custom',
                ]),
            ],
            'custom_accent_color' => ['sometimes', 'nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'custom_background_color' => ['sometimes', 'nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'theme_font' => [
                'sometimes',
                'required',
                Rule::in([
                    'template_default',
                    'editorial-serif',
                    'modern-clean',
                    'romantic-script',
                    'classic-heritage',
                ]),
            ],

            'sections_visibility' => ['sometimes', 'required', 'array'],
            'sections_visibility.couple_photos' => ['sometimes', 'boolean'],
            'sections_visibility.quote' => ['sometimes', 'boolean'],
            'sections_visibility.countdown' => ['sometimes', 'boolean'],
            'sections_visibility.gallery' => ['sometimes', 'boolean'],
            'sections_visibility.gift' => ['sometimes', 'boolean'],
            'sections_visibility.rsvp' => ['sometimes', 'boolean'],

            'groom_name' => ['sometimes', 'required', 'string', 'max:120'],
            'groom_nickname' => ['sometimes', 'required', 'string', 'max:60'],
            'groom_parents' => ['sometimes', 'nullable', 'string', 'max:255'],
            'bride_name' => ['sometimes', 'required', 'string', 'max:120'],
            'bride_nickname' => ['sometimes', 'required', 'string', 'max:60'],
            'bride_parents' => ['sometimes', 'nullable', 'string', 'max:255'],
            'opening_greeting' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'quote' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'closing_text' => ['sometimes', 'nullable', 'string', 'max:1500'],

            'events' => ['sometimes', 'required', 'array', 'min:1', 'max:3'],
            'events.*.id' => ['required_with:events', 'string', 'max:60'],
            'events.*.title' => ['required_with:events', 'string', 'max:80'],
            'events.*.date' => ['required_with:events', 'date_format:Y-m-d'],
            'events.*.start_time' => ['required_with:events', 'regex:/^\d{2}:\d{2}$/'],
            'events.*.end_time' => ['required_with:events', 'regex:/^\d{2}:\d{2}$/'],
            'events.*.timezone' => ['required_with:events', Rule::in(['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'])],
            'events.*.venue_name' => ['required_with:events', 'string', 'max:150'],
            'events.*.address' => ['required_with:events', 'string', 'max:350'],
            'events.*.maps_url' => ['nullable', 'string', 'max:500', 'starts_with:https://'],

            'music_enabled' => ['sometimes', 'boolean'],
            'music_title' => ['sometimes', 'nullable', 'string', 'max:120'],

            'gift_accounts' => ['sometimes', 'nullable', 'array', 'max:5'],
            'gift_accounts.*.bank' => ['nullable', 'string', 'max:60'],
            'gift_accounts.*.account_number' => ['nullable', 'string', 'max:60'],
            'gift_accounts.*.account_name' => ['nullable', 'string', 'max:120'],
            'gift_address' => ['sometimes', 'nullable', 'string', 'max:500'],
            'hide_watermark' => ['sometimes', 'boolean'],
            'client_name' => ['sometimes', 'nullable', 'string', 'max:120'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'slug.unique' => 'Alamat link ini sudah dipakai. Silakan pilih alamat lain.',
            'slug.regex' => 'Alamat link hanya boleh berisi huruf kecil, angka, dan tanda hubung (-).',
            'custom_accent_color.regex' => 'Warna aksen harus berformat hex, contoh: #7F2B2B.',
            'events.min' => 'Minimal harus ada 1 acara.',
            'events.max' => 'Maksimal hanya boleh 3 acara.',
            'events.*.maps_url.starts_with' => 'Tautan Google Maps harus diawali https://.',
        ];
    }
}

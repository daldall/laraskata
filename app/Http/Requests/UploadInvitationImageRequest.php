<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Models\Invitation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UploadInvitationImageRequest extends FormRequest
{
    public function authorize(): bool
    {
        $invitation = $this->route('invitation');

        return $invitation instanceof Invitation
            && $this->user()?->can('uploadMedia', $invitation);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'type' => ['required', Rule::in(['groom_photo', 'bride_photo', 'cover_photo', 'gallery', 'qris_path'])],
            'file' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'file.image' => 'Berkas yang diunggah harus berupa gambar (JPG, PNG, atau WebP).',
            'file.mimes' => 'Format foto yang didukung: JPG, JPEG, PNG, atau WebP.',
            'file.max' => 'Ukuran foto maksimal 10 MB.',
        ];
    }
}

<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Models\Invitation;
use Illuminate\Foundation\Http\FormRequest;

class UploadInvitationAudioRequest extends FormRequest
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
            'file' => ['required', 'file', 'mimes:mp3', 'mimetypes:audio/mpeg', 'max:5120'],
            'music_title' => ['nullable', 'string', 'max:120'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'file.mimes' => 'Berkas musik harus berformat .mp3.',
            'file.mimetypes' => 'Berkas musik harus berupa MP3 yang valid (audio/mpeg).',
            'file.max' => 'Ukuran berkas musik maksimal 5 MB.',
        ];
    }
}

<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreTemplateRequest;
use App\Http\Requests\Admin\UpdateTemplateRequest;
use App\Models\Template;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Intervention\Image\Format;
use Intervention\Image\Laravel\Facades\Image;

class TemplateController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Template::query()->withCount('invitations');

        if ($request->filled('search')) {
            $search = trim((string) $request->string('search'));
            $query->where(fn ($q) => $q->where('name', 'like', "%{$search}%")
                ->orWhere('slug', 'like', "%{$search}%"));
        }

        if ($request->filled('tier') && in_array($request->string('tier')->toString(), ['free', 'pro'], true)) {
            $query->where('tier', $request->string('tier')->toString());
        }

        if ($request->filled('category')) {
            $query->where('category', $request->string('category')->toString());
        }

        $templates = $query->orderBy('sort_order')->orderBy('name')->get();

        return Inertia::render('admin/templates', [
            'templates' => $templates,
            'categories' => Template::query()->distinct()->whereNotNull('category')->orderBy('category')->pluck('category')->values(),
            'filters' => $request->only(['search', 'tier', 'category']),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/template-form', [
            'template' => null,
            'isEdit' => false,
            'components' => config('laraskata.template_components'),
            'categories' => Template::query()->distinct()->whereNotNull('category')->orderBy('category')->pluck('category')->values(),
        ]);
    }

    public function store(StoreTemplateRequest $request): RedirectResponse
    {
        $data = $request->validated();
        unset($data['thumbnail']);
        $data['thumbnail_url'] = $request->hasFile('thumbnail') ? $this->storeThumbnail($request->file('thumbnail')) : null;

        Template::create($data);

        return redirect()->route('admin.templates.index')->with('success', 'Templat baru berhasil ditambahkan.');
    }

    public function edit(Template $template): Response
    {
        return Inertia::render('admin/template-form', [
            'template' => $template,
            'isEdit' => true,
            'components' => config('laraskata.template_components'),
            'categories' => Template::query()->distinct()->whereNotNull('category')->orderBy('category')->pluck('category')->values(),
        ]);
    }

    public function update(UpdateTemplateRequest $request, Template $template): RedirectResponse
    {
        $data = $request->validated();
        unset($data['thumbnail']);

        if ($request->hasFile('thumbnail')) {
            $this->deleteThumbnail($template->thumbnail_url);
            $data['thumbnail_url'] = $this->storeThumbnail($request->file('thumbnail'));
        }

        $template->update($data);

        return redirect()->route('admin.templates.index')->with('success', 'Templat berhasil diperbarui.');
    }

    public function toggle(Template $template): RedirectResponse
    {
        $template->update(['is_active' => ! $template->is_active]);

        return back()->with('success', $template->is_active ? 'Templat berhasil diaktifkan.' : 'Templat berhasil dinonaktifkan.');
    }

    public function destroy(Template $template): RedirectResponse
    {
        $count = $template->invitations()->count();
        if ($count > 0) {
            return back()->withErrors(['template' => "Templat sedang dipakai {$count} undangan. Nonaktifkan saja agar undangan lama tetap tampil."]);
        }

        $this->deleteThumbnail($template->thumbnail_url);
        $template->delete();

        return back()->with('success', 'Templat berhasil dihapus.');
    }

    private function storeThumbnail($file): string
    {
        $image = Image::decodePath($file->getRealPath())
            ->orient()
            ->scaleDown(width: 600, height: 800);

        $relativePath = 'templates/'.Str::uuid()->toString().'.webp';
        Storage::disk('public')->put($relativePath, $image->encodeUsingFormat(Format::WEBP, quality: 85)->toString());

        return Storage::disk('public')->url($relativePath);
    }

    private function deleteThumbnail(?string $url): void
    {
        if (! $url) return;

        $path = parse_url($url, PHP_URL_PATH);
        if (! is_string($path)) return;

        $relative = ltrim(str_replace('/storage/', '', $path), '/');
        if (str_starts_with($relative, 'templates/')) {
            Storage::disk('public')->delete($relative);
        }
    }
}

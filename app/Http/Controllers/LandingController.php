<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Template;
use Inertia\Inertia;
use Inertia\Response;

class LandingController extends Controller
{
    public function index(): Response
    {
        $templates = Template::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->get();

        return Inertia::render('welcome', [
            'templates' => $templates,
        ]);
    }
}

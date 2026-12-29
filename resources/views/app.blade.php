<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        @if (!empty($robotsMeta))
            <meta name="robots" content="{{ $robotsMeta }}">
        @endif

        @if (!empty($ogMeta))
            <meta property="og:type" content="website">
            <meta property="og:title" content="{{ $ogMeta['title'] }}">
            <meta property="og:description" content="{{ $ogMeta['description'] }}">
            <meta property="og:url" content="{{ $ogMeta['url'] }}">
            @if (!empty($ogMeta['image']))
                <meta property="og:image" content="{{ $ogMeta['image'] }}">
            @endif
            <meta name="twitter:card" content="summary_large_image">
            <meta name="twitter:title" content="{{ $ogMeta['title'] }}">
            <meta name="twitter:description" content="{{ $ogMeta['description'] }}">
            @if (!empty($ogMeta['image']))
                <meta name="twitter:image" content="{{ $ogMeta['image'] }}">
            @endif
        @endif

        <title inertia>{{ config('app.name', 'LarasKata') }}</title>

        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link
            href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=DM+Sans:wght@400;500;600&family=Great+Vibes&family=JetBrains+Mono:wght@400;500&family=Lora:ital,wght@0,400;0,500;0,600;1,400&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
            rel="stylesheet"
        />

        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class="bg-[#FAF8F5] text-[#1C1917] font-sans antialiased selection:bg-[#7F2B2B]/15 selection:text-[#1C1917]">
        @inertia
    </body>
</html>

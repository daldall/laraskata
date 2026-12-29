<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>403 — Akses Ditolak | LarasKata</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
        body {
            margin: 0;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #FAF8F5;
            color: #1C1917;
            font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
            padding: 24px;
            box-sizing: border-box;
        }
        .card {
            width: 100%;
            max-width: 480px;
            background: #FFFFFF;
            border: 1px solid #E5DFD5;
            padding: 40px 36px;
            text-align: center;
        }
        .code {
            font-family: 'JetBrains Mono', monospace;
            font-size: 11px;
            letter-spacing: 0.16em;
            text-transform: uppercase;
            color: #7F2B2B;
            margin: 0;
        }
        h1 {
            font-family: 'Cormorant Garamond', Georgia, serif;
            font-size: 40px;
            font-weight: 600;
            margin: 12px 0 0;
            line-height: 1.08;
            letter-spacing: -0.02em;
        }
        p.desc {
            font-size: 14px;
            line-height: 1.65;
            color: #57534E;
            margin: 14px 0 28px;
        }
        .btn {
            display: inline-block;
            background: #1C1917;
            color: #FAF8F5;
            text-decoration: none;
            font-size: 12px;
            font-weight: 500;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            padding: 11px 22px;
            border-radius: 2px;
            font-family: 'JetBrains Mono', monospace;
        }
        .btn:hover {
            background: #332E2A;
        }
    </style>
</head>
<body>
    <main class="card">
        <p class="code">Error 403 / Akses Terbatas</p>
        <h1>Halaman ini khusus <span style="font-style: italic; font-weight: 500; color: #7F2B2B;">administrator</span></h1>
        <p class="desc">{{ $exception->getMessage() ?: 'Akun Anda tidak memiliki izin untuk membuka halaman ini. Silakan kembali ke dashboard utama untuk mengelola undangan Anda.' }}</p>
        <a href="{{ url('/dashboard') }}" class="btn">Kembali ke Dashboard</a>
    </main>
</body>
</html>

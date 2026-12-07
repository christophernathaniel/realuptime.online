<!DOCTYPE html>
<html data-appearance="{{ $appearance ?? 'system' }}" lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        {{-- Fetch the font declarations without delaying the first paint. --}}
        <link rel="stylesheet" media="print" onload="this.media='all'"
              href="https://fonts.googleapis.com/css2?family=Antonio:wght@300..700&amp;family=Dosis:wght@600&amp;family=Fustat:wght@400..800&amp;family=Plus+Jakarta+Sans:wght@400..800&amp;display=swap">

        <script>
            (function() {
                const appearance = document.documentElement.dataset.appearance;

                if (appearance === 'system') {
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                    if (prefersDark) {
                        document.documentElement.classList.add('dark');
                    }
                }
            })();
        </script>

        <style>
            html {
                background-color: #f4f5f7;
            }

            html.dark {
                background-color: #101518;
            }
        </style>

        <title inertia>{{ config('app.name', 'RealUptime') }}</title>

        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <meta name="theme-color" content="#101518" media="(prefers-color-scheme: dark)">
        <meta name="theme-color" content="#f4f5f7" media="(prefers-color-scheme: light)">

        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>

<?php

namespace App\Http\Controllers;

use App\Enums\MembershipPlan;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Fortify\Features;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class MarketingPageController extends Controller
{
    /**
     * @var array<int, string>
     */
    private const FEATURE_SLUGS = [
        'website-monitoring',
        'port-monitoring',
        'ping-monitoring',
        'incidents-management',
        'public-status-pages',
        'it-alerting-software',
    ];

    public function home(): Response
    {
        return Inertia::render('marketing/home', [
            ...$this->sharedProps(),
            'plans' => $this->plansForComparison(),
        ]);
    }

    public function features(): Response
    {
        return Inertia::render('marketing/features', $this->sharedProps());
    }

    public function feature(string $slug): Response
    {
        abort_unless(in_array($slug, self::FEATURE_SLUGS, true), 404);

        return Inertia::render('marketing/feature-show', [
            ...$this->sharedProps(),
            'slug' => $slug,
        ]);
    }

    public function pricing(): Response
    {
        return Inertia::render('marketing/pricing', [
            ...$this->sharedProps(),
            'plans' => $this->plansForComparison(),
        ]);
    }

    public function plans(): RedirectResponse
    {
        return redirect()->route('pricing');
    }

    public function about(): Response
    {
        return Inertia::render('marketing/about', $this->sharedProps());
    }

    public function careers(): Response
    {
        return Inertia::render('marketing/careers', $this->sharedProps());
    }

    public function privacy(): Response
    {
        return Inertia::render('marketing/privacy', $this->sharedProps());
    }

    public function terms(): Response
    {
        return Inertia::render('marketing/terms', $this->sharedProps());
    }

    public function sitemap(): HttpResponse
    {
        $timestamp = CarbonImmutable::now()->toAtomString();
        $urls = collect([
            route('home'),
            route('features.index'),
            route('pricing'),
            route('about'),
            route('careers'),
            route('privacy-policy'),
            route('terms-and-conditions'),
            ...collect(self::FEATURE_SLUGS)->map(fn (string $slug) => route('features.show', ['slug' => $slug]))->all(),
        ])->map(fn (string $url) => [
            'loc' => $url,
            'lastmod' => $timestamp,
        ])->all();

        return response()
            ->view('sitemap', ['urls' => $urls])
            ->header('Content-Type', 'application/xml');
    }

    private function plansForComparison(): array
    {
        return array_map(fn (MembershipPlan $plan) => [
            'key' => $plan->value,
            'label' => $plan->label(),
            'monthlyPricePence' => $plan->monthlyPricePence(),
            'monitorLimit' => $plan->monitorLimit(),
            'intervalSeconds' => $plan->minimumIntervalSeconds(),
            'advancedFeatures' => $plan->allowsAdvancedWorkspaceFeatures(),
            'downtimeWebhooks' => $plan->supportsDowntimeWebhooks(),
        ], MembershipPlan::cases());
    }

    /**
     * @return array<string, bool>
     */
    private function sharedProps(): array
    {
        return [
            'canRegister' => Features::enabled(Features::registration()),
        ];
    }
}

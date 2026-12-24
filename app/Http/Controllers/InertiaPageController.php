<?php

namespace App\Http\Controllers;

use App\Models\Accommodation;
use App\Models\Album;
use App\Models\Conclave;
use App\Models\EventSession;
use App\Models\Faq;
use App\Models\GalleryItem;
use App\Models\Page;
use App\Models\Setting;
use App\Models\Speaker;
use App\Models\Sponsor;
use App\Models\TeamMember;
use App\Models\TeamSection;
use App\Models\TicketTier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

class InertiaPageController extends Controller
{
    /**
     * Homepage with dynamic sections
     */
    public function home(): Response
    {
        $conclaves = Conclave::where('is_published', true)
            ->orderBy('sort_order')
            ->get();

        $guestsOfHonour = Speaker::where('is_published', true)
            ->where('category', 'Guest of Honour')
            ->orderBy('sort_order')
            ->get();

        $speakers = Speaker::where('is_published', true)
            ->where('category', '!=', 'Guest of Honour')
            ->orderBy('sort_order')
            ->get();

        $tiers = TicketTier::where('is_active', true)
            ->where('price', '>', 0)
            ->orderBy('sort_order')
            ->get();

        $sponsors = Sponsor::where('is_published', true)
            ->orderBy('sort_order')
            ->get()
            ->groupBy('partner_category');

        $sessions = EventSession::with(['speakers', 'conclave'])
            ->where('is_published', true)
            ->orderBy('day_number')
            ->orderBy('start_time')
            ->take(6)
            ->get();

        $faqs = Faq::where('is_published', true)
            ->orderBy('sort_order')
            ->take(6)
            ->get();

        $galleryItems = GalleryItem::with('album')
            ->where('is_published', true)
            ->orderBy('sort_order')
            ->take(6)
            ->get();

        return Inertia::render('Home', [
            'conclaves' => $conclaves,
            'guestsOfHonour' => $guestsOfHonour,
            'speakers' => $speakers,
            'tiers' => $tiers,
            'sponsors' => $sponsors,
            'sessions' => $sessions,
            'faqs' => $faqs,
            'galleryItems' => $galleryItems,
        ]);
    }

    /**
     * About page
     */
    public function about(): Response
    {
        $team = TeamMember::where('is_published', true)
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('About', [
            'team' => $team,
        ]);
    }

    /**
     * Our Team page (Dynamically configured sections & members)
     */
    public function ourTeam(): Response
    {
        if (!Schema::hasTable('team_sections')) {
            return Inertia::render('OurTeam', [
                'sections' => [],
            ]);
        }

        $sections = TeamSection::with(['members' => function ($query) {
            $query->where('is_published', true)->orderBy('sort_order');
        }])
        ->where('is_active', true)
        ->orderBy('sort_order')
        ->get();

        return Inertia::render('OurTeam', [
            'sections' => $sections,
        ]);
    }

    /**
     * AyurPravah Core Concept & Convergence
     */
    public function ayurpravah(): Response
    {
        return Inertia::render('AyurPravah');
    }

    /**
     * 13 Conclaves Directory
     */
    public function conclaves(): Response
    {
        $conclaves = Conclave::withCount('sessions')
            ->where('is_published', true)
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Conclaves', [
            'conclaves' => $conclaves,
        ]);
    }

    /**
     * Single Conclave Deep Dive
     */
    public function conclaveDetail(string $slug): Response
    {
        $conclave = Conclave::with(['sessions.speakers'])
            ->where('slug', $slug)
            ->where('is_published', true)
            ->firstOrFail();

        $otherConclaves = Conclave::where('id', '!=', $conclave->id)
            ->where('is_published', true)
            ->orderBy('sort_order')
            ->take(4)
            ->get();

        return Inertia::render('ConclaveDetail', [
            'conclave' => $conclave,
            'otherConclaves' => $otherConclaves,
        ]);
    }

    /**
     * Speakers Directory
     */
    public function speakers(Request $request): Response
    {
        $speakers = Speaker::where('is_published', true)
            ->where(function ($query) {
                $query->whereNull('category')
                    ->orWhere('category', '!=', 'Guest of Honour');
            })
            ->orderBy('sort_order')
            ->get();

        $preferredOrder = [
            'Evidence-Based Ayurveda Track',
            'Decoding Samhita',
            'Beyond BAMS',
            'Jyotish & Ayurveda',
            'Ayurvedic Rheumatology',
            'Next-Gen Vaidyas',
        ];

        $dbCategories = $speakers->pluck('category')->filter()->unique()->values()->all();
        $ordered = array_values(array_intersect($preferredOrder, $dbCategories));
        $extra = array_values(array_diff($dbCategories, $preferredOrder));
        $categories = array_merge($ordered, $extra);

        return Inertia::render('Speakers', [
            'speakers' => $speakers,
            'categories' => $categories,
        ]);
    }

    /**
     * Day-wise Program Schedule
     */
    public function program(): Response
    {
        $sessions = EventSession::with(['speakers', 'conclave'])
            ->where('is_published', true)
            ->orderBy('day_number')
            ->orderBy('start_time')
            ->get();

        $conclaves = Conclave::where('is_published', true)
            ->orderBy('title')
            ->get(['id', 'title', 'slug']);

        return Inertia::render('Program', [
            'sessions' => $sessions,
            'conclaves' => $conclaves,
        ]);
    }

    /**
     * International Expo Pavilion
     */
    public function expo(): Response
    {
        return Inertia::render('Expo');
    }

    /**
     * Partners & Sponsors
     */
    public function partners(): Response
    {
        $sponsors = Sponsor::where('is_published', true)
            ->orderBy('sort_order')
            ->get()
            ->groupBy('partner_category');

        return Inertia::render('Partners', [
            'sponsors' => $sponsors,
        ]);
    }

    /**
     * Venue & Destination Guide
     */
    public function venue(): Response
    {
        return Inertia::render('Venue');
    }

    /**
     * Hospitality & Accommodations
     */
    public function accommodation(): Response
    {
        $accommodations = Accommodation::where('is_published', true)
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Accommodation', [
            'accommodations' => $accommodations,
        ]);
    }

    /**
     * Photo & Video Gallery
     */
    public function gallery(): Response
    {
        $albums = Album::with(['items' => function ($q) {
            $q->where('is_published', true)->orderBy('sort_order');
        }])->where('is_published', true)->orderBy('sort_order')->get();

        return Inertia::render('Gallery', [
            'albums' => $albums,
        ]);
    }

    /**
     * Frequently Asked Questions page
     */
    public function faq(): Response
    {
        $faqs = Faq::where('is_published', true)
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Faq', [
            'faqs' => $faqs,
        ]);
    }

    /**
     * Contact & Inquiries
     */
    public function contact(): Response
    {
        $faqs = Faq::where('is_published', true)
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Contact', [
            'faqs' => $faqs,
        ]);
    }

    /**
     * Delegate Registration Page
     */
    public function registerDelegate(): Response
    {
        $tiers = TicketTier::where('is_active', true)
            ->where('price', '>', 0)
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('RegisterDelegate', [
            'tiers' => $tiers,
        ]);
    }

    /**
     * Exhibitor Registration Page
     */
    public function registerExhibitor(): Response
    {
        return Inertia::render('RegisterExhibitor');
    }

    /**
     * Call for Papers / Abstract Submission Page
     */
    public function submitAbstract(): Response
    {
        $conclaves = Conclave::where('is_published', true)
            ->orderBy('sort_order')
            ->get(['id', 'title', 'slug']);

        return Inertia::render('SubmitAbstract', [
            'conclaves' => $conclaves,
        ]);
    }

    /**
     * Dynamic CMS Page (Privacy, Terms, Refund, etc.)
     */
    public function dynamicPage(string $slug): Response
    {
        $page = Page::where('slug', $slug)
            ->where('is_published', true)
            ->firstOrFail();

        return Inertia::render('Page', [
            'page' => $page,
        ]);
    }
}

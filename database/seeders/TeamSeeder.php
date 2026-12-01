<?php

namespace Database\Seeders;

use App\Models\TeamMember;
use App\Models\TeamSection;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

class TeamSeeder extends Seeder
{
    public function run(): void
    {
        $jsonPath = database_path('seeders/data/team.json');
        if (!File::exists($jsonPath)) {
            $this->command?->warn('team.json not found at ' . $jsonPath);
            return;
        }

        $members = json_decode(File::get($jsonPath), true) ?? [];
        if (empty($members)) {
            return;
        }

        // Remove legacy unassigned or placeholder team members
        TeamMember::withTrashed()->whereNull('team_section_id')->forceDelete();

        // Remove legacy placeholder sections & their members
        $legacyTitles = [
            'Our Chairpersons/ Directors',
            'Executive Directors',
            'Organizing Team at AyurPravah',
            'Steering Committee',
            'All by Region / State wise / International',
            'Advisory Committee',
            'Scientific Committee',
            'Social Media Associations',
        ];
        $legacySectionIds = TeamSection::whereIn('title', $legacyTitles)->pluck('id');
        if ($legacySectionIds->isNotEmpty()) {
            TeamMember::whereIn('team_section_id', $legacySectionIds)->forceDelete();
            TeamSection::whereIn('id', $legacySectionIds)->delete();
        }

        // Exact ordered 21 sections matching the committee structure
        $sectionsConfig = [
            ['title' => 'ORGANIZER', 'layout_type' => 'directors', 'sort_order' => 1],
            ['title' => 'EXECUTIVE DIRECTOR', 'layout_type' => 'executive', 'sort_order' => 2],
            ['title' => 'ORGANIZERS', 'layout_type' => 'grid', 'sort_order' => 3],
            ['title' => 'CO-ORGANIZERS', 'layout_type' => 'grid', 'sort_order' => 4],
            ['title' => 'OUR HONORARY NATIONAL ADVISOR', 'layout_type' => 'directors', 'sort_order' => 5],
            ['title' => 'OUR HONORARY INTERNATIONAL ADVISOR', 'layout_type' => 'directors', 'sort_order' => 6],
            ['title' => 'ACADEMIC & INSTITUTIONAL ADVISORY BOARD', 'layout_type' => 'grid', 'sort_order' => 7],
            ['title' => 'PR, MEDIA & COMMUNICATION COMMITTEE', 'layout_type' => 'grid', 'sort_order' => 8],
            ['title' => 'SCIENTIFIC & PUBLICATION COMMITTEE', 'layout_type' => 'grid', 'sort_order' => 9],
            ['title' => 'PRACTITIONERS COORDINATION COMMITTEE', 'layout_type' => 'grid', 'sort_order' => 10],
            ['title' => 'NATIONAL CONCLAVE COMMITTEE', 'layout_type' => 'grid', 'sort_order' => 11],
            ['title' => 'INTERNATIONAL CONCLAVE COMMITTEE', 'layout_type' => 'grid', 'sort_order' => 12],
            ['title' => 'MANAGEMENT COMMITTEE', 'layout_type' => 'grid', 'sort_order' => 13],
            ['title' => 'EXPO & START-UP CONCLAVE COMMITTEE', 'layout_type' => 'grid', 'sort_order' => 14],
            ['title' => 'PRE AYURPRAVAH COMMITTEE', 'layout_type' => 'grid', 'sort_order' => 15],
            ['title' => 'NATIONAL EXECUTIVE COMMITTEE', 'layout_type' => 'grid', 'sort_order' => 16],
            ['title' => 'OUR CREATORS & INFLUENCERS', 'layout_type' => 'grid', 'sort_order' => 17],
            ['title' => 'INFLUENCER & CREATORS CONCLAVE COMMITTEE', 'layout_type' => 'grid', 'sort_order' => 18],
            ['title' => 'SOCIAL MEDIA COMMITTEE', 'layout_type' => 'grid', 'sort_order' => 19],
            ['title' => 'STATE COORDINATOR', 'layout_type' => 'state_filter', 'sort_order' => 20],
            ['title' => 'SOCIAL MEDIA PARTNERS', 'layout_type' => 'social_media', 'sort_order' => 21],
        ];

        $sectionIds = [];
        foreach ($sectionsConfig as $cfg) {
            $section = TeamSection::updateOrCreate(
                ['title' => $cfg['title']],
                [
                    'subtitle' => null,
                    'description' => null,
                    'layout_type' => $cfg['layout_type'],
                    'sort_order' => $cfg['sort_order'],
                    'is_active' => true,
                ]
            );
            $sectionIds[$cfg['title']] = $section->id;
        }

        // Track per-section sort order so order within each committee matches source order 1..N
        $perSectionOrder = [];

        foreach ($members as $m) {
            $heading = $m['section_heading'];
            if (!isset($sectionIds[$heading])) {
                $fallback = TeamSection::updateOrCreate(
                    ['title' => $heading],
                    [
                        'subtitle' => null,
                        'description' => null,
                        'layout_type' => 'grid',
                        'sort_order' => count($sectionIds) + 1,
                        'is_active' => true,
                    ]
                );
                $sectionIds[$heading] = $fallback->id;
            }

            $sectionId = $sectionIds[$heading];
            $perSectionOrder[$sectionId] = ($perSectionOrder[$sectionId] ?? 0) + 1;

            $photoRel = $m['photo'] ?? null;
            if ($photoRel) {
                $pubFile = public_path('images/' . ltrim($photoRel, '/'));
                $stoFile = storage_path('app/public/' . ltrim($photoRel, '/'));
                if (File::exists($pubFile) && !File::exists($stoFile)) {
                    File::ensureDirectoryExists(dirname($stoFile));
                    File::copy($pubFile, $stoFile);
                }
            }

            TeamMember::withTrashed()->updateOrCreate(
                [
                    'team_section_id' => $sectionId,
                    'name' => $m['name'],
                ],
                [
                    'role' => $m['role'] ?: $heading,
                    'organization' => $m['organization'] ?: null,
                    'state_region' => !empty($m['state_region']) ? $m['state_region'] : null,
                    'phone' => !empty($m['phone']) ? $m['phone'] : null,
                    'social_link' => !empty($m['social_link']) ? $m['social_link'] : null,
                    'bio' => !empty($m['bio']) ? $m['bio'] : null,
                    'photo' => $photoRel,
                    'sort_order' => $perSectionOrder[$sectionId],
                    'is_published' => true,
                    'deleted_at' => null,
                ]
            );
        }
    }
}

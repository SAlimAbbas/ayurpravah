<?php

namespace Database\Seeders;

use App\Models\Speaker;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class SpeakerSeeder extends Seeder
{
    public function run(): void
    {
        $jsonPath = database_path('seeders/data/speakers.json');
        if (!File::exists($jsonPath)) {
            $this->command?->warn('speakers.json not found at ' . $jsonPath);
            return;
        }

        $items = json_decode(File::get($jsonPath), true) ?? [];
        if (empty($items)) {
            return;
        }

        // Remove legacy photo-less placeholder speakers so only verified faculty remain
        $legacySlugs = [
            'dr-palitha-serasinghe',
            'dr-suhas-kshirsagar',
            'dr-eeshani-bendale',
            'dr-shyam-v-pillai',
            'prof-sn-gupta',
            'dr-yogesh-bendale',
            'prof-prassanna-rao',
            'dr-narayanan-namboothiri',
            'prof-gg-gangadharan',
            'dr-harish-verma',
            'dr-mukta-swiss',
            'dr-kasun-gunawardhana',
            'dr-matheus-macedo',
            'dr-robert-kibet-chebol',
            'dr-harish-patankar',
            'dr-gaurav-phull',
        ];
        // Remove legacy placeholder speakers (both named placeholders and Speaker Name TBC placeholders)
        Speaker::withTrashed()->where('slug', 'like', 'speaker-placeholder-%')->forceDelete();
        Speaker::withTrashed()->where('name', 'like', 'Speaker Name TBC%')->forceDelete();
        Speaker::whereIn('slug', $legacySlugs)->whereNull('photo')->forceDelete();

        foreach ($items as $item) {
            $slug = Str::slug($item['name']);
            $photoRel = $item['photo'] ?? null;

            // Ensure storage disk copy exists for Filament admin preview
            if ($photoRel) {
                $pubFile = public_path('images/' . ltrim($photoRel, '/'));
                $stoFile = storage_path('app/public/' . ltrim($photoRel, '/'));
                if (File::exists($pubFile) && !File::exists($stoFile)) {
                    File::ensureDirectoryExists(dirname($stoFile));
                    File::copy($pubFile, $stoFile);
                }
            }

            $isGuestOfHonour = ($item['category'] ?? '') === 'Guest of Honour';

            Speaker::withTrashed()->updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => $item['name'],
                    'designation' => $item['designation'] ?? null,
                    'institution' => $item['institution'] ?? null,
                    'country' => $item['country'] ?? 'India',
                    'bio' => $item['bio'] ?? null,
                    'talk_topic' => $item['talk_topic'] ?? null,
                    'category' => $item['category'] ?? 'Evidence-Based Ayurveda Track',
                    'photo' => $photoRel,
                    'is_featured' => $isGuestOfHonour || ($item['sort_order'] ?? 99) <= 8,
                    'sort_order' => $item['sort_order'] ?? 0,
                    'is_published' => true,
                    'deleted_at' => null,
                ]
            );
        }

        // Rename any remaining rows using the legacy category label
        Speaker::where('category', 'Evidence Based Ayurveda')
            ->update(['category' => 'Evidence-Based Ayurveda Track']);
    }
}

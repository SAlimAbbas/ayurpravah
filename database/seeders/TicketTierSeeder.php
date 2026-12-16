<?php

namespace Database\Seeders;

use App\Models\Coupon;
use App\Models\TicketTier;
use Illuminate\Database\Seeder;

class TicketTierSeeder extends Seeder
{
    public function run(): void
    {
        // Clean up or hide old TBC placeholder tiers so only active priced tiers appear publicly
        TicketTier::where('name', 'like', '%(TBC)%')
            ->doesntHave('registrations')
            ->forceDelete();

        TicketTier::where('name', 'like', '%(TBC)%')->get()->each(function (TicketTier $tier) {
            $tier->update(['is_active' => false]);
            $tier->delete();
        });

        $commonBenefits = [
            'Three Days Breakfast & Lunch',
            'Official Delegate Kit & Certificate of Participation',
            'Entry to all Workshops, 13 Conclaves & Exhibition Stalls',
            'Complimentary Ayurwings Online Certificate Course Access (Worth ₹4,500)',
        ];

        $tiers = [
            [
                'name' => 'UG Scholars & Interns — Early Bird (Till 25th Jan 2027)',
                'category' => 'student',
                'price' => 190000, // ₹1,900 in paise
                'currency' => 'INR',
                'gst_percent' => 0.00,
                'valid_until' => '2027-01-25 23:59:59',
                'quota' => 1500,
                'is_active' => true,
                'sort_order' => 1,
                'inclusions' => array_merge($commonBenefits, [
                    'Complimentary RGC Udaipur Educational Coupon (Worth ₹3,000)',
                ]),
            ],
            [
                'name' => 'UG Scholars & Interns — Regular (Till 25th Mar 2027)',
                'category' => 'student',
                'price' => 220000, // ₹2,200 in paise
                'currency' => 'INR',
                'gst_percent' => 0.00,
                'valid_until' => '2027-03-25 23:59:59',
                'quota' => 1500,
                'is_active' => true,
                'sort_order' => 2,
                'inclusions' => array_merge($commonBenefits, [
                    'Complimentary RGC Udaipur Educational Coupon (Worth ₹3,000)',
                ]),
            ],
            [
                'name' => 'PG / PhD Scholars & Practitioners — Early Bird (Till 25th Jan 2027)',
                'category' => 'delegate',
                'price' => 220000, // ₹2,200 in paise
                'currency' => 'INR',
                'gst_percent' => 0.00,
                'valid_until' => '2027-01-25 23:59:59',
                'quota' => 2000,
                'is_active' => true,
                'sort_order' => 3,
                'inclusions' => array_merge($commonBenefits, [
                    'Complimentary Medicines Benefit (Worth ₹1,000)',
                ]),
            ],
            [
                'name' => 'PG / PhD Scholars & Practitioners — Regular (Till 25th Mar 2027)',
                'category' => 'delegate',
                'price' => 250000, // ₹2,500 in paise
                'currency' => 'INR',
                'gst_percent' => 0.00,
                'valid_until' => '2027-03-25 23:59:59',
                'quota' => 2500,
                'is_active' => true,
                'sort_order' => 4,
                'inclusions' => array_merge($commonBenefits, [
                    'Complimentary Medicines Benefit (Worth ₹1,000)',
                ]),
            ],
            [
                'name' => 'International Delegates — Early Bird (Till 25th Jan 2027)',
                'category' => 'international',
                'price' => 4000, // $40 USD in cents
                'currency' => 'USD',
                'gst_percent' => 0.00,
                'valid_until' => '2027-01-25 23:59:59',
                'quota' => 500,
                'is_active' => true,
                'sort_order' => 5,
                'inclusions' => $commonBenefits,
            ],
            [
                'name' => 'International Delegates — Regular (Till 25th Mar 2027)',
                'category' => 'international',
                'price' => 5000, // $50 USD in cents
                'currency' => 'USD',
                'gst_percent' => 0.00,
                'valid_until' => '2027-03-25 23:59:59',
                'quota' => 500,
                'is_active' => true,
                'sort_order' => 6,
                'inclusions' => $commonBenefits,
            ],
            [
                'name' => 'Spot Registration (On-Site Delegate Pass)',
                'category' => 'delegate',
                'price' => 450000, // ₹4,500 in paise
                'currency' => 'INR',
                'gst_percent' => 0.00,
                'valid_until' => null,
                'quota' => 500,
                'is_active' => true,
                'sort_order' => 7,
                'inclusions' => $commonBenefits,
            ],
        ];

        foreach ($tiers as $tier) {
            TicketTier::updateOrCreate(
                ['name' => $tier['name']],
                array_merge($tier, ['deleted_at' => null])
            );
        }

        // Sample coupon for admin preview
        Coupon::firstOrCreate([
            'code' => 'AYURWELCOME',
        ], [
            'discount_type' => 'percent',
            'value' => 10.00,
            'max_discount' => 1000.00,
            'usage_limit' => 500,
            'per_user_limit' => 1,
            'used_count' => 0,
            'is_active' => true,
        ]);
    }
}

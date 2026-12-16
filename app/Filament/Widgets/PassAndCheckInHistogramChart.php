<?php

namespace App\Filament\Widgets;

use App\Enums\CheckInResult;
use App\Enums\RegistrationStatus;
use App\Models\CheckIn;
use App\Models\Registration;
use App\Models\TicketTier;
use Carbon\Carbon;
use Filament\Widgets\ChartWidget;
use Illuminate\Support\Str;

class PassAndCheckInHistogramChart extends ChartWidget
{
    protected static ?string $heading = 'Pass & Check-in Histogram';
    protected static ?int $sort = 3;
    protected static ?string $maxHeight = '300px';
    protected int|string|array $columnSpan = 1;

    public ?string $filter = 'daily_scans';

    protected function getFilters(): ?array
    {
        return [
            'daily_scans' => '14-Day Activity Histogram',
            'tiers' => 'Bookings by Pass Tier',
            'staff_scans' => 'QR Scans by Staff Account',
        ];
    }

    public function getDescription(): ?string
    {
        return match ($this->filter) {
            'tiers' => 'Distribution of confirmed vs pending registrations across pass categories',
            'staff_scans' => 'Total QR & gate verification scans attributed per staff/admin user',
            default => 'Daily comparison of confirmed passes vs verified & duplicate gate scans',
        };
    }

    protected function getData(): array
    {
        if ($this->filter === 'tiers') {
            $tiers = TicketTier::orderBy('sort_order')->get();
            $registrations = Registration::whereIn('status', [
                RegistrationStatus::PAID,
                RegistrationStatus::PENDING,
            ])->get(['tier_id', 'status']);

            $labels = [];
            $paidCounts = [];
            $pendingCounts = [];

            foreach ($tiers as $tier) {
                $labels[] = Str::limit($tier->name, 22);
                $tierRegs = $registrations->where('tier_id', $tier->id);
                $paidCounts[] = $tierRegs->where('status', RegistrationStatus::PAID)->count();
                $pendingCounts[] = $tierRegs->where('status', RegistrationStatus::PENDING)->count();
            }

            return [
                'datasets' => [
                    [
                        'label' => 'Confirmed (Paid)',
                        'data' => $paidCounts,
                        'backgroundColor' => '#164a08',
                        'borderRadius' => 6,
                    ],
                    [
                        'label' => 'Pending Payment',
                        'data' => $pendingCounts,
                        'backgroundColor' => '#DFC479',
                        'borderRadius' => 6,
                    ],
                ],
                'labels' => $labels,
            ];
        }

        if ($this->filter === 'staff_scans') {
            $checkIns = CheckIn::with('staff:id,name')->get(['scanned_by', 'result']);
            $grouped = $checkIns->groupBy(fn (CheckIn $c) => $c->staff?->name ?? 'Unauthenticated / Gate');

            $labels = [];
            $okCounts = [];
            $flaggedCounts = [];

            foreach ($grouped as $staffName => $rows) {
                $labels[] = $staffName;
                $okCounts[] = $rows->where('result', CheckInResult::OK)->count();
                $flaggedCounts[] = $rows->where('result', '!=', CheckInResult::OK)->count();
            }

            return [
                'datasets' => [
                    [
                        'label' => 'Verified Entries (OK)',
                        'data' => $okCounts,
                        'backgroundColor' => '#164a08',
                        'borderRadius' => 6,
                    ],
                    [
                        'label' => 'Duplicate / Flagged Scans',
                        'data' => $flaggedCounts,
                        'backgroundColor' => '#D97706',
                        'borderRadius' => 6,
                    ],
                ],
                'labels' => $labels,
            ];
        }

        // Default: 14-day histogram comparing confirmed passes vs verified gate scans vs duplicates
        $startDate = Carbon::today()->subDays(13);
        $paidRegs = Registration::where('status', RegistrationStatus::PAID)
            ->where('created_at', '>=', $startDate)
            ->get(['created_at'])
            ->groupBy(fn (Registration $r) => $r->created_at->format('Y-m-d'));

        $scans = CheckIn::where('scanned_at', '>=', $startDate)
            ->get(['scanned_at', 'result'])
            ->groupBy(fn (CheckIn $c) => $c->scanned_at->format('Y-m-d'));

        $labels = [];
        $paidCounts = [];
        $okScanCounts = [];
        $duplicateCounts = [];

        for ($i = 0; $i < 14; $i++) {
            $date = $startDate->copy()->addDays($i);
            $key = $date->format('Y-m-d');
            $dayScans = $scans->get($key, collect());

            $labels[] = $date->format('d M');
            $paidCounts[] = $paidRegs->get($key, collect())->count();
            $okScanCounts[] = $dayScans->where('result', CheckInResult::OK)->count();
            $duplicateCounts[] = $dayScans->where('result', CheckInResult::DUPLICATE)->count();
        }

        return [
            'datasets' => [
                [
                    'label' => 'Confirmed Passes',
                    'data' => $paidCounts,
                    'backgroundColor' => '#164a08',
                    'borderRadius' => 6,
                ],
                [
                    'label' => 'Gate Scans (OK)',
                    'data' => $okScanCounts,
                    'backgroundColor' => '#0284C7',
                    'borderRadius' => 6,
                ],
                [
                    'label' => 'Duplicate Attempts',
                    'data' => $duplicateCounts,
                    'backgroundColor' => '#D97706',
                    'borderRadius' => 6,
                ],
            ],
            'labels' => $labels,
        ];
    }

    protected function getType(): string
    {
        return 'bar';
    }
}

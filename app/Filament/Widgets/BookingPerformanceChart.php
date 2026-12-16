<?php

namespace App\Filament\Widgets;

use App\Enums\RegistrationStatus;
use App\Models\Registration;
use Carbon\Carbon;
use Filament\Widgets\ChartWidget;

class BookingPerformanceChart extends ChartWidget
{
    protected static ?string $heading = 'Booking Performance';
    protected static ?int $sort = 2;
    protected static ?string $maxHeight = '300px';
    protected int|string|array $columnSpan = 1;

    public ?string $filter = '30';

    protected function getFilters(): ?array
    {
        return [
            'all' => 'All Days (90d)',
            '30' => 'Last 30 Days',
            '7' => 'Last 7 Days',
            'today' => 'Today (Hourly)',
        ];
    }

    public function getDescription(): ?string
    {
        $paid = Registration::where('status', RegistrationStatus::PAID)->get(['total', 'currency']);
        $inrTotal = $paid->where('currency', 'INR')->sum('total') / 100;
        $count = $paid->count();

        return "Verified INR revenue across {$count} confirmed registrations: ₹" . number_format($inrTotal, 2);
    }

    protected function getData(): array
    {
        $labels = [];
        $revenues = [];
        $bookings = [];

        if ($this->filter === 'today') {
            $todayRegs = Registration::where('status', RegistrationStatus::PAID)
                ->whereDate('created_at', today())
                ->get(['created_at', 'total', 'currency']);

            $grouped = $todayRegs->groupBy(fn (Registration $r) => $r->created_at->format('H'));

            for ($hour = 0; $hour <= 23; $hour++) {
                $key = str_pad((string) $hour, 2, '0', STR_PAD_LEFT);
                $bucket = $grouped->get($key, collect());
                $labels[] = "{$key}:00";
                $revenues[] = round($bucket->where('currency', 'INR')->sum('total') / 100, 2);
                $bookings[] = $bucket->count();
            }
        } else {
            $days = match ($this->filter) {
                '7' => 7,
                'all' => 90,
                default => 30,
            };

            $startDate = Carbon::today()->subDays($days - 1);
            $paidRegs = Registration::where('status', RegistrationStatus::PAID)
                ->where('created_at', '>=', $startDate)
                ->get(['created_at', 'total', 'currency']);

            $grouped = $paidRegs->groupBy(fn (Registration $r) => $r->created_at->format('Y-m-d'));

            for ($i = 0; $i < $days; $i++) {
                $date = $startDate->copy()->addDays($i);
                $key = $date->format('Y-m-d');
                $bucket = $grouped->get($key, collect());

                $labels[] = $days > 30 ? $date->format('d M') : $date->format('d M');
                $revenues[] = round($bucket->where('currency', 'INR')->sum('total') / 100, 2);
                $bookings[] = $bucket->count();
            }
        }

        return [
            'datasets' => [
                [
                    'label' => 'Revenue (₹)',
                    'data' => $revenues,
                    'borderColor' => '#164a08',
                    'backgroundColor' => 'rgba(22, 74, 8, 0.14)',
                    'fill' => true,
                    'tension' => 0.35,
                    'pointRadius' => 4,
                    'pointHoverRadius' => 6,
                ],
                [
                    'label' => 'Confirmed Bookings',
                    'data' => $bookings,
                    'borderColor' => '#B89A4A',
                    'backgroundColor' => 'rgba(184, 154, 74, 0.15)',
                    'fill' => false,
                    'tension' => 0.35,
                    'pointRadius' => 3,
                ],
            ],
            'labels' => $labels,
        ];
    }

    protected function getType(): string
    {
        return 'line';
    }
}

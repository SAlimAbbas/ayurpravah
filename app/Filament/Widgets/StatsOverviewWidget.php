<?php

namespace App\Filament\Widgets;

use App\Enums\CheckInResult;
use App\Enums\RegistrationStatus;
use App\Filament\Resources\CheckInResource;
use App\Filament\Resources\ExhibitorLeadResource;
use App\Filament\Resources\RegistrationResource;
use App\Models\CheckIn;
use App\Models\ExhibitorLead;
use App\Models\Registration;
use Filament\Widgets\StatsOverviewWidget as BaseWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class StatsOverviewWidget extends BaseWidget
{
    protected static ?int $sort = 1;

    protected function getStats(): array
    {
        $totalPaid = Registration::where('status', RegistrationStatus::PAID)->count();
        $totalPending = Registration::where('status', RegistrationStatus::PENDING)->count();
        $grossRevenuePaise = Registration::where('status', RegistrationStatus::PAID)
            ->where('currency', 'INR')
            ->sum('total');
        $usdRevenueCents = Registration::where('status', RegistrationStatus::PAID)
            ->where('currency', 'USD')
            ->sum('total');
        $leadsCount = ExhibitorLead::count();
        $todayCheckIns = CheckIn::whereDate('scanned_at', today())->where('result', CheckInResult::OK)->count();
        $totalCheckIns = CheckIn::count();

        $grossRevenueFormatted = '₹' . number_format($grossRevenuePaise / 100, 2);
        $revenueDesc = $usdRevenueCents > 0
            ? '+ $' . number_format($usdRevenueCents / 100, 2) . ' USD · Click to view ledger'
            : 'Verified online payments · View all';

        return [
            Stat::make('Confirmed Delegates', number_format($totalPaid))
                ->description("Pending checkout: {$totalPending} · Click to manage")
                ->descriptionIcon('heroicon-m-user-group')
                ->url(RegistrationResource::getUrl('index', ['tableFilters[status][value]' => RegistrationStatus::PAID->value]))
                ->color('success'),

            Stat::make('Gross Delegate Revenue', $grossRevenueFormatted)
                ->description($revenueDesc)
                ->descriptionIcon('heroicon-m-currency-rupee')
                ->url(RegistrationResource::getUrl('index'))
                ->color('primary'),

            Stat::make('Exhibitor Pipeline', number_format($leadsCount))
                ->description('Commercial & stall leads · View leads')
                ->descriptionIcon('heroicon-m-building-storefront')
                ->url(ExhibitorLeadResource::getUrl('index'))
                ->color('warning'),

            Stat::make("Today's Gate Check-ins", number_format($todayCheckIns))
                ->description("Total scan events: {$totalCheckIns} · View audit")
                ->descriptionIcon('heroicon-m-qr-code')
                ->url(CheckInResource::getUrl('index'))
                ->color('info'),
        ];
    }
}

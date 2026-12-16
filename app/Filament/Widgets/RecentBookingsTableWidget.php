<?php

namespace App\Filament\Widgets;

use App\Enums\RegistrationStatus;
use App\Filament\Resources\CheckInResource;
use App\Filament\Resources\RegistrationResource;
use App\Models\Registration;
use Filament\Tables;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget as BaseWidget;

class RecentBookingsTableWidget extends BaseWidget
{
    protected static ?string $heading = 'Recent Bookings & Gate Scans';
    protected static ?int $sort = 4;
    protected int|string|array $columnSpan = 'full';

    public function table(Table $table): Table
    {
        return $table
            ->query(
                Registration::query()
                    ->with(['tier', 'ticket' => fn ($q) => $q->withCount('checkIns')])
                    ->latest()
            )
            ->defaultPaginationPageOption(8)
            ->headerActions([
                Tables\Actions\Action::make('view_all_delegates')
                    ->label('All Delegates')
                    ->icon('heroicon-o-users')
                    ->url(RegistrationResource::getUrl('index'))
                    ->color('primary'),
                Tables\Actions\Action::make('view_checkin_audit')
                    ->label('Scan Audit Logs')
                    ->icon('heroicon-o-clipboard-document-check')
                    ->url(CheckInResource::getUrl('index'))
                    ->color('gray'),
                Tables\Actions\Action::make('open_scanner')
                    ->label('Open QR Scanner')
                    ->icon('heroicon-o-qr-code')
                    ->url(fn () => route('checkin.index'))
                    ->openUrlInNewTab()
                    ->color('success'),
            ])
            ->columns([
                Tables\Columns\TextColumn::make('reference')
                    ->label('Booking Ref')
                    ->searchable()
                    ->weight('bold')
                    ->url(fn (Registration $record) => RegistrationResource::getUrl('edit', ['record' => $record])),
                Tables\Columns\TextColumn::make('full_name')
                    ->label('Attendee')
                    ->searchable()
                    ->description(fn (Registration $record) => $record->email),
                Tables\Columns\TextColumn::make('tier.name')
                    ->label('Pass Tier')
                    ->limit(28)
                    ->badge(),
                Tables\Columns\TextColumn::make('total')
                    ->label('Amount')
                    ->formatStateUsing(fn ($state, Registration $record) => ($record->currency === 'USD' ? '$' : '₹') . number_format($state / 100, 2))
                    ->weight('bold'),
                Tables\Columns\TextColumn::make('status')
                    ->badge()
                    ->color(fn (RegistrationStatus $state): string => $state->color())
                    ->formatStateUsing(fn (RegistrationStatus $state) => $state->label()),
                Tables\Columns\TextColumn::make('ticket.ticket_code')
                    ->label('Unique Pass ID')
                    ->placeholder('Pending payment')
                    ->copyable()
                    ->limit(16),
                Tables\Columns\TextColumn::make('ticket.check_ins_count')
                    ->label('Scans')
                    ->default(0)
                    ->badge()
                    ->color(fn ($state) => (int) $state > 0 ? 'info' : 'gray'),
                Tables\Columns\TextColumn::make('created_at')
                    ->label('Booked At')
                    ->dateTime('d M Y, H:i'),
            ])
            ->actions([
                Tables\Actions\Action::make('view_pass')
                    ->label('Pass / QR')
                    ->icon('heroicon-o-qr-code')
                    ->url(fn (Registration $record) => $record->ticket ? route('ticket.view', $record->ticket->ticket_code) : null)
                    ->openUrlInNewTab()
                    ->visible(fn (Registration $record) => $record->ticket !== null),
                Tables\Actions\Action::make('edit_booking')
                    ->label('Details')
                    ->icon('heroicon-o-pencil-square')
                    ->url(fn (Registration $record) => RegistrationResource::getUrl('edit', ['record' => $record])),
            ]);
    }
}

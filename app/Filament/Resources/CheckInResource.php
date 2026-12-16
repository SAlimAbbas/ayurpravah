<?php

namespace App\Filament\Resources;

use App\Enums\CheckInResult;
use App\Filament\Resources\CheckInResource\Pages;
use App\Models\CheckIn;
use App\Models\Ticket;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

class CheckInResource extends Resource
{
    protected static ?string $model = CheckIn::class;
    protected static ?string $navigationIcon = 'heroicon-o-qr-code';
    protected static ?string $navigationGroup = 'Registrations & Finance';
    protected static ?string $navigationLabel = 'Check-ins & Scan Audit';
    protected static ?int $navigationSort = 4;

    public static function getNavigationBadge(): ?string
    {
        return (string) static::getModel()::count();
    }

    public static function getNavigationBadgeColor(): ?string
    {
        return 'info';
    }

    public static function canAccess(): bool
    {
        $user = auth()->user();

        return $user?->hasAnyRole(['Super Admin', 'Registration Desk', 'Finance']) ?? false;
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function table(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn (Builder $query) => $query->with([
                'staff:id,name,email',
                'ticket' => fn ($q) => $q->with('registration:id,reference,title,full_name,email,tier_id', 'registration.tier:id,name')
                    ->withCount('checkIns'),
            ]))
            ->headerActions([
                Tables\Actions\Action::make('open_scanner')
                    ->label('Open QR Gate Scanner')
                    ->icon('heroicon-o-camera')
                    ->url(fn () => route('checkin.index'))
                    ->openUrlInNewTab()
                    ->color('success'),
            ])
            ->columns([
                Tables\Columns\TextColumn::make('scanned_at')
                    ->label('Scanned At')
                    ->dateTime('d M Y, H:i:s')
                    ->sortable(),
                Tables\Columns\TextColumn::make('staff.name')
                    ->label('Scanned By')
                    ->default('System / Gate')
                    ->description(fn (CheckIn $record) => $record->staff?->email ?? 'No staff account')
                    ->searchable()
                    ->badge()
                    ->color(fn (CheckIn $record) => $record->staff ? 'primary' : 'gray'),
                Tables\Columns\TextColumn::make('result')
                    ->label('Scan Status')
                    ->badge()
                    ->color(fn (CheckInResult $state): string => $state->color())
                    ->formatStateUsing(fn (CheckInResult $state) => $state->label()),
                Tables\Columns\TextColumn::make('ticket.registration.reference')
                    ->label('Booking Ref')
                    ->searchable()
                    ->weight('bold')
                    ->url(fn (CheckIn $record) => $record->ticket?->registration
                        ? RegistrationResource::getUrl('edit', ['record' => $record->ticket->registration])
                        : null),
                Tables\Columns\TextColumn::make('ticket.registration.full_name')
                    ->label('Delegate')
                    ->searchable()
                    ->description(fn (CheckIn $record) => $record->ticket?->registration?->tier?->name),
                Tables\Columns\TextColumn::make('ticket.ticket_code')
                    ->label('Unique Pass ID')
                    ->copyable()
                    ->limit(16),
                Tables\Columns\TextColumn::make('ticket.check_ins_count')
                    ->label('Total Scans on Pass')
                    ->badge()
                    ->color(fn ($state) => (int) $state > 1 ? 'warning' : 'success'),
                Tables\Columns\TextColumn::make('gate_hall')
                    ->label('Gate / Hall')
                    ->searchable()
                    ->placeholder('Main Gate'),
                Tables\Columns\TextColumn::make('device')
                    ->label('Device')
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->defaultSort('scanned_at', 'desc')
            ->filters([
                Tables\Filters\SelectFilter::make('result')
                    ->label('Result')
                    ->options(collect(CheckInResult::cases())->mapWithKeys(fn ($c) => [$c->value => $c->label()])),
                Tables\Filters\SelectFilter::make('scanned_by')
                    ->label('Scanned By Staff')
                    ->relationship('staff', 'name'),
                Tables\Filters\Filter::make('today')
                    ->label('Today Only')
                    ->query(fn (Builder $query) => $query->whereDate('scanned_at', today())),
            ])
            ->actions([
                Tables\Actions\Action::make('view_pass')
                    ->label('Pass / QR')
                    ->icon('heroicon-o-qr-code')
                    ->url(fn (CheckIn $record) => $record->ticket ? route('ticket.view', $record->ticket->ticket_code) : null)
                    ->openUrlInNewTab()
                    ->visible(fn (CheckIn $record) => $record->ticket !== null),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListCheckIns::route('/'),
        ];
    }
}

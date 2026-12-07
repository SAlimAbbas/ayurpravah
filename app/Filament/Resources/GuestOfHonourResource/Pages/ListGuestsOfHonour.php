<?php

namespace App\Filament\Resources\GuestOfHonourResource\Pages;

use App\Filament\Resources\GuestOfHonourResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListGuestsOfHonour extends ListRecords
{
    protected static string $resource = GuestOfHonourResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make(),
        ];
    }
}

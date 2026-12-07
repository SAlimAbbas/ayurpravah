<?php

namespace App\Filament\Resources\GuestOfHonourResource\Pages;

use App\Filament\Resources\GuestOfHonourResource;
use Filament\Resources\Pages\CreateRecord;

class CreateGuestOfHonour extends CreateRecord
{
    protected static string $resource = GuestOfHonourResource::class;

    protected function mutateFormDataBeforeCreate(array $data): array
    {
        $data['category'] = 'Guest of Honour';

        return $data;
    }
}

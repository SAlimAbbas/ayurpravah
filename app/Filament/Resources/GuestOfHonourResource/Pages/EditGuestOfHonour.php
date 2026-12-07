<?php

namespace App\Filament\Resources\GuestOfHonourResource\Pages;

use App\Filament\Resources\GuestOfHonourResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditGuestOfHonour extends EditRecord
{
    protected static string $resource = GuestOfHonourResource::class;

    protected function mutateFormDataBeforeSave(array $data): array
    {
        $data['category'] = 'Guest of Honour';

        return $data;
    }

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
            Actions\ForceDeleteAction::make(),
            Actions\RestoreAction::make(),
        ];
    }
}

<?php

namespace App\Filament\Resources\TeamSectionResource\RelationManagers;

use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Tables;
use Filament\Tables\Table;

class MembersRelationManager extends RelationManager
{
    protected static string $relationship = 'members';
    protected static ?string $recordTitleAttribute = 'name';

    public function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\TextInput::make('name')
                    ->label('Member Name')
                    ->required()
                    ->maxLength(255),
                Forms\Components\TextInput::make('role')
                    ->label('Role / Designation')
                    ->required()
                    ->maxLength(255),
                Forms\Components\TextInput::make('organization')
                    ->label('Organization / Affiliation')
                    ->maxLength(255),
                Forms\Components\Select::make('state_region')
                    ->label('State / Region')
                    ->options([
                        'International' => 'International',
                        'National' => 'National',
                        'Delhi NCR' => 'Delhi NCR',
                        'Uttar Pradesh' => 'Uttar Pradesh',
                        'Maharashtra' => 'Maharashtra',
                        'Gujarat' => 'Gujarat',
                        'Kerala' => 'Kerala',
                        'Karnataka' => 'Karnataka',
                        'Rajasthan' => 'Rajasthan',
                        'Madhya Pradesh' => 'Madhya Pradesh',
                        'Punjab & Haryana' => 'Punjab & Haryana',
                        'Uttarakhand' => 'Uttarakhand',
                        'Bihar & Jharkhand' => 'Bihar & Jharkhand',
                        'West Bengal & North East' => 'West Bengal & North East',
                    ])
                    ->searchable(),
                Forms\Components\FileUpload::make('photo')
                    ->label('Photo')
                    ->image()
                    ->directory('team'),
                Forms\Components\TextInput::make('phone')
                    ->label('Phone'),
                Forms\Components\TextInput::make('sort_order')
                    ->numeric()
                    ->default(0),
                Forms\Components\Toggle::make('is_published')
                    ->label('Published')
                    ->default(true),
            ])->columns(2);
    }

    public function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\ImageColumn::make('photo')
                    ->circular()
                    ->defaultImageUrl('/images/logo.png'),
                Tables\Columns\TextColumn::make('name')
                    ->weight('bold')
                    ->searchable(),
                Tables\Columns\TextColumn::make('role')
                    ->label('Designation'),
                Tables\Columns\TextColumn::make('organization')
                    ->label('Affiliation')
                    ->limit(25),
                Tables\Columns\TextColumn::make('state_region')
                    ->label('Region')
                    ->badge(),
                Tables\Columns\ToggleColumn::make('is_published')
                    ->label('Active'),
                Tables\Columns\TextColumn::make('sort_order')
                    ->sortable(),
            ])
            ->defaultSort('sort_order', 'asc')
            ->headerActions([
                Tables\Actions\CreateAction::make(),
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
                Tables\Actions\DeleteAction::make(),
            ]);
    }
}

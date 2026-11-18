<?php

namespace App\Filament\Resources;

use App\Filament\Resources\TeamSectionResource\Pages;
use App\Filament\Resources\TeamSectionResource\RelationManagers\MembersRelationManager;
use App\Models\TeamSection;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;

class TeamSectionResource extends Resource
{
    protected static ?string $model = TeamSection::class;
    protected static ?string $navigationIcon = 'heroicon-o-user-group';
    protected static ?string $navigationGroup = 'Site Content & CMS';
    protected static ?string $navigationLabel = 'Team Sections';
    protected static ?int $navigationSort = 4;

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Section::make('Section Heading & Appearance')
                    ->schema([
                        Forms\Components\TextInput::make('title')
                            ->label('Section Heading')
                            ->placeholder('e.g. Our Chairpersons/ Directors, Steering Committee')
                            ->required()
                            ->maxLength(255),
                        Forms\Components\TextInput::make('subtitle')
                            ->label('Section Subheading / Eyebrow')
                            ->placeholder('e.g. Apex Leadership & Patronage, Pan-India Leadership')
                            ->maxLength(255),
                        Forms\Components\Select::make('layout_type')
                            ->label('Card Layout Style')
                            ->options([
                                'directors' => 'Directors Style (Concentric Gold Ring & Contact Badge)',
                                'executive' => 'Executive Cards (Bordered Cards with Designation & Org)',
                                'grid' => 'Standard Grid (Clean 4-Column Cards)',
                                'state_filter' => 'Region / State-wise (With Interactive Filter Pills)',
                                'social_media' => 'Social Media Grid (Compact Circular Avatars)',
                            ])
                            ->default('standard')
                            ->required(),
                        Forms\Components\TextInput::make('sort_order')
                            ->label('Display Order')
                            ->numeric()
                            ->default(0),
                        Forms\Components\Toggle::make('is_active')
                            ->label('Active on Website')
                            ->default(true),
                        Forms\Components\Textarea::make('description')
                            ->label('Optional Brief Description')
                            ->rows(2)
                            ->columnSpanFull(),
                    ])->columns(2),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('title')
                    ->label('Heading')
                    ->searchable()
                    ->weight('bold'),
                Tables\Columns\TextColumn::make('subtitle')
                    ->label('Subheading')
                    ->searchable(),
                Tables\Columns\TextColumn::make('layout_type')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'directors' => 'warning',
                        'executive' => 'success',
                        'state_filter' => 'info',
                        'social_media' => 'purple',
                        default => 'gray',
                    }),
                Tables\Columns\TextColumn::make('members_count')
                    ->counts('members')
                    ->label('Members')
                    ->badge(),
                Tables\Columns\ToggleColumn::make('is_active')
                    ->label('Active'),
                Tables\Columns\TextColumn::make('sort_order')
                    ->sortable(),
            ])
            ->defaultSort('sort_order', 'asc')
            ->actions([
                Tables\Actions\EditAction::make(),
                Tables\Actions\DeleteAction::make(),
            ]);
    }

    public static function getRelations(): array
    {
        return [
            MembersRelationManager::class,
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListTeamSections::route('/'),
            'create' => Pages\CreateTeamSection::route('/create'),
            'edit' => Pages\EditTeamSection::route('/{record}/edit'),
        ];
    }
}

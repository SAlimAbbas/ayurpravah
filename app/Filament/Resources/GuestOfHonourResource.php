<?php

namespace App\Filament\Resources;

use App\Filament\Resources\GuestOfHonourResource\Pages;
use App\Models\Speaker;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Forms\Set;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;
use Illuminate\Support\Str;

class GuestOfHonourResource extends Resource
{
    protected static ?string $model = Speaker::class;
    protected static ?string $slug = 'guests-of-honour';
    protected static ?string $navigationIcon = 'heroicon-o-star';
    protected static ?string $navigationGroup = 'Event & Program';
    protected static ?string $navigationLabel = 'Guests of Honour';
    protected static ?string $modelLabel = 'Guest of Honour';
    protected static ?string $pluralModelLabel = 'Guests of Honour';
    protected static ?int $navigationSort = 2;

    public static function getNavigationBadge(): ?string
    {
        return (string) static::getEloquentQuery()->where('is_published', true)->count();
    }

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Section::make('Guest of Honour Details (Homepage Carousel)')
                    ->description('Changes here directly update the Guests of Honour & Distinguished Dignitaries section on the homepage.')
                    ->schema([
                        Forms\Components\Hidden::make('category')
                            ->default('Guest of Honour'),
                        Forms\Components\TextInput::make('name')
                            ->label('Full Name & Title')
                            ->placeholder('e.g. Dr. Manisha Kotekar')
                            ->required()
                            ->maxLength(255)
                            ->live(onBlur: true)
                            ->afterStateUpdated(function (?string $state, Set $set, ?Speaker $record) {
                                if (!$record && filled($state)) {
                                    $set('slug', Str::slug($state));
                                }
                            }),
                        Forms\Components\TextInput::make('slug')
                            ->required()
                            ->unique(Speaker::class, 'slug', ignoreRecord: true)
                            ->maxLength(255),
                        Forms\Components\TextInput::make('designation')
                            ->label('Designation / Position (Displayed on Card)')
                            ->placeholder('e.g. Chairperson - NCISM, Ministry of Ayush')
                            ->required()
                            ->maxLength(255),
                        Forms\Components\TextInput::make('institution')
                            ->label('Institution / Organization')
                            ->placeholder('e.g. Ministry of AYUSH, Govt. of India')
                            ->maxLength(255),
                        Forms\Components\TextInput::make('country')
                            ->label('State / City / Location')
                            ->default('New Delhi')
                            ->maxLength(100),
                        Forms\Components\TextInput::make('talk_topic')
                            ->label('Address / Talk Topic (Optional)')
                            ->maxLength(255),
                        Forms\Components\FileUpload::make('photo')
                            ->label('Portrait Photo')
                            ->image()
                            ->disk('public')
                            ->directory('speakers')
                            ->imageEditor(),
                        Forms\Components\Textarea::make('bio')
                            ->rows(3)
                            ->columnSpanFull(),
                    ])->columns(2),

                Forms\Components\Section::make('Homepage Display & Order')
                    ->schema([
                        Forms\Components\Toggle::make('is_published')
                            ->label('Show on Homepage & Speakers Page')
                            ->default(true),
                        Forms\Components\Toggle::make('is_featured')
                            ->label('Featured')
                            ->default(true),
                        Forms\Components\TextInput::make('sort_order')
                            ->label('Display Order')
                            ->numeric()
                            ->default(0),
                    ])->columns(3),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\ImageColumn::make('photo')
                    ->disk('public')
                    ->circular(),
                Tables\Columns\TextColumn::make('name')
                    ->searchable()
                    ->sortable()
                    ->weight('bold'),
                Tables\Columns\TextColumn::make('designation')
                    ->searchable()
                    ->limit(45)
                    ->wrap(),
                Tables\Columns\TextColumn::make('country')
                    ->label('Location')
                    ->badge()
                    ->searchable()
                    ->toggleable(),
                Tables\Columns\ToggleColumn::make('is_published')
                    ->label('Published'),
                Tables\Columns\TextColumn::make('sort_order')
                    ->label('Order')
                    ->sortable(),
            ])
            ->defaultSort('sort_order', 'asc')
            ->filters([
                Tables\Filters\TrashedFilter::make(),
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
                Tables\Actions\DeleteAction::make(),
                Tables\Actions\RestoreAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                    Tables\Actions\RestoreBulkAction::make(),
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListGuestsOfHonour::route('/'),
            'create' => Pages\CreateGuestOfHonour::route('/create'),
            'edit' => Pages\EditGuestOfHonour::route('/{record}/edit'),
        ];
    }

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()
            ->where('category', 'Guest of Honour')
            ->withoutGlobalScopes([
                SoftDeletingScope::class,
            ]);
    }
}

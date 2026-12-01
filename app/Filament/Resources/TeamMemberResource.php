<?php

namespace App\Filament\Resources;

use App\Filament\Resources\TeamMemberResource\Pages;
use App\Models\TeamMember;
use App\Models\TeamSection;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;

class TeamMemberResource extends Resource
{
    protected static ?string $model = TeamMember::class;
    protected static ?string $navigationIcon = 'heroicon-o-identification';
    protected static ?string $navigationGroup = 'Site Content & CMS';
    protected static ?string $navigationLabel = 'Team Members';
    protected static ?int $navigationSort = 5;

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Section::make('Committee & Identity')
                    ->schema([
                        Forms\Components\Select::make('team_section_id')
                            ->label('Committee Section')
                            ->options(TeamSection::pluck('title', 'id'))
                            ->searchable()
                            ->required(),
                        Forms\Components\TextInput::make('name')
                            ->label('Full Name & Title')
                            ->placeholder('e.g. Dr. Anand Sharma, Vd. Rajesh Kumar')
                            ->required()
                            ->maxLength(255),
                        Forms\Components\TextInput::make('role')
                            ->label('Designation / Committee Role')
                            ->placeholder('e.g. Chairperson, National Coordinator, Executive Director')
                            ->required(),
                        Forms\Components\TextInput::make('organization')
                            ->label('Affiliation / Medical College / Hospital')
                            ->placeholder('e.g. Ministry of Ayush, All India Institute of Ayurveda')
                            ->maxLength(255),
                        Forms\Components\TextInput::make('state_region')
                            ->label('State / Region (For State-wise Directory)')
                            ->datalist([
                                'UTTAR PRADESH',
                                'UTTARAKHAND',
                                'DELHI & NCR',
                                'HARYANA',
                                'PUNJAB',
                                'HIMACHAL PRADESH',
                                'JAMMU & KASHMIR',
                                'RAJASTHAN',
                                'MAHARASHTRA',
                                'MADHYA PRADESH',
                                'GUJARAT',
                                'GOA',
                                'CHHATTISGARH',
                                'BIHAR',
                                'WEST BENGAL',
                                'SIKKIM',
                                'ASSAM',
                                'MEGHALAYA',
                                'ODISHA',
                                'KARNATAKA',
                                'ANDHRA PRADESH & TELANGANA',
                                'SOUTH INDIA',
                                'KERALA',
                            ])
                            ->maxLength(100)
                            ->placeholder('e.g. UTTAR PRADESH, DELHI & NCR, MAHARASHTRA'),
                        Forms\Components\FileUpload::make('photo')
                            ->label('Member Photo / Circular Avatar')
                            ->image()
                            ->directory('team'),
                    ])->columns(2),

                Forms\Components\Section::make('Contact, Socials & Display')
                    ->schema([
                        Forms\Components\TextInput::make('phone')
                            ->label('Contact Number (Optional)')
                            ->tel()
                            ->placeholder('+91 98765 43210'),
                        Forms\Components\TextInput::make('email')
                            ->label('Email Address (Optional)')
                            ->email(),
                        Forms\Components\TextInput::make('social_link')
                            ->label('Social Media / Profile URL (Optional)')
                            ->url()
                            ->placeholder('https://linkedin.com/in/... or @handle'),
                        Forms\Components\TextInput::make('sort_order')
                            ->label('Display Order in Section')
                            ->numeric()
                            ->default(0),
                        Forms\Components\Toggle::make('is_published')
                            ->label('Published on Website')
                            ->default(true),
                        Forms\Components\Textarea::make('bio')
                            ->label('Brief Bio / Credentials (Optional)')
                            ->rows(2)
                            ->columnSpanFull(),
                    ])->columns(2),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\ImageColumn::make('photo')
                    ->circular()
                    ->defaultImageUrl('/images/logo.png'),
                Tables\Columns\TextColumn::make('name')
                    ->searchable()
                    ->weight('bold'),
                Tables\Columns\TextColumn::make('role')
                    ->label('Designation')
                    ->searchable(),
                Tables\Columns\TextColumn::make('section.title')
                    ->label('Section')
                    ->badge()
                    ->sortable(),
                Tables\Columns\TextColumn::make('state_region')
                    ->label('State / Region')
                    ->badge()
                    ->color('info')
                    ->placeholder('General'),
                Tables\Columns\ToggleColumn::make('is_published')
                    ->label('Active'),
                Tables\Columns\TextColumn::make('sort_order')
                    ->sortable(),
            ])
            ->defaultSort('sort_order', 'asc')
            ->filters([
                Tables\Filters\SelectFilter::make('team_section_id')
                    ->label('Filter by Section')
                    ->options(fn () => TeamSection::pluck('title', 'id')),
                Tables\Filters\SelectFilter::make('state_region')
                    ->label('Filter by Region / State')
                    ->options(fn () => TeamMember::whereNotNull('state_region')
                        ->where('state_region', '!=', '')
                        ->distinct()
                        ->orderBy('state_region')
                        ->pluck('state_region', 'state_region')
                        ->toArray()),
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
                Tables\Actions\DeleteAction::make(),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListTeamMembers::route('/'),
            'create' => Pages\CreateTeamMember::route('/create'),
            'edit' => Pages\EditTeamMember::route('/{record}/edit'),
        ];
    }
}

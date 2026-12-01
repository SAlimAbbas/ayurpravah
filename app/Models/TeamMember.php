<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class TeamMember extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'team_section_id',
        'name',
        'role',
        'organization',
        'state_region',
        'photo',
        'phone',
        'email',
        'social_link',
        'bio',
        'sort_order',
        'is_published',
    ];

    protected $casts = [
        'is_published' => 'boolean',
        'sort_order' => 'integer',
    ];

    protected $appends = [
        'photo_url',
    ];

    public function section(): BelongsTo
    {
        return $this->belongsTo(TeamSection::class, 'team_section_id');
    }

    protected function photoUrl(): Attribute
    {
        return Attribute::make(
            get: function () {
                if (!$this->photo) {
                    return null;
                }
                if (str_starts_with($this->photo, 'http://') || str_starts_with($this->photo, 'https://')) {
                    return $this->photo;
                }
                $clean = ltrim($this->photo, '/');
                if (str_starts_with($clean, 'storage/') || str_starts_with($clean, 'images/')) {
                    return '/' . $clean;
                }
                if (file_exists(public_path('images/' . $clean))) {
                    return '/images/' . $clean;
                }
                return '/storage/' . $clean;
            }
        );
    }
}

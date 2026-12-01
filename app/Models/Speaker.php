<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Speaker extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name',
        'slug',
        'photo',
        'designation',
        'institution',
        'country',
        'bio',
        'talk_topic',
        'social_links',
        'category',
        'is_featured',
        'sort_order',
        'is_published',
    ];

    protected $casts = [
        'social_links' => 'array',
        'is_featured' => 'boolean',
        'is_published' => 'boolean',
        'sort_order' => 'integer',
    ];

    protected $appends = ['photo_url'];

    public function getPhotoUrlAttribute(): ?string
    {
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

    public function sessions(): BelongsToMany
    {
        return $this->belongsToMany(EventSession::class, 'event_session_speaker')
            ->withPivot('role')
            ->withTimestamps();
    }
}

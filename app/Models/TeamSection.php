<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TeamSection extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'subtitle',
        'description',
        'layout_type',
        'sort_order',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'sort_order' => 'integer',
    ];

    public function members(): HasMany
    {
        return $this->hasMany(TeamMember::class, 'team_section_id')->orderBy('sort_order');
    }

    public function activeMembers(): HasMany
    {
        return $this->hasMany(TeamMember::class, 'team_section_id')
            ->where('is_published', true)
            ->orderBy('sort_order');
    }
}

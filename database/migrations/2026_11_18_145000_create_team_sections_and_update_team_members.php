<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (!Schema::hasTable('team_sections')) {
            Schema::create('team_sections', function (Blueprint $table) {
                $table->id();
                $table->string('title');
                $table->string('subtitle')->nullable();
                $table->text('description')->nullable();
                $table->string('layout_type')->default('standard'); // directors, executive, grid, state_filter, social_media
                $table->integer('sort_order')->default(0);
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (Schema::hasTable('team_members')) {
            Schema::table('team_members', function (Blueprint $table) {
                if (!Schema::hasColumn('team_members', 'team_section_id')) {
                    $table->foreignId('team_section_id')->nullable()->after('id')->constrained('team_sections')->nullOnDelete();
                }
                if (!Schema::hasColumn('team_members', 'organization')) {
                    $table->string('organization')->nullable()->after('role');
                }
                if (!Schema::hasColumn('team_members', 'state_region')) {
                    $table->string('state_region')->nullable()->after('organization');
                }
                if (!Schema::hasColumn('team_members', 'phone')) {
                    $table->string('phone')->nullable()->after('state_region');
                }
                if (!Schema::hasColumn('team_members', 'email')) {
                    $table->string('email')->nullable()->after('phone');
                }
                if (!Schema::hasColumn('team_members', 'social_link')) {
                    $table->string('social_link')->nullable()->after('email');
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('team_members')) {
            Schema::table('team_members', function (Blueprint $table) {
                $columns = ['team_section_id', 'organization', 'state_region', 'phone', 'email', 'social_link'];
                foreach ($columns as $column) {
                    if (Schema::hasColumn('team_members', $column)) {
                        $table->dropColumn($column);
                    }
                }
            });
        }

        Schema::dropIfExists('team_sections');
    }
};

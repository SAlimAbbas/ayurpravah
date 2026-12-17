<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('registrations', function (Blueprint $table) {
            if (!Schema::hasColumn('registrations', 'alternate_phone')) {
                $table->string('alternate_phone', 30)->nullable()->after('phone');
            }
            if (!Schema::hasColumn('registrations', 'qualification')) {
                $table->string('qualification', 150)->nullable()->after('designation');
            }
            if (!Schema::hasColumn('registrations', 'batch')) {
                $table->string('batch', 100)->nullable()->after('organisation_college');
            }
            if (!Schema::hasColumn('registrations', 'interested_in')) {
                $table->json('interested_in')->nullable()->after('dietary_special_needs');
            }
        });
    }

    public function down(): void
    {
        Schema::table('registrations', function (Blueprint $table) {
            foreach (['alternate_phone', 'qualification', 'batch', 'interested_in'] as $col) {
                if (Schema::hasColumn('registrations', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};

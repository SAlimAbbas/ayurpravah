<?php

namespace Tests\Feature;

use App\Enums\CheckInResult;
use App\Enums\RegistrationStatus;
use App\Filament\Resources\CheckInResource;
use App\Filament\Widgets\BookingPerformanceChart;
use App\Filament\Widgets\PassAndCheckInHistogramChart;
use App\Filament\Widgets\RecentBookingsTableWidget;
use App\Filament\Widgets\StatsOverviewWidget;
use App\Models\CheckIn;
use App\Models\Registration;
use App\Models\TicketTier;
use App\Models\User;
use App\Services\TicketService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Livewire\Livewire;
use Tests\TestCase;

class AdminAnalyticsAndCheckInAuditTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_admin_dashboard_and_widgets_render_with_charts_histogram_and_links(): void
    {
        $admin = User::where('email', 'admin@ayurpravah.org')->firstOrFail();
        $tier = TicketTier::firstOrFail();

        $reg = Registration::create([
            'uuid' => (string) Str::uuid(),
            'reference' => 'AP27-DASH01',
            'type' => 'delegate',
            'tier_id' => $tier->id,
            'status' => RegistrationStatus::PAID,
            'title' => 'Dr.',
            'full_name' => 'Dashboard Delegate',
            'email' => 'dash@example.com',
            'phone' => '+919800000001',
            'subtotal' => 190000,
            'total' => 190000,
            'currency' => 'INR',
        ]);
        app(TicketService::class)->issueTicket($reg);

        $this->actingAs($admin);

        Livewire::test(StatsOverviewWidget::class)
            ->assertSee('Confirmed Delegates')
            ->assertSee('Gross Delegate Revenue')
            ->assertSee('Exhibitor Pipeline')
            ->assertSee("Today's Gate Check-ins");

        Livewire::test(BookingPerformanceChart::class)
            ->assertSee('Booking Performance')
            ->set('filter', '7')
            ->assertOk();

        Livewire::test(PassAndCheckInHistogramChart::class)
            ->assertSee('Pass & Check-in Histogram')
            ->set('filter', 'tiers')
            ->assertOk()
            ->set('filter', 'staff_scans')
            ->assertOk();

        Livewire::test(RecentBookingsTableWidget::class)
            ->assertSee('AP27-DASH01')
            ->assertSee('Dashboard Delegate');
    }

    public function test_checkin_scanner_requires_authorized_staff_and_tracks_scan_counts_per_staff(): void
    {
        $tier = TicketTier::firstOrFail();
        $reg = Registration::create([
            'uuid' => (string) Str::uuid(),
            'reference' => 'AP27-AUDIT1',
            'type' => 'delegate',
            'tier_id' => $tier->id,
            'status' => RegistrationStatus::PAID,
            'title' => 'Dr.',
            'full_name' => 'Gate Audit Attendee',
            'email' => 'audit@example.com',
            'phone' => '+919800000002',
            'total' => 190000,
            'currency' => 'INR',
        ]);
        $ticket = app(TicketService::class)->issueTicket($reg);

        // 1. Unauthenticated scan must be rejected (401)
        $this->postJson('/checkin/scan', [
            'qr_code' => $ticket->qr_payload,
        ])->assertStatus(401);

        // 2. Unauthorized role (Content Editor) must be blocked (403)
        $editor = User::where('email', 'editor@ayurpravah.org')->firstOrFail();
        $this->actingAs($editor)
            ->postJson('/checkin/scan', ['qr_code' => $ticket->qr_payload])
            ->assertStatus(403);

        // 3. Check-in Staff signs in via /checkin/login and scans QR (Scan #1 -> OK)
        $staff = User::where('email', 'checkin@ayurpravah.org')->firstOrFail();
        $this->actingAs($staff);

        $first = $this->postJson('/checkin/scan', [
            'qr_code' => $ticket->qr_payload,
            'gate_hall' => 'Main Gate',
            'device' => 'Gate Tablet 1',
        ]);
        $first->assertStatus(200)
            ->assertJson([
                'result' => CheckInResult::OK->value,
                'scan_count' => 1,
                'scanned_by' => $staff->name,
            ]);

        // 4. Super Admin also scans same QR (Scan #2 -> DUPLICATE, attributed to Admin)
        $admin = User::where('email', 'admin@ayurpravah.org')->firstOrFail();
        $this->actingAs($admin);

        $second = $this->postJson('/checkin/scan', [
            'qr_code' => $ticket->qr_payload,
            'gate_hall' => 'VIP Lounge',
            'device' => 'Admin Phone',
        ]);
        $second->assertStatus(200)
            ->assertJson([
                'result' => CheckInResult::DUPLICATE->value,
                'scan_count' => 2,
                'scanned_by' => $admin->name,
            ]);

        $this->assertEquals(2, CheckIn::where('ticket_id', $ticket->id)->count());
        $this->assertEquals(1, $staff->checkIns()->count());
        $this->assertEquals(1, $admin->checkIns()->count());

        // 5. Admin Check-in Audit page lists both scans with staff attribution
        $this->get(CheckInResource::getUrl('index'))
            ->assertStatus(200)
            ->assertSee('AP27-AUDIT1')
            ->assertSee($staff->name)
            ->assertSee($admin->name);
    }
}

<?php

namespace Tests\Feature;

use App\Enums\CheckInResult;
use App\Enums\PaymentStatus;
use App\Enums\RegistrationStatus;
use App\Enums\TicketStatus;
use App\Models\Coupon;
use App\Models\Payment;
use App\Models\Registration;
use App\Models\Ticket;
use App\Models\TicketTier;
use App\Services\CheckInService;
use App\Services\PaymentGateway\PaymentGatewayInterface;
use App\Services\PaymentGateway\RazorpayGateway;
use App\Services\TicketService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Mockery;
use Razorpay\Api\Errors\Error as RazorpayError;
use RuntimeException;
use Tests\TestCase;

class RazorpayCheckoutTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_seeded_tiers_match_registration_fee_schedule_and_exclude_tbc(): void
    {
        $this->assertDatabaseMissing('ticket_tiers', ['price' => 0]);

        $this->assertDatabaseHas('ticket_tiers', [
            'name' => 'UG Scholars & Interns — Early Bird (Till 25th Jan 2027)',
            'price' => 190000,
            'currency' => 'INR',
            'is_active' => true,
        ]);

        $this->assertDatabaseHas('ticket_tiers', [
            'name' => 'PG / PhD Scholars & Practitioners — Regular (Till 25th Mar 2027)',
            'price' => 250000,
            'currency' => 'INR',
            'is_active' => true,
        ]);

        $this->assertDatabaseHas('ticket_tiers', [
            'name' => 'International Delegates — Early Bird (Till 25th Jan 2027)',
            'price' => 4000,
            'currency' => 'USD',
            'is_active' => true,
        ]);

        $this->assertDatabaseHas('ticket_tiers', [
            'name' => 'Spot Registration (On-Site Delegate Pass)',
            'price' => 450000,
            'currency' => 'INR',
            'is_active' => true,
        ]);
    }

    public function test_create_order_rejects_amount_below_minimum_100_paise(): void
    {
        $this->postJson('/api/create-order', [
            'amount' => 99,
            'currency' => 'INR',
            'receipt' => 'rcpt_invalid',
        ])->assertStatus(400);

        $this->postJson('/api/create-order', [
            'currency' => 'INR',
        ])->assertStatus(400);
    }

    public function test_create_order_maps_razorpay_auth_401_error(): void
    {
        $authMock = Mockery::mock(PaymentGatewayInterface::class);
        $authMock->shouldReceive('createRawOrder')
            ->once()
            ->andThrow(new RazorpayError('Authentication failed', 'BAD_REQUEST_ERROR', 401));
        $this->app->instance(PaymentGatewayInterface::class, $authMock);

        $this->postJson('/api/create-order', [
            'amount' => 190000,
            'currency' => 'INR',
            'receipt' => 'rcpt_auth_fail',
        ])->assertStatus(401);
    }

    public function test_create_order_maps_razorpay_api_500_error(): void
    {
        $serverMock = Mockery::mock(PaymentGatewayInterface::class);
        $serverMock->shouldReceive('createRawOrder')
            ->once()
            ->andThrow(new RazorpayError('Gateway timeout', 'SERVER_ERROR', 500));
        $this->app->instance(PaymentGatewayInterface::class, $serverMock);

        $this->postJson('/api/create-order', [
            'amount' => 190000,
            'currency' => 'INR',
            'receipt' => 'rcpt_api_fail',
        ])->assertStatus(500);
    }

    public function test_create_order_creates_pending_registration_without_ticket_or_qr_before_payment(): void
    {
        $tier = TicketTier::where('price', 190000)->firstOrFail();

        $gateway = Mockery::mock(PaymentGatewayInterface::class);
        $gateway->shouldReceive('createOrder')
            ->once()
            ->andReturn([
                'order_id' => 'order_test_pending_001',
                'amount' => 190000,
                'currency' => 'INR',
                'key_id' => config('services.razorpay.key'),
            ]);
        $this->app->instance(PaymentGatewayInterface::class, $gateway);

        $response = $this->postJson('/api/create-order', [
            'tier_id' => $tier->id,
            'title' => 'Dr.',
            'full_name' => 'Aarav Verma',
            'email' => 'aarav.verma@example.com',
            'phone' => '+919876543210',
            'alternate_phone' => '+919876543219',
            'gender' => 'Male',
            'designation' => 'Vaidya/Doctor',
            'qualification' => 'BAMS, MD (Ay.)',
            'organisation_college' => 'All India Institute of Ayurveda',
            'batch' => '2019',
            'city' => 'New Delhi',
            'state' => 'Delhi',
            'country' => 'India',
            'interested_in' => ['Conference', 'Vaidya Gurukulam (Workshops)'],
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'requires_payment' => true,
                'order_id' => 'order_test_pending_001',
                'amount' => 190000,
                'currency' => 'INR',
            ])
            ->assertJsonMissing(['ticket_code'])
            ->assertJsonMissing(['qr_svg']);

        $registration = Registration::where('email', 'aarav.verma@example.com')->firstOrFail();
        $this->assertEquals(RegistrationStatus::PENDING, $registration->status);
        $this->assertEquals('+919876543219', $registration->alternate_phone);
        $this->assertEquals('Male', $registration->gender);
        $this->assertEquals('BAMS, MD (Ay.)', $registration->qualification);
        $this->assertEquals('2019', $registration->batch);
        $this->assertEquals(['Conference', 'Vaidya Gurukulam (Workshops)'], $registration->interested_in);
        $this->assertNull($registration->ticket);
        $this->assertDatabaseCount('tickets', 0);

        $tier->refresh();
        $this->assertEquals(0, $tier->sold_count);

        $payment = Payment::where('gateway_order_id', 'order_test_pending_001')->firstOrFail();
        $this->assertEquals(PaymentStatus::CREATED, $payment->status);
        $this->assertFalse($payment->signature_verified);
    }

    public function test_100_percent_coupon_cannot_bypass_payment_to_issue_ticket(): void
    {
        $tier = TicketTier::where('price', 190000)->firstOrFail();
        Coupon::create([
            'code' => 'FREE100',
            'discount_type' => 'percent',
            'value' => 100,
            'usage_limit' => 10,
            'is_active' => true,
        ]);

        $response = $this->postJson('/api/create-order', [
            'tier_id' => $tier->id,
            'title' => 'Dr.',
            'full_name' => 'Bypass Attempt',
            'email' => 'bypass@example.com',
            'phone' => '+919876500001',
            'coupon_code' => 'FREE100',
        ]);

        $response->assertStatus(400);
        $this->assertDatabaseCount('tickets', 0);
        $this->assertDatabaseMissing('registrations', [
            'email' => 'bypass@example.com',
            'status' => RegistrationStatus::PAID->value,
        ]);
    }

    public function test_ticket_service_refuses_to_issue_ticket_for_unpaid_registration(): void
    {
        $tier = TicketTier::firstOrFail();
        $registration = Registration::create([
            'uuid' => '11111111-1111-1111-1111-111111111111',
            'reference' => 'AP27-UNPAID',
            'type' => 'delegate',
            'tier_id' => $tier->id,
            'status' => RegistrationStatus::PENDING,
            'title' => 'Dr.',
            'full_name' => 'Unpaid Delegate',
            'email' => 'unpaid@example.com',
            'phone' => '+919999999999',
            'total' => 190000,
            'currency' => 'INR',
        ]);

        $this->expectException(RuntimeException::class);
        app(TicketService::class)->issueTicket($registration);
    }

    public function test_verify_payment_rejects_missing_fields_and_signature_mismatch_without_issuing_ticket(): void
    {
        $tier = TicketTier::where('price', 190000)->firstOrFail();

        $registration = Registration::create([
            'uuid' => '22222222-2222-2222-2222-222222222222',
            'reference' => 'AP27-MISMATCH',
            'type' => 'delegate',
            'tier_id' => $tier->id,
            'status' => RegistrationStatus::PENDING,
            'title' => 'Dr.',
            'full_name' => 'Tamper Check',
            'email' => 'tamper@example.com',
            'phone' => '+919888888888',
            'total' => 190000,
            'currency' => 'INR',
        ]);

        Payment::create([
            'registration_id' => $registration->id,
            'gateway' => 'razorpay',
            'gateway_order_id' => 'order_tamper_001',
            'amount' => 190000,
            'currency' => 'INR',
            'status' => PaymentStatus::CREATED,
        ]);

        // Missing fields -> 400
        $this->postJson('/api/verify-payment', [
            'razorpay_order_id' => 'order_tamper_001',
        ])->assertStatus(400);

        // Signature mismatch -> 400 and NOT marked paid
        $this->postJson('/api/verify-payment', [
            'razorpay_order_id' => 'order_tamper_001',
            'razorpay_payment_id' => 'pay_tamper_001',
            'razorpay_signature' => 'invalid_forged_signature',
        ])->assertStatus(400)
            ->assertJson(['verified' => false]);

        $registration->refresh();
        $this->assertEquals(RegistrationStatus::PENDING, $registration->status);
        $this->assertNull($registration->ticket);
        $this->assertDatabaseCount('tickets', 0);
    }

    public function test_verify_payment_succeeds_with_valid_hmac_signature_and_issues_unique_id_and_qr(): void
    {
        $testSecret = 'unit_test_razorpay_secret_123';
        config()->set('services.razorpay.secret', $testSecret);
        $this->app->forgetInstance(RazorpayGateway::class);
        $this->app->forgetInstance(PaymentGatewayInterface::class);

        $tier = TicketTier::where('price', 190000)->firstOrFail();

        $registration = Registration::create([
            'uuid' => '33333333-3333-3333-3333-333333333333',
            'reference' => 'AP27-VERIFIED',
            'type' => 'delegate',
            'tier_id' => $tier->id,
            'status' => RegistrationStatus::PENDING,
            'title' => 'Dr.',
            'full_name' => 'Verified Delegate',
            'email' => 'verified@example.com',
            'phone' => '+919777777777',
            'subtotal' => 190000,
            'total' => 190000,
            'currency' => 'INR',
        ]);

        Payment::create([
            'registration_id' => $registration->id,
            'gateway' => 'razorpay',
            'gateway_order_id' => 'order_valid_001',
            'amount' => 190000,
            'currency' => 'INR',
            'status' => PaymentStatus::CREATED,
        ]);

        $orderId = 'order_valid_001';
        $paymentId = 'pay_valid_001';
        $validSignature = hash_hmac('sha256', "{$orderId}|{$paymentId}", $testSecret);

        $response = $this->postJson('/api/verify-payment', [
            'razorpay_order_id' => $orderId,
            'razorpay_payment_id' => $paymentId,
            'razorpay_signature' => $validSignature,
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'verified' => true,
                'order_id' => $orderId,
                'payment_id' => $paymentId,
                'reference' => 'AP27-VERIFIED',
                'status' => RegistrationStatus::PAID->value,
            ])
            ->assertJsonStructure([
                'ticket_code',
                'qr_payload',
                'qr_svg',
                'ticket_url',
                'pdf_url',
            ]);

        $registration->refresh();
        $tier->refresh();

        $this->assertEquals(RegistrationStatus::PAID, $registration->status);
        $this->assertEquals(1, $tier->sold_count);
        $this->assertNotNull($registration->ticket);
        $this->assertEquals(TicketStatus::ACTIVE, $registration->ticket->status);
        $this->assertStringStartsWith('data:image/svg+xml;base64,', $response->json('qr_svg'));

        // Verify unique ticket QR works in on-site check-in scanner
        $scan = app(CheckInService::class)->processScan($registration->ticket->qr_payload);
        $this->assertEquals(CheckInResult::OK->value, $scan['result']);

        // Idempotent re-verification does not issue a second ticket or increment sold_count again
        $reVerify = $this->postJson('/api/verify-payment', [
            'razorpay_order_id' => $orderId,
            'razorpay_payment_id' => $paymentId,
            'razorpay_signature' => $validSignature,
        ]);
        $reVerify->assertStatus(200);
        $this->assertEquals($registration->ticket->ticket_code, $reVerify->json('ticket_code'));
        $this->assertEquals(1, $tier->fresh()->sold_count);
        $this->assertEquals(1, Ticket::count());
    }

    public function test_payment_failed_endpoint_marks_failed_without_issuing_ticket(): void
    {
        $tier = TicketTier::firstOrFail();

        $registration = Registration::create([
            'uuid' => '44444444-4444-4444-4444-444444444444',
            'reference' => 'AP27-FAILED01',
            'type' => 'delegate',
            'tier_id' => $tier->id,
            'status' => RegistrationStatus::PENDING,
            'title' => 'Dr.',
            'full_name' => 'Failed Payment',
            'email' => 'failed@example.com',
            'phone' => '+919666666666',
            'total' => 190000,
            'currency' => 'INR',
        ]);

        Payment::create([
            'registration_id' => $registration->id,
            'gateway' => 'razorpay',
            'gateway_order_id' => 'order_fail_001',
            'amount' => 190000,
            'currency' => 'INR',
            'status' => PaymentStatus::CREATED,
        ]);

        $this->postJson('/api/payment-failed', [
            'razorpay_order_id' => 'order_fail_001',
            'error' => ['description' => 'Payment declined by bank'],
        ])->assertStatus(200);

        $registration->refresh();
        $this->assertEquals(RegistrationStatus::FAILED, $registration->status);
        $this->assertNull($registration->ticket);
        $this->assertDatabaseHas('payments', [
            'gateway_order_id' => 'order_fail_001',
            'status' => PaymentStatus::FAILED->value,
        ]);
    }
}

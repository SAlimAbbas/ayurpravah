<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Services\PaymentGateway\PaymentGatewayInterface;
use App\Services\RegistrationService;
use App\Services\TicketService;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use InvalidArgumentException;
use Razorpay\Api\Errors\Error as RazorpayError;

class RazorpayCheckoutController extends Controller
{
    public function __construct(
        protected PaymentGatewayInterface $gateway,
        protected RegistrationService $registrationService,
        protected TicketService $ticketService
    ) {}

    /**
     * Create a Razorpay Order for delegate registration or direct amount payload.
     */
    public function createOrder(Request $request): JsonResponse
    {
        $isRegistrationCheckout = $request->hasAny(['tier_id', 'full_name', 'email']);

        if ($isRegistrationCheckout) {
            $validator = Validator::make($request->all(), [
                'tier_id' => 'required|integer|exists:ticket_tiers,id',
                'title' => 'required|string|max:20',
                'full_name' => 'required|string|max:255',
                'email' => 'required|email|max:255',
                'phone' => 'required|string|max:30',
                'alternate_phone' => 'nullable|string|max:30',
                'gender' => 'nullable|string|max:30',
                'designation' => 'nullable|string|max:255',
                'qualification' => 'nullable|string|max:150',
                'organisation_college' => 'nullable|string|max:255',
                'batch' => 'nullable|string|max:100',
                'city' => 'nullable|string|max:100',
                'state' => 'nullable|string|max:100',
                'country' => 'nullable|string|max:100',
                'interested_in' => 'nullable|array',
                'interested_in.*' => 'string|max:100',
                'registration_council_no' => 'nullable|string|max:100',
                'gstin' => 'nullable|string|max:30',
                'coupon_code' => 'nullable|string|max:50',
                'uuid' => 'nullable|string|uuid',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'error' => $validator->errors()->first(),
                    'errors' => $validator->errors(),
                ], 400);
            }

            try {
                $registration = $this->registrationService->createOrUpdateDraft(
                    $validator->validated(),
                    $request->input('uuid')
                );
                $checkout = $this->registrationService->initiateCheckout($registration);

                return response()->json($checkout, 200);
            } catch (InvalidArgumentException $e) {
                return response()->json(['error' => $e->getMessage()], 400);
            } catch (RazorpayError $e) {
                $status = $e->getHttpStatusCode() === 401 ? 401 : 500;

                return response()->json(['error' => $e->getMessage()], $status);
            } catch (Exception $e) {
                $status = str_contains(strtolower($e->getMessage()), 'unavailable')
                    || str_contains(strtolower($e->getMessage()), 'quota')
                    || str_contains(strtolower($e->getMessage()), 'already been paid')
                    ? 422
                    : 500;

                return response()->json(['error' => $e->getMessage()], $status);
            }
        }

        // Direct /api/create-order contract: { amount (paise >= 100), currency, receipt }
        $validator = Validator::make($request->all(), [
            'amount' => 'required|integer|min:100',
            'currency' => 'nullable|string|size:3',
            'receipt' => 'nullable|string|max:40',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 400);
        }

        $validated = $validator->validated();

        try {
            $order = $this->gateway->createRawOrder(
                (int) $validated['amount'],
                strtoupper($validated['currency'] ?? 'INR'),
                (string) ($validated['receipt'] ?? '')
            );

            return response()->json([
                'order_id' => $order['order_id'],
                'amount' => $order['amount'],
                'currency' => $order['currency'],
                'key_id' => $order['key_id'],
            ], 200);
        } catch (InvalidArgumentException $e) {
            return response()->json(['error' => $e->getMessage()], 400);
        } catch (RazorpayError $e) {
            $status = $e->getHttpStatusCode() === 401 ? 401 : 500;

            return response()->json(['error' => $e->getMessage()], $status);
        } catch (Exception $e) {
            return response()->json(['error' => 'Failed to create Razorpay order: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Verify Razorpay HMAC-SHA256 payment signature and issue unique ticket ID + QR code after payment.
     */
    public function verifyPayment(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'razorpay_order_id' => 'required|string',
            'razorpay_payment_id' => 'required|string',
            'razorpay_signature' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'verified' => false,
                'error' => 'Missing required payment verification fields.',
                'errors' => $validator->errors(),
            ], 400);
        }

        $orderId = (string) $request->input('razorpay_order_id');
        $paymentId = (string) $request->input('razorpay_payment_id');
        $signature = (string) $request->input('razorpay_signature');

        $isValid = $this->gateway->verifySignature([
            'order_id' => $orderId,
            'payment_id' => $paymentId,
        ], $signature);

        if (!$isValid) {
            return response()->json([
                'success' => false,
                'verified' => false,
                'error' => 'Invalid payment signature. Registration was not marked as paid.',
            ], 400);
        }

        $hasPaymentRecord = Payment::where('gateway_order_id', $orderId)->exists();
        if (!$hasPaymentRecord) {
            return response()->json([
                'success' => true,
                'verified' => true,
                'order_id' => $orderId,
                'payment_id' => $paymentId,
            ], 200);
        }

        $registration = $this->registrationService->handlePaymentCaptured(
            $orderId,
            $paymentId,
            $request->all()
        );

        $ticket = $registration->ticket;
        $qrSvg = $ticket ? $this->ticketService->getQrDataUri($ticket, 220) : null;

        return response()->json([
            'success' => true,
            'verified' => true,
            'order_id' => $orderId,
            'payment_id' => $paymentId,
            'registration_uuid' => $registration->uuid,
            'uuid' => $registration->uuid,
            'reference' => $registration->reference,
            'status' => $registration->status->value,
            'name' => $registration->title . ' ' . $registration->full_name,
            'tier' => $registration->tier?->name,
            'amount' => $registration->total,
            'currency' => $registration->currency,
            'ticket_code' => $ticket?->ticket_code,
            'qr_payload' => $ticket?->qr_payload,
            'qr_svg' => $qrSvg,
            'ticket_url' => $ticket ? route('ticket.view', $ticket->ticket_code) : null,
            'pdf_url' => $ticket?->pdf_path
                ? "/storage/{$ticket->pdf_path}"
                : ($ticket ? route('ticket.view', $ticket->ticket_code) : null),
        ], 200);
    }

    /**
     * Record Razorpay checkout payment.failed event without issuing ticket/QR.
     */
    public function paymentFailed(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'razorpay_order_id' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'error' => $validator->errors()->first(),
            ], 400);
        }

        $this->registrationService->handlePaymentFailed(
            (string) $request->input('razorpay_order_id'),
            $request->all()
        );

        return response()->json([
            'success' => true,
            'status' => 'failed',
        ], 200);
    }
}

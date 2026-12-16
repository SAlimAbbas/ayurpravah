<?php

namespace App\Services\PaymentGateway;

use App\Models\Payment;
use App\Models\Registration;
use Exception;
use Illuminate\Support\Facades\Log;
use InvalidArgumentException;
use Razorpay\Api\Api;
use Razorpay\Api\Errors\Error as RazorpayError;

class RazorpayGateway implements PaymentGatewayInterface
{
    protected ?Api $api = null;
    protected string $keyId;
    protected string $keySecret;
    protected string $webhookSecret;

    public function __construct()
    {
        $this->keyId = (string) (config('services.razorpay.key') ?? '');
        $this->keySecret = (string) (config('services.razorpay.secret') ?? '');
        $this->webhookSecret = (string) (config('services.razorpay.webhook_secret') ?? '');

        if ($this->hasValidCredentials()) {
            $this->api = new Api($this->keyId, $this->keySecret);
        }
    }

    public function hasValidCredentials(): bool
    {
        return $this->keyId !== ''
            && $this->keySecret !== ''
            && $this->keyId !== 'rzp_test_placeholder'
            && $this->keySecret !== 'rzp_secret_placeholder';
    }

    public function createRawOrder(int $amountPaise, string $currency = 'INR', string $receipt = '', array $notes = []): array
    {
        if ($amountPaise < 100) {
            throw new InvalidArgumentException('Minimum order amount is 100 paise.', 400);
        }

        if (!$this->api) {
            throw new RazorpayError(
                'Razorpay authentication credentials are not configured.',
                'AUTHENTICATION_ERROR',
                401
            );
        }

        $orderData = [
            'receipt' => $receipt !== '' ? $receipt : ('rcpt_' . bin2hex(random_bytes(6))),
            'amount' => $amountPaise,
            'currency' => strtoupper($currency ?: 'INR'),
        ];

        if (!empty($notes)) {
            $orderData['notes'] = $notes;
        }

        try {
            $razorpayOrder = $this->api->order->create($orderData);

            return [
                'order_id' => $razorpayOrder['id'],
                'amount' => (int) $razorpayOrder['amount'],
                'currency' => $razorpayOrder['currency'],
                'key_id' => $this->keyId,
            ];
        } catch (RazorpayError $e) {
            Log::error('Razorpay Order Creation Failed: ' . $e->getMessage(), [
                'status' => $e->getHttpStatusCode(),
                'receipt' => $orderData['receipt'],
            ]);
            throw $e;
        } catch (Exception $e) {
            Log::error('Razorpay Order Creation Failed: ' . $e->getMessage(), [
                'receipt' => $orderData['receipt'],
            ]);
            throw $e;
        }
    }

    public function createOrder(Registration $registration): array
    {
        return $this->createRawOrder(
            (int) $registration->total,
            (string) ($registration->currency ?? 'INR'),
            (string) $registration->reference,
            [
                'registration_uuid' => $registration->uuid,
                'email' => $registration->email,
                'tier' => $registration->tier?->name ?? 'Delegate Pass',
            ]
        );
    }

    public function verifySignature(array $payload, string $signature): bool
    {
        $orderId = (string) ($payload['order_id'] ?? $payload['razorpay_order_id'] ?? '');
        $paymentId = (string) ($payload['payment_id'] ?? $payload['razorpay_payment_id'] ?? '');

        if ($orderId === '' || $paymentId === '' || $signature === '' || $this->keySecret === '') {
            return false;
        }

        $expectedSignature = hash_hmac('sha256', $orderId . '|' . $paymentId, $this->keySecret);
        $valid = hash_equals($expectedSignature, $signature);

        if (!$valid) {
            Log::warning('Razorpay signature verification failed.', [
                'order_id' => $orderId,
                'payment_id' => $paymentId,
            ]);
        }

        return $valid;
    }

    public function verifyWebhookSignature(string $rawBody, string $signature, string $secret): bool
    {
        $expectedSignature = hash_hmac('sha256', $rawBody, $secret);
        return hash_equals($expectedSignature, $signature);
    }

    public function refund(Payment $payment, ?int $amountPaise = null, string $reason = 'Requested by admin'): array
    {
        $refundAmount = $amountPaise ?? $payment->amount;

        if ($this->api && $payment->gateway_payment_id) {
            try {
                $paymentObj = $this->api->payment->fetch($payment->gateway_payment_id);
                $refund = $paymentObj->refund([
                    'amount' => $refundAmount,
                    'notes' => ['reason' => $reason],
                ]);

                return [
                    'success' => true,
                    'refund_id' => $refund['id'],
                    'amount' => $refund['amount'],
                ];
            } catch (Exception $e) {
                Log::error('Razorpay Refund Failed: ' . $e->getMessage());
                return ['success' => false, 'error' => $e->getMessage()];
            }
        }

        return [
            'success' => true,
            'refund_id' => 'rfnd_mock_' . bin2hex(random_bytes(6)),
            'amount' => $refundAmount,
        ];
    }
}

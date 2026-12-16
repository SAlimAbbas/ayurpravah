export function getCurrencySymbol(currency = "INR") {
    return String(currency || "INR").toUpperCase() === "USD" ? "$" : "₹";
}

export function formatAmount(
    minorUnits,
    currency = "INR",
    showDecimals = true,
) {
    const symbol = getCurrencySymbol(currency);
    const value = Number(minorUnits || 0) / 100;
    return `${symbol}${value.toLocaleString("en-IN", {
        minimumFractionDigits: showDecimals ? 2 : 0,
        maximumFractionDigits: showDecimals ? 2 : 0,
    })}`;
}

export async function runRazorpayRegistrationCheckout({
    payload,
    tier,
    onStatusChange,
    onVerified,
    onError,
    onDismiss,
}) {
    onStatusChange?.("Creating payment order...");

    const orderRes = await fetch("/api/create-order", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: JSON.stringify(payload),
    });

    const orderData = await orderRes.json();

    if (!orderRes.ok) {
        onError(
            orderData.error ||
                "Unable to initiate payment order. Please check your details.",
        );
        return;
    }

    const razorpayKey =
        orderData.key_id || import.meta.env.VITE_RAZORPAY_KEY_ID || "";

    if (!orderData.order_id || !razorpayKey) {
        onError(
            "Payment gateway configuration is incomplete. Please contact support.",
        );
        return;
    }

    if (typeof window === "undefined" || !window.Razorpay) {
        onError(
            "Razorpay Checkout failed to load. Please refresh the page and try again.",
        );
        return;
    }

    let settled = false;

    const options = {
        key: razorpayKey,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "AYURPRAVAH 2027",
        description: `Delegate Pass - ${tier?.name || "Registration"}`,
        order_id: orderData.order_id,
        prefill: {
            name: `${payload.title} ${payload.full_name}`,
            email: payload.email,
            contact: payload.phone,
        },
        notes: {
            registration_uuid: orderData.registration_uuid || "",
            reference: orderData.reference || "",
        },
        theme: {
            color: "#164a08",
        },
        handler: async function (response) {
            settled = true;
            onStatusChange?.("Verifying payment & generating pass...");

            try {
                const verifyRes = await fetch("/api/verify-payment", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json",
                    },
                    body: JSON.stringify({
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_signature: response.razorpay_signature,
                    }),
                });

                const verifyData = await verifyRes.json();

                if (!verifyRes.ok || !verifyData.verified) {
                    onError(
                        verifyData.error ||
                            "Payment signature verification failed. Please contact support with your payment ID.",
                    );
                    return;
                }

                onVerified(verifyData);
            } catch (err) {
                onError(
                    "Network error while verifying payment. Please do not retry until checking with support.",
                );
            }
        },
        modal: {
            ondismiss: function () {
                if (!settled) {
                    onDismiss?.(
                        "Payment was cancelled before completion. No pass or QR code was generated.",
                    );
                }
            },
        },
    };

    const rzp = new window.Razorpay(options);

    rzp.on("payment.failed", async function (failedResponse) {
        settled = true;
        const failureMsg =
            failedResponse?.error?.description ||
            "Payment failed or was declined. Please try again.";

        try {
            await fetch("/api/payment-failed", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    razorpay_order_id: orderData.order_id,
                    error: failedResponse?.error || {},
                }),
            });
        } catch (e) {
            // Non-blocking audit log
        }

        onError(failureMsg);
    });

    rzp.open();
}

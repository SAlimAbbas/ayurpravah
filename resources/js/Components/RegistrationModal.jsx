import React, { useState, useEffect } from "react";
import {
    X,
    CheckCircle,
    ArrowRight,
    ShieldCheck,
    Loader2,
    AlertCircle,
    Download,
} from "lucide-react";
import confetti from "canvas-confetti";
import {
    formatAmount,
    runRazorpayRegistrationCheckout,
} from "../lib/razorpayCheckout";

export default function RegistrationModal({
    isOpen,
    onClose,
    preselectedTierId = null,
    tiers = [],
}) {
    const [step, setStep] = useState(1);
    const [tierList, setTierList] = useState(tiers);
    const [selectedTier, setSelectedTier] = useState(null);
    const [formData, setFormData] = useState({
        title: "Dr.",
        full_name: "",
        email: "",
        phone: "",
        designation: "",
        organisation_college: "",
        city: "",
        state: "",
        country: "India",
        registration_council_no: "",
        gstin: "",
        coupon_code: "",
    });

    const [couponInput, setCouponInput] = useState("");
    const [couponLoading, setCouponLoading] = useState(false);
    const [couponError, setCouponError] = useState(null);
    const [couponSuccess, setCouponSuccess] = useState(null);
    const [quote, setQuote] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [statusLabel, setStatusLabel] = useState("PROCEED TO PAYMENT");
    const [errorMsg, setErrorMsg] = useState(null);
    const [successResult, setSuccessResult] = useState(null);

    // Fetch tiers if not provided
    useEffect(() => {
        if (tiers && tiers.length > 0) {
            setTierList(tiers);
            if (preselectedTierId) {
                const found = tiers.find((t) => t.id === preselectedTierId);
                if (found) setSelectedTier(found);
            } else if (!selectedTier && tiers[0]) {
                setSelectedTier(tiers[0]);
            }
        } else if (isOpen) {
            fetch("/api/tiers")
                .then((r) => r.json())
                .then((data) => {
                    setTierList(data);
                    if (data && data.length > 0) {
                        setSelectedTier(data[0]);
                    }
                })
                .catch((err) => console.error("Error fetching tiers", err));
        }
    }, [isOpen, tiers, preselectedTierId]);

    // Update quote whenever selectedTier or coupon changes
    useEffect(() => {
        if (selectedTier) {
            fetchQuote(selectedTier.id, formData.coupon_code);
        }
    }, [selectedTier]);

    const fetchQuote = async (tierId, coupon) => {
        try {
            const res = await fetch("/api/pricing/quote", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    tier_id: tierId,
                    coupon_code: coupon || null,
                    quantity: 1,
                }),
            });
            const data = await res.json();
            if (res.ok) {
                setQuote(data);
                setErrorMsg(null);
            } else {
                setQuote(null);
                setErrorMsg(data.error || "Selected tier is currently unavailable.");
            }
        } catch (e) {
            console.error("Quote error", e);
        }
    };

    const handleApplyCoupon = async (e) => {
        e.preventDefault();
        if (!couponInput.trim()) return;

        setCouponLoading(true);
        setCouponError(null);
        setCouponSuccess(null);

        try {
            const res = await fetch("/api/pricing/quote", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    tier_id: selectedTier.id,
                    coupon_code: couponInput.trim(),
                    quantity: 1,
                }),
            });
            const data = await res.json();
            if (res.ok) {
                setQuote(data);
                setFormData((prev) => ({
                    ...prev,
                    coupon_code: couponInput.trim(),
                }));
                setCouponSuccess(
                    `Coupon applied! Discount: ${formatAmount(data.discount, data.currency)}`,
                );
            } else {
                setCouponError(data.error || "Invalid or expired coupon code.");
            }
        } catch (err) {
            setCouponError("Network error while validating coupon.");
        } finally {
            setCouponLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmitRegistration = async (e) => {
        e.preventDefault();
        if (!selectedTier) return;

        setErrorMsg(null);
        setSubmitting(true);
        setStatusLabel("CREATING PAYMENT ORDER...");

        const payload = {
            ...formData,
            tier_id: selectedTier.id,
        };

        try {
            await runRazorpayRegistrationCheckout({
                payload,
                tier: selectedTier,
                onStatusChange: (msg) => setStatusLabel(msg.toUpperCase()),
                onVerified: (verifyData) => {
                    triggerSuccess({
                        reference: verifyData.reference,
                        uuid: verifyData.uuid || verifyData.registration_uuid,
                        ticket_code: verifyData.ticket_code,
                        payment_id: verifyData.payment_id,
                        qr_svg: verifyData.qr_svg,
                        ticket_url: verifyData.ticket_url,
                        pdf_url: verifyData.pdf_url,
                        name:
                            verifyData.name ||
                            `${formData.title} ${formData.full_name}`,
                        tier: verifyData.tier || selectedTier.name,
                        amount: verifyData.amount,
                        currency: verifyData.currency || selectedTier.currency,
                    });
                },
                onError: (msg) => {
                    setErrorMsg(msg);
                    setSubmitting(false);
                    setStatusLabel("PROCEED TO PAYMENT");
                },
                onDismiss: (msg) => {
                    setErrorMsg(msg);
                    setSubmitting(false);
                    setStatusLabel("PROCEED TO PAYMENT");
                },
            });
        } catch (err) {
            setErrorMsg(
                "Network error while processing payment. Please try again.",
            );
            setSubmitting(false);
            setStatusLabel("PROCEED TO PAYMENT");
        }
    };

    const triggerSuccess = (result) => {
        setSubmitting(false);
        setSuccessResult(result);
        setStep(3);
        try {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
            });
        } catch (e) {
            // Confetti optional
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/65 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4 md:p-6">
            <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden border border-stone-200/60 relative animate-in fade-in zoom-in-95 duration-200 my-auto">
                {/* Header */}
                <div className="bg-gradient-to-r from-[#0e3005] to-[#164a08] text-white p-4 sm:p-6 flex items-center justify-between">
                    <div>
                        <div className="flex items-center space-x-2">
                            <span className="font-hindi text-base sm:text-lg text-[#DFC479]">
                                आयुर प्रवाह
                            </span>
                            <span className="font-heading text-lg sm:text-xl font-bold">
                                AYURPRAVAH 2027
                            </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#ECE7D6]/90 font-sans mt-0.5">
                            Official Delegate Registration & Pass Confirmation
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1.5 sm:p-2 rounded-full hover:bg-white/10 text-white transition cursor-pointer"
                        aria-label="Close modal"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Progress Indicators */}
                {step < 3 && (
                    <div className="bg-[#F7F5EC] px-4 sm:px-6 py-2.5 sm:py-3 border-b border-[#164a08]/10 flex items-center justify-between text-xs sm:text-sm font-sans">
                        <span
                            className={`font-semibold ${step === 1 ? "text-[#164a08]" : "text-stone-400"}`}
                        >
                            1. Select <span className="hidden sm:inline">Pass </span>Tier
                        </span>
                        <span className="text-stone-300">→</span>
                        <span
                            className={`font-semibold ${step === 2 ? "text-[#164a08]" : "text-stone-400"}`}
                        >
                            2. <span className="hidden sm:inline">Delegate </span>Details<span className="hidden sm:inline"> & Verification</span>
                        </span>
                    </div>
                )}

                {/* Body Content */}
                <div className="p-4 sm:p-6 md:p-8">
                    {errorMsg && (
                        <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-2 text-xs sm:text-sm text-red-700">
                            <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                            <span>{errorMsg}</span>
                        </div>
                    )}

                    {/* Step 1: Tier Selection */}
                    {step === 1 && (
                        <div className="space-y-4 sm:space-y-5">
                            <h3 className="font-heading text-sm sm:text-base font-bold text-[#164a08] uppercase tracking-wider">
                                Choose Delegate Category / Tier
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[360px] overflow-y-auto pr-0.5 sm:pr-1">
                                {tierList.map((tier) => {
                                    const isSelected =
                                        selectedTier?.id === tier.id;
                                    const isFreeOrTbc =
                                        tier.price === 0 || !tier.is_active;

                                    return (
                                        <div
                                            key={tier.id}
                                            onClick={() =>
                                                setSelectedTier(tier)
                                            }
                                            className={`p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border cursor-pointer transition-all ${
                                                isSelected
                                                    ? "border-[#164a08] bg-[#F7F5EC] ring-2 ring-[#164a08]/20 shadow-sm"
                                                    : "border-stone-200 hover:border-[#164a08]/40 bg-white"
                                            }`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0 flex-1">
                                                    <span className="text-[10px] sm:text-xs font-sans font-bold tracking-wider text-[#3e7405] uppercase block">
                                                        {tier.category}
                                                    </span>
                                                    <h4 className="font-heading text-sm sm:text-base font-bold text-[#164a08] leading-snug">
                                                        {tier.name}
                                                    </h4>
                                                </div>
                                                <div className="shrink-0">
                                                    {isFreeOrTbc ? (
                                                        <span className="inline-flex items-center text-[10px] sm:text-xs font-bold text-[#3e7405] bg-[#3e7405]/10 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full whitespace-nowrap">
                                                            {tier.price > 0
                                                                ? formatAmount(
                                                                      tier.price,
                                                                      tier.currency,
                                                                      false,
                                                                  )
                                                                : "Opening Soon"}
                                                        </span>
                                                    ) : (
                                                        <span className="text-sm sm:text-base font-heading font-extrabold text-[#164a08] whitespace-nowrap">
                                                            {formatAmount(
                                                                tier.price,
                                                                tier.currency,
                                                                false,
                                                            )}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {tier.inclusions && (
                                                <ul className="mt-2.5 space-y-1 text-xs text-[#503323]">
                                                    {tier.inclusions
                                                        .slice(0, 3)
                                                        .map((inc, i) => (
                                                            <li
                                                                key={i}
                                                                className="flex items-center space-x-1.5 min-w-0"
                                                            >
                                                                <CheckCircle className="w-3.5 h-3.5 text-[#164a08] shrink-0" />
                                                                <span className="truncate">
                                                                    {inc}
                                                                </span>
                                                            </li>
                                                        ))}
                                                </ul>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="pt-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-stone-200">
                                <div className="text-xs sm:text-sm text-[#3e7405] truncate">
                                    Selected:{" "}
                                    <strong className="text-[#164a08]">
                                        {selectedTier?.name || "None"}
                                    </strong>
                                </div>
                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                    <button
                                        type="button"
                                        disabled={!selectedTier || selectedTier.price < 100 || !selectedTier.is_active}
                                        onClick={() => setStep(2)}
                                        className="w-full sm:w-auto justify-center bg-[#164a08] text-white px-6 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-heading font-semibold tracking-wider flex items-center space-x-2 hover:bg-[#0e3005] disabled:bg-stone-300 disabled:text-stone-500 disabled:cursor-not-allowed cursor-pointer shrink-0 shadow-md transition"
                                    >
                                        <span className="whitespace-nowrap">
                                            CONTINUE TO DETAILS
                                        </span>
                                        <ArrowRight className="w-4 h-4 text-[#DFC479] shrink-0" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Delegate Profile Form & Payment Summary */}
                    {step === 2 && (
                        <form
                            onSubmit={handleSubmitRegistration}
                            className="space-y-4"
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                                <div>
                                    <label className="block text-sm font-sans font-semibold text-[#503323] mb-1.5">
                                        Title *
                                    </label>
                                    <select
                                        name="title"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        className="w-full text-sm border border-stone-300 rounded-xl p-2.5 focus:ring-2 focus:ring-[#164a08]/30 focus:border-[#164a08]"
                                        required
                                    >
                                        <option value="Dr.">Dr.</option>
                                        <option value="Prof.">Prof.</option>
                                        <option value="Vaidya">Vaidya</option>
                                        <option value="Mr.">Mr.</option>
                                        <option value="Ms.">Ms.</option>
                                    </select>
                                </div>

                                <div className="sm:col-span-3">
                                    <label className="block text-sm font-sans font-semibold text-[#503323] mb-1.5">
                                        Full Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="full_name"
                                        value={formData.full_name}
                                        onChange={handleInputChange}
                                        placeholder="e.g. Anand Sharma"
                                        className="w-full text-sm border border-stone-300 rounded-xl p-2.5 focus:ring-2 focus:ring-[#164a08]/30 focus:border-[#164a08]"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-sans font-semibold text-[#503323] mb-1.5">
                                        Email Address *
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        placeholder="doctor@hospital.org"
                                        className="w-full text-sm border border-stone-300 rounded-xl p-2.5 focus:ring-2 focus:ring-[#164a08]/30 focus:border-[#164a08]"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-sans font-semibold text-[#503323] mb-1.5">
                                        Phone / WhatsApp *
                                    </label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        placeholder="+91 98765 43210"
                                        className="w-full text-sm border border-stone-300 rounded-xl p-2.5 focus:ring-2 focus:ring-[#164a08]/30 focus:border-[#164a08]"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-sans font-semibold text-[#503323] mb-1.5">
                                        Designation / Specialization
                                    </label>
                                    <input
                                        type="text"
                                        name="designation"
                                        value={formData.designation}
                                        onChange={handleInputChange}
                                        placeholder="Ayurveda Consultant / PG Scholar"
                                        className="w-full text-sm border border-stone-300 rounded-xl p-2.5 focus:ring-2 focus:ring-[#164a08]/30 focus:border-[#164a08]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-sans font-semibold text-[#503323] mb-1.5">
                                        Organisation / College
                                    </label>
                                    <input
                                        type="text"
                                        name="organisation_college"
                                        value={formData.organisation_college}
                                        onChange={handleInputChange}
                                        placeholder="Hospital, University, or Clinic"
                                        className="w-full text-sm border border-stone-300 rounded-xl p-2.5 focus:ring-2 focus:ring-[#164a08]/30 focus:border-[#164a08]"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-sm font-sans font-semibold text-[#503323] mb-1.5">
                                        City
                                    </label>
                                    <input
                                        type="text"
                                        name="city"
                                        value={formData.city}
                                        onChange={handleInputChange}
                                        placeholder="City"
                                        className="w-full text-sm border border-stone-300 rounded-xl p-2.5 focus:ring-2 focus:ring-[#164a08]/30 focus:border-[#164a08]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-sans font-semibold text-[#503323] mb-1.5">
                                        State
                                    </label>
                                    <input
                                        type="text"
                                        name="state"
                                        value={formData.state}
                                        onChange={handleInputChange}
                                        placeholder="State"
                                        className="w-full text-sm border border-stone-300 rounded-xl p-2.5 focus:ring-2 focus:ring-[#164a08]/30 focus:border-[#164a08]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-sans font-semibold text-[#503323] mb-1.5">
                                        Ayurveda Board Reg No
                                    </label>
                                    <input
                                        type="text"
                                        name="registration_council_no"
                                        value={formData.registration_council_no}
                                        onChange={handleInputChange}
                                        placeholder="Board / Council No."
                                        className="w-full text-sm border border-stone-300 rounded-xl p-2.5 focus:ring-2 focus:ring-[#164a08]/30 focus:border-[#164a08]"
                                    />
                                </div>
                            </div>

                            {/* Coupon Code Section */}
                            <div className="bg-[#F7F5EC] p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border border-[#164a08]/15 mt-3">
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={couponInput}
                                        onChange={(e) =>
                                            setCouponInput(
                                                e.target.value.toUpperCase(),
                                            )
                                        }
                                        placeholder="PROMO / COUPON CODE"
                                        className="flex-1 min-w-0 text-xs sm:text-sm border border-stone-300 rounded-full px-3.5 sm:px-4 py-2 font-mono uppercase focus:ring-2 focus:ring-[#164a08]/30"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleApplyCoupon}
                                        disabled={
                                            couponLoading || !couponInput.trim()
                                        }
                                        className="bg-[#164a08] text-white px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-heading font-semibold hover:bg-[#0e3005] disabled:opacity-50 transition shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
                                    >
                                        {couponLoading ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            "APPLY"
                                        )}
                                    </button>
                                </div>
                                {couponSuccess && (
                                    <p className="text-xs sm:text-sm text-green-700 mt-2 font-medium">
                                        {couponSuccess}
                                    </p>
                                )}
                                {couponError && (
                                    <p className="text-xs sm:text-sm text-red-600 mt-2">
                                        {couponError}
                                    </p>
                                )}

                                {/* Dynamic Pricing Summary */}
                                {quote && (
                                    <div className="mt-3 pt-3 border-t border-[#164a08]/10 text-xs sm:text-sm space-y-1.5 font-sans">
                                        <div className="flex justify-between text-stone-600">
                                            <span>Base Registration:</span>
                                            <span>
                                                {formatAmount(
                                                    quote.subtotal,
                                                    quote.currency,
                                                )}
                                            </span>
                                        </div>
                                        {quote.discount > 0 && (
                                            <div className="flex justify-between text-green-700 font-medium">
                                                <span>Coupon Discount:</span>
                                                <span>
                                                    -{formatAmount(
                                                        quote.discount,
                                                        quote.currency,
                                                    )}
                                                </span>
                                            </div>
                                        )}
                                        {quote.tax > 0 && (
                                            <div className="flex justify-between text-stone-600">
                                                <span>
                                                    GST ({quote.gst_percent || 18}%):
                                                </span>
                                                <span>
                                                    {formatAmount(
                                                        quote.tax,
                                                        quote.currency,
                                                    )}
                                                </span>
                                            </div>
                                        )}
                                        <div className="flex justify-between font-heading font-bold text-sm sm:text-base text-[#164a08] pt-2 border-t border-[#164a08]/10">
                                            <span>Payable Total:</span>
                                            <span>
                                                {formatAmount(
                                                    quote.total,
                                                    quote.currency,
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="pt-2 flex items-center justify-center space-x-2 text-[11px] sm:text-xs text-[#3e7405] font-sans font-medium">
                                <ShieldCheck className="w-4 h-4 shrink-0 text-[#164a08]" />
                                <span>
                                    Secured by Razorpay — Unique Pass ID & QR code are generated immediately after verified payment.
                                </span>
                            </div>

                            <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    disabled={submitting}
                                    className="text-xs sm:text-sm text-stone-500 hover:text-[#164a08] font-medium py-2 text-center cursor-pointer disabled:opacity-50"
                                >
                                    ← Back to Tiers
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting || !quote || quote.total < 100}
                                    className="w-full sm:w-auto justify-center bg-[#164a08] text-white px-6 sm:px-7 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-heading font-bold tracking-wider hover:bg-[#0e3005] shadow-md transition flex items-center space-x-2 disabled:opacity-50 cursor-pointer"
                                >
                                    {submitting ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin text-[#DFC479] shrink-0" />
                                            <span className="whitespace-nowrap">
                                                {statusLabel}
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <span className="whitespace-nowrap">
                                                PAY{" "}
                                                {quote
                                                    ? formatAmount(
                                                          quote.total,
                                                          quote.currency,
                                                          false,
                                                      )
                                                    : "NOW"}
                                            </span>
                                            <ArrowRight className="w-4 h-4 text-[#DFC479] shrink-0" />
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Step 3: Confirmation & Ticket View */}
                    {step === 3 && successResult && (
                        <div className="text-center py-6 space-y-5">
                            <div className="w-16 h-16 bg-green-100 text-green-700 rounded-full flex items-center justify-center mx-auto shadow-inner">
                                <CheckCircle className="w-9 h-9" />
                            </div>
                            <h3 className="font-heading text-2xl font-bold text-[#164a08]">
                                Payment Verified & Pass Issued!
                            </h3>
                            <p className="text-sm sm:text-base text-[#503323] max-w-md mx-auto leading-relaxed">
                                Welcome, <strong>{successResult.name}</strong>.
                                Your delegate pass for{" "}
                                <strong>{successResult.tier}</strong> is confirmed.
                            </p>

                            <div className="bg-[#F7F5EC] p-5 rounded-2xl border border-[#164a08]/20 max-w-md mx-auto text-sm space-y-4">
                                {successResult.qr_svg && (
                                    <div className="flex flex-col items-center">
                                        <div className="bg-white p-3 rounded-2xl border border-[#164a08]/15 shadow-xs">
                                            <img
                                                src={successResult.qr_svg}
                                                alt="Official Delegate QR Pass"
                                                className="w-40 h-40 object-contain"
                                            />
                                        </div>
                                        <span className="text-[11px] uppercase tracking-wider text-stone-500 mt-2 font-semibold">
                                            Scan at IIT Delhi Entry Gate
                                        </span>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left pt-2 border-t border-[#164a08]/10">
                                    <div>
                                        <div className="text-[11px] text-stone-500 uppercase tracking-wider font-semibold">
                                            Unique Pass ID
                                        </div>
                                        <div className="font-mono text-xs sm:text-sm font-bold text-[#164a08] break-all">
                                            {successResult.ticket_code}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-[11px] text-stone-500 uppercase tracking-wider font-semibold">
                                            Booking Reference
                                        </div>
                                        <div className="font-mono text-xs sm:text-sm font-bold text-[#164a08]">
                                            {successResult.reference}
                                        </div>
                                    </div>
                                </div>

                                {successResult.payment_id && (
                                    <div className="text-left text-xs text-stone-600 pt-1">
                                        Payment ID:{" "}
                                        <span className="font-mono font-semibold text-[#164a08]">
                                            {successResult.payment_id}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="pt-2 flex flex-wrap justify-center gap-3">
                                {(successResult.ticket_url ||
                                    successResult.pdf_url) && (
                                    <a
                                        href={
                                            successResult.pdf_url ||
                                            successResult.ticket_url
                                        }
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="bg-[#DFC479] text-[#164a08] px-6 py-3 rounded-full text-sm font-heading font-bold hover:bg-[#d5b661] transition shadow-md inline-flex items-center space-x-2"
                                    >
                                        <Download className="w-4 h-4" />
                                        <span>DOWNLOAD PASS (PDF)</span>
                                    </a>
                                )}
                                <button
                                    onClick={onClose}
                                    className="bg-[#164a08] text-white px-8 py-3 rounded-full text-sm font-heading font-semibold hover:bg-[#0e3005] transition shadow-md cursor-pointer"
                                >
                                    DONE
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

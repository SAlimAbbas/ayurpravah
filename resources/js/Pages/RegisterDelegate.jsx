import React, { useState, useEffect } from "react";
import AppLayout from "../Layouts/AppLayout";
import {
    CheckCircle2,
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

export default function RegisterDelegate({ tiers = [] }) {
    const [selectedTier, setSelectedTier] = useState(tiers[0] || null);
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
    const [confirmedResult, setConfirmedResult] = useState(null);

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
                setCouponError(data.error || "Invalid coupon code.");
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
        setConfirmedResult(result);
        try {
            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        } catch (e) {}
    };

    return (
        <AppLayout
            title="Official Delegate Registration Portal"
            description="Book your delegate pass for AYURPRAVAH 2027. Choose pass categories, apply promo coupons, and receive verified delegate credentials."
        >
            {() => (
                <div className="py-8 sm:py-12 pb-24 sm:pb-16 space-y-8 sm:space-y-12">
                    {/* Header */}
                    {/* Header */}
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <span className="text-sm font-sans font-bold tracking-[0.25em] text-[#3e7405] uppercase">
                            Official Pass Booking
                        </span>
                        <h1 className="mt-3 font-heading text-4xl sm:text-5xl font-black text-[#164a08]">
                            Delegate Registration
                        </h1>
                        <div className="mt-4 w-20 h-1 bg-[#164a08] mx-auto rounded-full"></div>
                        <p className="mt-5 max-w-2xl mx-auto text-base sm:text-lg font-sans text-[#503323] leading-relaxed">
                            Complete your registration to access 13 conclaves,
                            keynotes, workshops, the trade expo, and verified
                            CME participation certificate.
                        </p>
                    </div>

                    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                        {confirmedResult ? (
                            <div className="bg-white rounded-3xl p-8 sm:p-12 border border-stone-200/80 shadow-lg text-center max-w-xl mx-auto space-y-5">
                                <div className="w-16 h-16 bg-green-100 text-green-700 rounded-full flex items-center justify-center mx-auto">
                                    <CheckCircle2 className="w-10 h-10" />
                                </div>
                                <h2 className="font-heading text-2xl font-bold text-[#164a08]">
                                    Payment Verified & Pass Issued!
                                </h2>
                                <p className="text-base text-stone-700">
                                    Congratulations{" "}
                                    <strong>{confirmedResult.name}</strong>.
                                    Your pass for{" "}
                                    <strong>{confirmedResult.tier}</strong> is
                                    confirmed.
                                </p>

                                <div className="bg-[#F7F5EC] p-5 rounded-2xl border border-[#164a08]/20 max-w-md mx-auto space-y-4">
                                    {confirmedResult.qr_svg && (
                                        <div className="flex flex-col items-center">
                                            <div className="bg-white p-3 rounded-2xl border border-[#164a08]/15 shadow-xs">
                                                <img
                                                    src={confirmedResult.qr_svg}
                                                    alt="Official Delegate QR Pass"
                                                    className="w-44 h-44 object-contain"
                                                />
                                            </div>
                                            <span className="text-[11px] uppercase tracking-wider text-stone-500 mt-2 font-semibold">
                                                Scan at IIT Delhi Check-In Desk
                                            </span>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left pt-2 border-t border-[#164a08]/10">
                                        <div>
                                            <div className="text-[11px] text-stone-500 uppercase tracking-widest font-semibold">
                                                Unique Pass ID
                                            </div>
                                            <div className="font-mono text-xs sm:text-sm font-bold text-[#164a08] mt-0.5 break-all">
                                                {confirmedResult.ticket_code}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-[11px] text-stone-500 uppercase tracking-widest font-semibold">
                                                Booking Reference
                                            </div>
                                            <div className="font-mono text-xs sm:text-sm font-bold text-[#164a08] mt-0.5">
                                                {confirmedResult.reference}
                                            </div>
                                        </div>
                                    </div>

                                    {confirmedResult.payment_id && (
                                        <div className="text-left text-xs text-stone-600">
                                            Payment ID:{" "}
                                            <span className="font-mono font-semibold text-[#164a08]">
                                                {confirmedResult.payment_id}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {(confirmedResult.ticket_url ||
                                    confirmedResult.pdf_url) && (
                                    <a
                                        href={
                                            confirmedResult.pdf_url ||
                                            confirmedResult.ticket_url
                                        }
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center justify-center space-x-2 bg-[#164a08] text-white px-7 py-3 rounded-full text-sm font-heading font-bold hover:bg-[#0e3005] transition shadow-md"
                                    >
                                        <Download className="w-4 h-4 text-[#DFC479]" />
                                        <span>DOWNLOAD OFFICIAL PASS (PDF)</span>
                                    </a>
                                )}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                {/* Left 2 cols: Tier Choice & Form */}
                                <div className="lg:col-span-2 space-y-6">
                                    {/* Tier Selector */}
                                    <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 border border-stone-200/80 shadow-sm space-y-4">
                                        <h3 className="font-heading text-sm sm:text-base font-bold text-[#164a08] uppercase tracking-wider">
                                            1. Select Delegate Category
                                        </h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
                                            {tiers.map((t) => {
                                                const isSelected =
                                                    selectedTier?.id === t.id;
                                                return (
                                                    <div
                                                        key={t.id}
                                                        onClick={() =>
                                                            setSelectedTier(t)
                                                        }
                                                        className={`p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border cursor-pointer transition ${
                                                            isSelected
                                                                ? "border-[#164a08] bg-[#F7F5EC] ring-2 ring-[#164a08]/20 shadow-md"
                                                                : "border-stone-200 hover:border-[#164a08]/40 bg-white"
                                                        }`}
                                                    >
                                                        <div className="flex justify-between items-start gap-2">
                                                            <div className="min-w-0">
                                                                <span className="text-[10px] sm:text-xs font-sans font-bold text-[#3e7405] uppercase">
                                                                    {t.category}
                                                                </span>
                                                                <h4 className="font-heading text-sm sm:text-base font-bold text-[#164a08] truncate">
                                                                    {t.name}
                                                                </h4>
                                                            </div>
                                                            <div className="font-heading text-xs sm:text-sm font-bold text-[#164a08] whitespace-nowrap bg-stone-100 px-2.5 py-1 rounded-full shrink-0">
                                                                {t.price > 0
                                                                    ? formatAmount(
                                                                          t.price,
                                                                          t.currency,
                                                                          false,
                                                                      )
                                                                    : "Opening Soon"}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Delegate Form */}
                                    <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 border border-stone-200/80 shadow-sm space-y-4 sm:space-y-5">
                                        <h3 className="font-heading text-sm sm:text-base font-bold text-[#164a08] uppercase tracking-wider">
                                            2. Delegate Details
                                        </h3>

                                        {errorMsg && (
                                            <div className="p-3.5 sm:p-4 bg-red-50 text-red-700 text-xs sm:text-sm rounded-xl sm:rounded-2xl flex items-center space-x-2">
                                                <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                                                <span>{errorMsg}</span>
                                            </div>
                                        )}

                                        <form
                                            onSubmit={handleSubmitRegistration}
                                            className="space-y-3.5 sm:space-y-4"
                                        >
                                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                                                <div className="min-w-0">
                                                    <label className="block text-xs sm:text-sm font-semibold text-[#503323] mb-1">
                                                        Title *
                                                    </label>
                                                    <select
                                                        name="title"
                                                        value={formData.title}
                                                        onChange={
                                                            handleInputChange
                                                        }
                                                        className="w-full text-xs sm:text-sm border border-stone-300 rounded-xl p-2.5 sm:p-3 bg-white focus:ring-2 focus:ring-[#164a08]/30"
                                                    >
                                                        <option value="Dr.">
                                                            Dr.
                                                        </option>
                                                        <option value="Prof.">
                                                            Prof.
                                                        </option>
                                                        <option value="Vaidya">
                                                            Vaidya
                                                        </option>
                                                        <option value="Mr.">
                                                            Mr.
                                                        </option>
                                                        <option value="Ms.">
                                                            Ms.
                                                        </option>
                                                    </select>
                                                </div>
                                                <div className="sm:col-span-3 min-w-0">
                                                    <label className="block text-xs sm:text-sm font-semibold text-[#503323] mb-1">
                                                        Full Name *
                                                    </label>
                                                    <input
                                                        type="text"
                                                        required
                                                        name="full_name"
                                                        value={
                                                            formData.full_name
                                                        }
                                                        onChange={
                                                            handleInputChange
                                                        }
                                                        className="w-full text-xs sm:text-sm border border-stone-300 rounded-xl p-2.5 sm:p-3 focus:ring-2 focus:ring-[#164a08]/30"
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <div className="min-w-0">
                                                    <label className="block text-xs sm:text-sm font-semibold text-[#503323] mb-1">
                                                        Email *
                                                    </label>
                                                    <input
                                                        type="email"
                                                        required
                                                        name="email"
                                                        value={formData.email}
                                                        onChange={
                                                            handleInputChange
                                                        }
                                                        className="w-full text-xs sm:text-sm border border-stone-300 rounded-xl p-2.5 sm:p-3 focus:ring-2 focus:ring-[#164a08]/30"
                                                    />
                                                </div>
                                                <div className="min-w-0">
                                                    <label className="block text-xs sm:text-sm font-semibold text-[#503323] mb-1">
                                                        Phone / WhatsApp *
                                                    </label>
                                                    <input
                                                        type="tel"
                                                        required
                                                        name="phone"
                                                        value={formData.phone}
                                                        onChange={
                                                            handleInputChange
                                                        }
                                                        className="w-full text-xs sm:text-sm border border-stone-300 rounded-xl p-2.5 sm:p-3 focus:ring-2 focus:ring-[#164a08]/30"
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <div className="min-w-0">
                                                    <label className="block text-xs sm:text-sm font-semibold text-[#503323] mb-1">
                                                        Designation
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="designation"
                                                        value={
                                                            formData.designation
                                                        }
                                                        onChange={
                                                            handleInputChange
                                                        }
                                                        className="w-full text-xs sm:text-sm border border-stone-300 rounded-xl p-2.5 sm:p-3 focus:ring-2 focus:ring-[#164a08]/30"
                                                    />
                                                </div>
                                                <div className="min-w-0">
                                                    <label className="block text-xs sm:text-sm font-semibold text-[#503323] mb-1">
                                                        College / Hospital
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="organisation_college"
                                                        value={
                                                            formData.organisation_college
                                                        }
                                                        onChange={
                                                            handleInputChange
                                                        }
                                                        className="w-full text-xs sm:text-sm border border-stone-300 rounded-xl p-2.5 sm:p-3 focus:ring-2 focus:ring-[#164a08]/30"
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                <div className="min-w-0">
                                                    <label className="block text-xs sm:text-sm font-semibold text-[#503323] mb-1">
                                                        City
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="city"
                                                        value={formData.city}
                                                        onChange={
                                                            handleInputChange
                                                        }
                                                        className="w-full text-xs sm:text-sm border border-stone-300 rounded-xl p-2.5 sm:p-3 focus:ring-2 focus:ring-[#164a08]/30"
                                                    />
                                                </div>
                                                <div className="min-w-0">
                                                    <label className="block text-xs sm:text-sm font-semibold text-[#503323] mb-1">
                                                        State
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="state"
                                                        value={formData.state}
                                                        onChange={
                                                            handleInputChange
                                                        }
                                                        className="w-full text-xs sm:text-sm border border-stone-300 rounded-xl p-2.5 sm:p-3 focus:ring-2 focus:ring-[#164a08]/30"
                                                    />
                                                </div>
                                                <div className="min-w-0">
                                                    <label className="block text-xs sm:text-sm font-semibold text-[#503323] mb-1">
                                                        Ayurveda Board Reg No
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="registration_council_no"
                                                        value={
                                                            formData.registration_council_no
                                                        }
                                                        onChange={
                                                            handleInputChange
                                                        }
                                                        className="w-full text-xs sm:text-sm border border-stone-300 rounded-xl p-2.5 sm:p-3 focus:ring-2 focus:ring-[#164a08]/30"
                                                    />
                                                </div>
                                            </div>

                                            <div className="pt-2 flex items-center justify-center space-x-2 text-[11px] sm:text-xs text-[#3e7405] font-sans font-medium">
                                                <ShieldCheck className="w-4 h-4 shrink-0 text-[#164a08]" />
                                                <span>
                                                    Secured by Razorpay — Unique Pass ID & QR Code are generated only after payment verification.
                                                </span>
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={
                                                    submitting ||
                                                    !selectedTier ||
                                                    !quote ||
                                                    quote.total < 100
                                                }
                                                className="w-full bg-[#164a08] text-white py-3.5 sm:py-4 rounded-full font-heading text-xs sm:text-sm font-bold tracking-wider flex items-center justify-center space-x-2 shadow-md hover:bg-[#0e3005] transition disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap mt-3 cursor-pointer"
                                            >
                                                {submitting ? (
                                                    <>
                                                        <Loader2 className="w-4 h-4 animate-spin text-[#DFC479]" />
                                                        <span>{statusLabel}</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <span>
                                                            PROCEED TO PAY{" "}
                                                            {quote
                                                                ? formatAmount(
                                                                      quote.total,
                                                                      quote.currency,
                                                                      false,
                                                                  )
                                                                : ""}
                                                        </span>
                                                        <ArrowRight className="w-4 h-4 text-[#DFC479]" />
                                                    </>
                                                )}
                                            </button>
                                        </form>
                                    </div>
                                </div>

                                {/* Right col: Order Summary & Coupon */}
                                <div className="space-y-6">
                                    <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 border border-stone-200/80 shadow-sm space-y-4">
                                        <h3 className="font-heading text-sm sm:text-base font-bold text-[#164a08] uppercase tracking-wider">
                                            Summary & Quote
                                        </h3>

                                        {selectedTier && (
                                            <div className="bg-[#F7F5EC] p-3.5 sm:p-4 rounded-xl sm:rounded-2xl text-xs sm:text-sm space-y-1">
                                                <div className="font-heading font-bold text-[#164a08] truncate">
                                                    {selectedTier.name}
                                                </div>
                                                <div className="text-[11px] sm:text-xs text-[#3e7405] uppercase font-semibold">
                                                    Category:{" "}
                                                    {selectedTier.category}
                                                </div>
                                            </div>
                                        )}

                                        {/* Coupon */}
                                        <div className="space-y-2 pt-3 border-t border-stone-200">
                                            <label className="block text-xs sm:text-sm font-semibold text-[#503323]">
                                                Promo Code
                                            </label>
                                            <div className="flex gap-2">
                                                <input
                                                    type="text"
                                                    placeholder="CODE"
                                                    value={couponInput}
                                                    onChange={(e) =>
                                                        setCouponInput(
                                                            e.target.value.toUpperCase(),
                                                        )
                                                    }
                                                    className="flex-1 min-w-0 text-xs sm:text-sm border border-stone-300 rounded-full px-3.5 sm:px-4 py-2 uppercase font-mono focus:ring-2 focus:ring-[#164a08]/30"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={handleApplyCoupon}
                                                    disabled={
                                                        couponLoading ||
                                                        !couponInput.trim()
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
                                                <p className="text-xs sm:text-sm text-green-700 font-medium">
                                                    {couponSuccess}
                                                </p>
                                            )}
                                            {couponError && (
                                                <p className="text-xs sm:text-sm text-red-600">
                                                    {couponError}
                                                </p>
                                            )}
                                        </div>

                                        {/* Breakdown */}
                                        {quote && (
                                            <div className="pt-3 border-t border-stone-200 text-sm space-y-2 font-sans">
                                                <div className="flex justify-between text-stone-600">
                                                    <span>Subtotal:</span>
                                                    <span>
                                                        {formatAmount(
                                                            quote.subtotal,
                                                            quote.currency,
                                                        )}
                                                    </span>
                                                </div>
                                                {quote.discount > 0 && (
                                                    <div className="flex justify-between text-green-700 font-medium">
                                                        <span>Discount:</span>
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
                                                <div className="flex justify-between font-heading font-bold text-base text-[#164a08] pt-2 border-t border-stone-200">
                                                    <span>Payable Amount:</span>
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
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </AppLayout>
    );
}

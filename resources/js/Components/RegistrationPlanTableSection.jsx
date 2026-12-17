import React, { useState, useEffect } from "react";
import { ArrowRight, Check } from "lucide-react";
import { formatAmount } from "../lib/razorpayCheckout";

export default function RegistrationPlanTableSection({
    tiers = [],
    onSelectTier,
}) {
    const activeTiers = tiers.filter((t) => t.is_active && t.price > 0);
    const [selectedId, setSelectedId] = useState(activeTiers[0]?.id || null);

    useEffect(() => {
        if (
            activeTiers.length > 0 &&
            !activeTiers.some((t) => t.id === selectedId)
        ) {
            setSelectedId(activeTiers[0].id);
        }
    }, [tiers]);

    if (activeTiers.length === 0) return null;

    const selectedTier =
        activeTiers.find((t) => t.id === selectedId) || activeTiers[0];

    return (
        <section className="py-12 sm:py-16 bg-[#F7F5EC] border-b border-black/5">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
                    <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#164a08]">
                        Delegate Registration Fee Schedule
                    </h2>
                    <div className="mt-3 w-16 h-1 bg-[#164a08] mx-auto rounded-full"></div>
                    <p className="mt-3 text-sm sm:text-base text-[#503323]/85">
                        Select your pass category below to proceed directly to
                        delegate registration and instant QR pass checkout.
                    </p>
                </div>

                <div className="bg-white rounded-3xl p-5 sm:p-8 border border-[#164a08]/15 shadow-lg">
                    <div className="overflow-hidden rounded-2xl border border-[#164a08]/15">
                        {/* Table Header */}
                        <div className="grid grid-cols-12 bg-[#164a08] text-white px-4 sm:px-6 py-3.5 sm:py-4 text-xs sm:text-sm font-heading font-bold tracking-wide">
                            <div className="col-span-8">Category</div>
                            <div className="col-span-4 text-right">
                                Registration Fee
                            </div>
                        </div>

                        {/* Clickable Plan Rows */}
                        <div className="divide-y divide-[#164a08]/10">
                            {activeTiers.map((tier, idx) => {
                                const isSelected =
                                    selectedTier?.id === tier.id;
                                return (
                                    <button
                                        key={tier.id}
                                        type="button"
                                        onClick={() => setSelectedId(tier.id)}
                                        className={`w-full grid grid-cols-12 items-center px-4 sm:px-6 py-3.5 sm:py-4 text-left transition cursor-pointer ${
                                            isSelected
                                                ? "bg-[#eef5e9] ring-1 ring-inset ring-[#164a08]/30"
                                                : idx % 2 === 0
                                                  ? "bg-white hover:bg-[#F7F5EC]/70"
                                                  : "bg-[#faf8f1] hover:bg-[#eef5e9]/60"
                                        }`}
                                    >
                                        <div className="col-span-8 flex items-center space-x-3 pr-3">
                                            <span
                                                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border transition ${
                                                    isSelected
                                                        ? "bg-[#164a08] border-[#164a08] text-white"
                                                        : "border-stone-300 bg-white"
                                                }`}
                                            >
                                                {isSelected && (
                                                    <Check className="w-3.5 h-3.5" />
                                                )}
                                            </span>
                                            <div className="min-w-0">
                                                <div className="font-heading text-xs sm:text-base font-bold text-[#164a08] leading-snug">
                                                    {tier.name}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="col-span-4 text-right">
                                            <span className="inline-block font-heading text-sm sm:text-lg font-extrabold text-[#164a08] bg-[#F7F5EC] border border-[#164a08]/15 px-3 py-1 rounded-full">
                                                {formatAmount(
                                                    tier.price,
                                                    tier.currency,
                                                    false,
                                                )}
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <p className="mt-4 text-xs sm:text-sm text-[#503323]/80 leading-relaxed">
                        Includes Three Days Breakfast &amp; Lunch, Delegate Kit,
                        Certificate of Participation, Entry to all Workshops
                        &amp; Exhibition Stalls, and complimentary online course
                        / benefit rewards.
                    </p>

                    <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-stone-200/80">
                        <div className="text-xs sm:text-sm text-[#503323] text-center sm:text-left">
                            Selected Plan:{" "}
                            <strong className="text-[#164a08]">
                                {selectedTier.name}
                            </strong>{" "}
                            (
                            <strong className="text-[#164a08]">
                                {formatAmount(
                                    selectedTier.price,
                                    selectedTier.currency,
                                    false,
                                )}
                            </strong>
                            )
                        </div>

                        <button
                            type="button"
                            onClick={() => onSelectTier(selectedTier.id)}
                            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-[#164a08] to-[#276b0f] text-white px-7 py-3.5 rounded-full font-heading text-xs sm:text-sm font-bold tracking-wider shadow-lg hover:brightness-110 transition cursor-pointer"
                        >
                            <span>REGISTER NOW</span>
                            <ArrowRight className="w-4 h-4 text-[#DFC479]" />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}

import React from "react";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { formatAmount } from "../lib/razorpayCheckout";

export default function TicketTiersSection({ tiers = [], onSelectTier }) {
    const activeTiers = tiers.filter((t) => t.is_active && t.price > 0);
    const displayTiers = activeTiers.length > 0 ? activeTiers : tiers;
    const count = displayTiers.length;

    const getContainerClass = () => {
        if (count === 1) return "max-w-md mx-auto grid grid-cols-1 gap-6";
        if (count === 2)
            return "max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8";
        if (count === 3)
            return "max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8";
        if (count === 4)
            return "max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6";
        return "max-w-7xl mx-auto flex flex-wrap justify-center gap-6 sm:gap-7";
    };

    const cardWidthClass =
        count >= 5
            ? "w-full md:w-[calc(50%-0.875rem)] lg:w-[calc(33.333%-1.17rem)]"
            : "w-full";

    return (
        <section
            id="passes"
            className="py-12 sm:py-16 md:py-20 bg-white border-b border-black/5"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
                    <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#164a08]">
                        Delegate Registration Passes
                    </h2>
                    <div className="mt-4 w-20 h-1 bg-[#164a08] mx-auto rounded-full"></div>
                    <p className="mt-4 text-base font-sans text-[#503323]/90 leading-relaxed">
                        Choose your pass category for all-access entry to the
                        13 conclaves, masterclasses, exhibition pavilion, and
                        instant QR check-in pass after payment.
                    </p>
                </div>

                {/* Responsive Auto-Adjusted Tiers Container */}
                <div className={getContainerClass()}>
                    {displayTiers.map((tier) => {
                        const hasGst = Number(tier.gst_percent || 0) > 0;
                        const isUnavailable = !tier.is_active || tier.price <= 0;

                        return (
                            <div
                                key={tier.id}
                                className={`${cardWidthClass} rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 bg-[#F7F5EC] text-[#503323] border border-[#164a08]/12 shadow-sm hover:shadow-xl hover:border-[#164a08]/35`}
                            >
                                <div>
                                    <span className="text-xs font-sans font-bold tracking-widest uppercase text-[#3e7405]">
                                        {`${tier.category} Pass`}
                                    </span>
                                    <h3 className="font-heading text-lg sm:text-xl font-bold mt-1.5 text-[#164a08] leading-snug">
                                        {tier.name}
                                    </h3>

                                    <div className="mt-4 pb-4 border-b border-[#164a08]/10">
                                        {isUnavailable ? (
                                            <div>
                                                <div className="font-heading text-3xl font-bold text-[#164a08]">
                                                    Opening Soon
                                                </div>
                                                <div className="text-xs font-sans mt-1 text-[#3e7405]">
                                                    Registration opening shortly
                                                </div>
                                            </div>
                                        ) : (
                                            <div>
                                                <div className="font-heading text-3xl sm:text-4xl font-black text-[#164a08]">
                                                    {formatAmount(
                                                        tier.price,
                                                        tier.currency,
                                                        false,
                                                    )}
                                                </div>
                                                <div className="text-xs font-sans mt-1 text-[#3e7405]">
                                                    {hasGst
                                                        ? `+ ${tier.gst_percent}% GST (${tier.currency})`
                                                        : `All-Inclusive Fee (${tier.currency})`}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {tier.inclusions && (
                                        <div className="mt-5 space-y-2.5">
                                            <div className="text-xs font-sans font-bold uppercase tracking-wider text-[#3e7405]">
                                                Pass Inclusions
                                            </div>
                                            <ul className="space-y-2 text-sm">
                                                {tier.inclusions.map(
                                                    (inc, i) => (
                                                        <li
                                                            key={i}
                                                            className="flex items-start space-x-2.5"
                                                        >
                                                            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#164a08]" />
                                                            <span className="text-[#503323]">
                                                                {inc}
                                                            </span>
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-7 pt-5 border-t border-[#164a08]/10">
                                    <button
                                        type="button"
                                        onClick={() => onSelectTier(tier.id)}
                                        className="w-full py-3.5 rounded-full font-heading text-sm font-bold tracking-wider transition-all flex items-center justify-center space-x-2 shadow-sm cursor-pointer bg-[#164a08] text-white hover:bg-[#0e3005]"
                                    >
                                        <span>RESERVE PASS NOW</span>
                                        <ArrowRight className="w-4 h-4 text-[#DFC479]" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

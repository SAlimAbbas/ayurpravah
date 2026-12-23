import React, { useMemo, useState } from "react";
import AppLayout from "../Layouts/AppLayout";
import { Link } from "@inertiajs/react";
import {
    ArrowRight,
    ChevronDown,
    HelpCircle,
    Search,
} from "lucide-react";

export default function Faq({ faqs = [] }) {
    const [openId, setOpenId] = useState(faqs[0]?.id ?? 0);
    const [search, setSearch] = useState("");
    const [activeCategory, setActiveCategory] = useState("ALL");

    const categories = useMemo(() => {
        const list = Array.from(
            new Set(faqs.map((f) => f.category).filter(Boolean)),
        );
        return list.length > 1 ? ["ALL", ...list] : [];
    }, [faqs]);

    const filteredFaqs = useMemo(() => {
        const query = search.trim().toLowerCase();
        return faqs.filter((faq) => {
            const matchesCategory =
                activeCategory === "ALL" || faq.category === activeCategory;
            const matchesSearch =
                !query ||
                faq.question?.toLowerCase().includes(query) ||
                faq.answer?.toLowerCase().includes(query) ||
                faq.category?.toLowerCase().includes(query);
            return matchesCategory && matchesSearch;
        });
    }, [faqs, search, activeCategory]);

    const toggle = (key) => {
        setOpenId(openId === key ? null : key);
    };

    return (
        <AppLayout
            title="Frequently Asked Questions — AYURPRAVAH 2027"
            description="Answers to common questions about AYURPRAVAH 2027 delegate registration, scientific paper submissions, exhibition stalls, venue, and hospitality at IIT Delhi."
        >
            {() => (
                <div className="py-16 space-y-12">
                    {/* Header */}
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <h1 className="font-heading text-3xl sm:text-5xl font-black text-[#164a08]">
                            Frequently Asked Questions
                        </h1>
                        <div className="mt-4 w-20 h-1 bg-[#164a08] mx-auto rounded-full"></div>
                        <p className="mt-4 max-w-2xl mx-auto text-base sm:text-lg font-sans text-[#503323]/90 leading-relaxed">
                            Find key answers regarding participation passes,
                            paper submissions, exhibition spaces, and logistical
                            arrangements for AYURPRAVAH 2027.
                        </p>

                        {/* Search */}
                        <div className="mt-8 max-w-lg mx-auto relative">
                            <Search className="w-5 h-5 text-gray-400 absolute left-4.5 top-3.5" />
                            <input
                                type="text"
                                placeholder="Search questions, passes, venue, papers..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full text-sm font-sans pl-12 pr-6 py-3.5 rounded-full border border-black/10 bg-white focus:outline-none focus:ring-2 focus:ring-[#164a08]/30 shadow-sm"
                            />
                        </div>

                        {/* Category Filters (shown only when multiple categories exist) */}
                        {categories.length > 0 && (
                            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                                {categories.map((cat) => (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setActiveCategory(cat)}
                                        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-sans font-semibold transition cursor-pointer ${
                                            activeCategory === cat
                                                ? "bg-[#164a08] text-white shadow-sm"
                                                : "bg-white text-[#503323] border border-black/10 hover:bg-[#164a08]/10"
                                        }`}
                                    >
                                        {cat === "ALL" ? "All Topics" : cat}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* FAQ List */}
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
                        {filteredFaqs.map((faq, idx) => {
                            const key = faq.id ?? idx;
                            const isOpen = openId === key;

                            return (
                                <div
                                    key={key}
                                    className="border border-black/10 rounded-2xl overflow-hidden transition-all bg-white shadow-xs"
                                >
                                    <button
                                        type="button"
                                        onClick={() => toggle(key)}
                                        aria-expanded={isOpen}
                                        className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 focus:outline-none cursor-pointer"
                                    >
                                        <div className="space-y-1">
                                            {faq.category && (
                                                <span className="inline-block text-xs font-sans font-semibold text-[#3e7405]">
                                                    {faq.category}
                                                </span>
                                            )}
                                            <span className="block font-heading text-base sm:text-lg font-bold text-[#164a08]">
                                                {faq.question}
                                            </span>
                                        </div>
                                        <ChevronDown
                                            className={`w-5 h-5 text-[#164a08] shrink-0 transition-transform duration-200 ${
                                                isOpen ? "rotate-180" : ""
                                            }`}
                                        />
                                    </button>

                                    {isOpen && (
                                        <div className="px-5 sm:px-6 pb-6 pt-3 text-base font-sans text-[#503323]/90 leading-relaxed border-t border-black/5 bg-[#F7F5EC]/60">
                                            {faq.answer}
                                        </div>
                                    )}
                                </div>
                            );
                        })}

                        {filteredFaqs.length === 0 && (
                            <div className="bg-white rounded-3xl p-10 text-center text-stone-500 border border-black/5 max-w-md mx-auto space-y-3">
                                <HelpCircle className="w-8 h-8 text-stone-400 mx-auto" />
                                <p className="text-base font-semibold text-stone-700">
                                    No matching questions found.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch("");
                                        setActiveCategory("ALL");
                                    }}
                                    className="text-xs text-[#164a08] font-bold underline cursor-pointer"
                                >
                                    Reset Filters
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Helpdesk CTA */}
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="bg-white p-8 sm:p-10 rounded-3xl border border-black/5 shadow-sm text-center">
                            <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#164a08]">
                                Have a Specific Inquiry or Institutional
                                Delegation?
                            </h2>
                            <p className="text-sm sm:text-base text-[#503323]/85 mt-2 max-w-xl mx-auto">
                                Our secretarial coordination desk is accessible
                                by phone, email, and live messaging.
                            </p>
                            <div className="mt-6 flex flex-wrap justify-center gap-4">
                                <Link
                                    href="/contact"
                                    className="bg-[#164a08] text-white px-8 py-3.5 rounded-full text-sm font-heading font-bold tracking-wider hover:bg-[#0e3005] transition shadow-md inline-flex items-center gap-2"
                                >
                                    <span>Contact Helpdesk</span>
                                    <ArrowRight className="w-4 h-4 text-[#DFC479]" />
                                </Link>
                                <Link
                                    href="/register/delegate"
                                    className="border border-[#164a08] text-[#164a08] px-8 py-3.5 rounded-full text-sm font-heading font-bold tracking-wider hover:bg-[#164a08]/5 transition inline-flex items-center gap-2"
                                >
                                    <span>Register as Delegate</span>
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}

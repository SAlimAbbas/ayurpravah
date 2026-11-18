import React, { useState, useMemo, useEffect } from "react";
import AppLayout from "../Layouts/AppLayout";
import {
    Search,
    RotateCcw,
    ChevronLeft,
    ChevronRight,
    Award,
    Sparkles,
    GraduationCap,
    Microscope,
    Users,
} from "lucide-react";

// Speaker Avatar Helper with Monogram Initials Fallback
const SpeakerAvatar = ({ speaker }) => {
    const [imgError, setImgError] = useState(false);

    const resolvePath = (s) => {
        const path = s?.photo_url || s?.photo;
        if (!path) return null;
        if (path.startsWith("http://") || path.startsWith("https://")) return path;
        if (path.startsWith("/storage/")) return path;
        if (path.startsWith("storage/")) return `/${path}`;
        return `/storage/${path.replace(/^\/+/, "")}`;
    };

    const photo = resolvePath(speaker);

    const getInitials = (name) => {
        if (!name) return "AP";
        const clean = name
            .replace(/^(Dr\.|Prof\.|Vd\.|Acharya|Ms\.|Mr\.)\s+/i, "")
            .replace(/[\(\)\[\]#0-9]/g, "")
            .replace(/\bTBC\b/gi, "")
            .trim();
        const parts = clean.split(/\s+/).filter(Boolean);
        if (parts.length === 0) return "AP";
        if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    };

    if (photo && !imgError) {
        return (
            <img
                src={photo}
                alt={speaker.name}
                className="w-full h-full object-cover rounded-full"
                onError={() => setImgError(true)}
            />
        );
    }

    return (
        <div className="w-full h-full bg-gradient-to-br from-[#0e3005] via-[#164a08] to-[#243F05] flex flex-col items-center justify-center text-[#DFC479] font-heading font-bold select-none p-2 text-center rounded-full">
            <span className="text-xl sm:text-2xl tracking-wider">
                {getInitials(speaker.name)}
            </span>
        </div>
    );
};

export default function Speakers({ speakers = [], categories = [] }) {
    const [searchTerm, setSearchTerm] = useState("");
    const [activeSearch, setActiveSearch] = useState("");
    const [activeCategory, setActiveCategory] = useState("ALL");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 8; // 8 cards per page for clean 2 rows of 4

    // Ensure "ALL" is at the start
    const allCategories = useMemo(() => {
        const cats = categories.filter(Boolean);
        return ["ALL", ...cats];
    }, [categories]);

    // Handle search form submission
    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setActiveSearch(searchTerm.trim());
        setCurrentPage(1);
    };

    // Reset filters
    const handleReset = () => {
        setSearchTerm("");
        setActiveSearch("");
        setActiveCategory("ALL");
        setCurrentPage(1);
    };

    // Filtered speakers
    const filteredSpeakers = useMemo(() => {
        return speakers.filter((s) => {
            const matchesCategory =
                activeCategory === "ALL" || s.category === activeCategory;
            const query = activeSearch.toLowerCase();
            const matchesSearch =
                !activeSearch ||
                (s.name && s.name.toLowerCase().includes(query)) ||
                (s.designation && s.designation.toLowerCase().includes(query)) ||
                (s.institution && s.institution.toLowerCase().includes(query)) ||
                (s.talk_topic && s.talk_topic.toLowerCase().includes(query)) ||
                (s.category && s.category.toLowerCase().includes(query));
            return matchesCategory && matchesSearch;
        });
    }, [speakers, activeCategory, activeSearch]);

    // Pagination calculations
    const totalPages = Math.ceil(filteredSpeakers.length / pageSize) || 1;
    const paginatedSpeakers = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredSpeakers.slice(start, start + pageSize);
    }, [filteredSpeakers, currentPage, pageSize]);

    const handlePageChange = (page) => {
        if (page < 1 || page > totalPages) return;
        setCurrentPage(page);
        const el = document.getElementById("speakers-directory");
        if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    return (
        <AppLayout
            title="Featured Speakers & Visionaries — AYURPRAVAH 2027"
            description="Meet the clinical experts, academicians, researchers, and global health leaders delivering keynotes and workshops at AYURPRAVAH 2027."
        >
            {() => (
                <div className="space-y-12 sm:space-y-16 pb-24">
                    {/* Top Hero Banner Matching Reference Image */}
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
                        <div className="bg-[#F7F5EC] border border-[#164a08]/15 rounded-3xl p-6 sm:p-10 shadow-sm relative overflow-hidden">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                                {/* Left Side: High-Impact Stage Image */}
                                <div className="lg:col-span-5 relative">
                                    <div className="relative aspect-[16/11] rounded-2xl overflow-hidden border border-[#164a08]/10 shadow-md">
                                        <img
                                            src="/images/hero-bg.jpg"
                                            alt="Conference Podium & Assembly"
                                            className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-700"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                        <div className="absolute bottom-3 left-4 text-white">
                                            <span className="text-xs font-mono tracking-wider uppercase bg-[#164a08]/80 px-2.5 py-0.5 rounded-full">
                                                IIT Delhi Hauz Khas
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Side: Header & Metric Badges */}
                                <div className="lg:col-span-7 space-y-6">
                                    <div className="space-y-2">
                                        <span className="text-xs font-sans font-bold tracking-[0.25em] text-[#3e7405] uppercase block">
                                            FEATURED CONFERENCE SPEAKERS
                                        </span>
                                        <h1 className="font-heading text-2xl sm:text-4xl lg:text-5xl font-extrabold text-[#164a08] leading-tight">
                                            Meet the{" "}
                                            <span className="text-[#3e7405]">
                                                Visionaries of Ayurveda & AYUSH
                                            </span>
                                        </h1>
                                        <div className="w-16 h-1 bg-[#DFC479] rounded-full mt-2"></div>
                                    </div>

                                    {/* 3 Metric Cards */}
                                    <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-2">
                                        <div className="bg-white rounded-2xl p-3 sm:p-4 border border-black/5 text-center shadow-xs">
                                            <div className="w-10 h-10 sm:w-12 sm:h-12 mx-auto rounded-full bg-[#F7F5EC] border border-[#164a08]/20 flex items-center justify-center text-[#164a08] mb-2">
                                                <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 text-[#164a08]" />
                                            </div>
                                            <div className="font-heading font-black text-xl sm:text-2xl text-[#164a08]">
                                                25+
                                            </div>
                                            <div className="text-[10px] sm:text-xs text-[#503323]/80 font-sans font-medium mt-0.5 leading-snug">
                                                Clinical Ayurveda Experts
                                            </div>
                                        </div>

                                        <div className="bg-white rounded-2xl p-3 sm:p-4 border border-black/5 text-center shadow-xs">
                                            <div className="w-10 h-10 sm:w-12 sm:h-12 mx-auto rounded-full bg-[#F7F5EC] border border-[#164a08]/20 flex items-center justify-center text-[#164a08] mb-2">
                                                <Microscope className="w-5 h-5 sm:w-6 sm:h-6 text-[#164a08]" />
                                            </div>
                                            <div className="font-heading font-black text-xl sm:text-2xl text-[#164a08]">
                                                10+
                                            </div>
                                            <div className="text-[10px] sm:text-xs text-[#503323]/80 font-sans font-medium mt-0.5 leading-snug">
                                                Hands-on Workshops
                                            </div>
                                        </div>

                                        <div className="bg-white rounded-2xl p-3 sm:p-4 border border-black/5 text-center shadow-xs">
                                            <div className="w-10 h-10 sm:w-12 sm:h-12 mx-auto rounded-full bg-[#F7F5EC] border border-[#164a08]/20 flex items-center justify-center text-[#164a08] mb-2">
                                                <Users className="w-5 h-5 sm:w-6 sm:h-6 text-[#164a08]" />
                                            </div>
                                            <div className="font-heading font-black text-xl sm:text-2xl text-[#164a08]">
                                                50+
                                            </div>
                                            <div className="text-[10px] sm:text-xs text-[#503323]/80 font-sans font-medium mt-0.5 leading-snug">
                                                Eminent Speakers
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Directory Section Header & Search */}
                    <div id="speakers-directory" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24 space-y-8">
                        <div className="text-center max-w-3xl mx-auto space-y-2">
                            <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#164a08]">
                                Featured Speakers & Industry Leaders
                            </h2>
                            <p className="text-sm sm:text-base font-sans text-[#503323]/85 leading-relaxed">
                                Discover the clinicians, pharmacologists, researchers, and policymakers who will share their knowledge, experience and insights at AYURPRAVAH 2027.
                            </p>
                        </div>

                        {/* Search Bar + Reset Button */}
                        <form
                            onSubmit={handleSearchSubmit}
                            className="max-w-2xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
                        >
                            <div className="relative flex-1">
                                <Search className="w-4 h-4 text-stone-400 absolute left-4.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="Search speakers by name, expertise or organization..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full text-xs sm:text-sm font-sans pl-11 pr-4 py-3 rounded-full border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#164a08]/30 shadow-xs"
                                />
                            </div>
                            <button
                                type="submit"
                                className="bg-[#164a08] text-white px-6 py-3 rounded-full text-xs sm:text-sm font-heading font-bold tracking-wider hover:bg-[#0e3005] transition shadow-xs cursor-pointer shrink-0"
                            >
                                Search
                            </button>
                            {(activeSearch || activeCategory !== "ALL") && (
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="bg-white border border-stone-300 text-stone-700 px-5 py-3 rounded-full text-xs sm:text-sm font-heading font-semibold hover:bg-stone-50 transition cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                                >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    <span>Reset</span>
                                </button>
                            )}
                        </form>

                        {/* Category Filter Pills (Horizontal swipe on mobile) */}
                        {allCategories.length > 2 && (
                            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none justify-start sm:justify-center px-4 -mx-4 sm:mx-0">
                                {allCategories.map((cat) => (
                                    <button
                                        key={cat}
                                        onClick={() => {
                                            setActiveCategory(cat);
                                            setCurrentPage(1);
                                        }}
                                        className={`px-4 py-2 sm:px-5 sm:py-2.5 rounded-full text-xs sm:text-sm font-sans font-semibold transition-all duration-200 cursor-pointer shrink-0 whitespace-nowrap ${
                                            activeCategory === cat
                                                ? "bg-[#164a08] text-white shadow-md ring-2 ring-[#DFC479]/40"
                                                : "bg-white text-[#503323] border border-black/10 hover:bg-[#164a08]/10 hover:border-[#164a08]/30"
                                        }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Category Heading Ribbon */}
                        <div className="text-center pt-2">
                            <span className="font-heading text-sm sm:text-base font-bold text-[#164a08] tracking-widest uppercase inline-flex items-center gap-3">
                                <span className="h-px w-8 bg-[#DFC479]"></span>
                                <span>
                                    {activeCategory === "ALL"
                                        ? "ALL CONCLAVE & WORKSHOP FACULTY"
                                        : activeCategory}
                                </span>
                                <span className="h-px w-8 bg-[#DFC479]"></span>
                            </span>
                        </div>

                        {/* 4-Column Speaker Cards Grid (No Quick View, No Separate Profile Link) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                            {paginatedSpeakers.map((speaker) => (
                                <div
                                    key={speaker.id}
                                    className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between text-center group hover:-translate-y-1"
                                >
                                    <div>
                                        {/* Avatar with concentric ring */}
                                        <div className="relative mx-auto w-28 h-28 sm:w-32 sm:h-32 mb-4">
                                            <div className="w-full h-full p-1.5 rounded-full border-2 border-dashed border-[#DFC479] group-hover:border-[#164a08] transition-colors">
                                                <div className="w-full h-full rounded-full overflow-hidden shadow-inner bg-[#F7F5EC]">
                                                    <SpeakerAvatar speaker={speaker} />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Speaker Details */}
                                        <h3 className="font-heading font-bold text-base sm:text-lg text-[#164a08] leading-snug group-hover:text-[#3e7405] transition-colors">
                                            {speaker.name}
                                        </h3>

                                        <p className="text-xs sm:text-sm font-semibold text-[#3e7405] mt-1 line-clamp-2 leading-snug">
                                            {speaker.designation}
                                        </p>

                                        {speaker.institution && (
                                            <p className="text-xs text-[#503323]/80 mt-1 line-clamp-2 leading-relaxed">
                                                {speaker.institution}
                                            </p>
                                        )}

                                        {/* Presentation Topic Box */}
                                        {speaker.talk_topic && (
                                            <div className="mt-4 bg-[#F7F5EC] border border-[#164a08]/10 rounded-2xl p-3 sm:p-3.5 text-xs font-sans text-[#164a08] font-medium leading-relaxed line-clamp-3 text-center">
                                                "{speaker.talk_topic}"
                                            </div>
                                        )}
                                    </div>

                                    {speaker.country && speaker.country !== "TBC" && (
                                        <div className="pt-3 mt-3 border-t border-stone-100 text-[10px] font-mono font-bold tracking-wider text-[#3e7405] uppercase">
                                            {speaker.country}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Empty State */}
                        {filteredSpeakers.length === 0 && (
                            <div className="bg-white rounded-3xl p-12 text-center text-stone-500 border border-black/5 max-w-md mx-auto space-y-3">
                                <Search className="w-8 h-8 text-stone-400 mx-auto" />
                                <p className="text-base font-semibold text-stone-700">
                                    No speakers found matching your search.
                                </p>
                                <button
                                    onClick={handleReset}
                                    className="text-xs text-[#164a08] font-bold underline cursor-pointer"
                                >
                                    Reset Filters & View All
                                </button>
                            </div>
                        )}

                        {/* Pagination Bar */}
                        {totalPages > 1 && (
                            <div className="pt-8 flex items-center justify-center gap-2">
                                <button
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    className="p-2 sm:px-3 sm:py-2 rounded-full border border-stone-300 text-xs sm:text-sm font-heading font-semibold hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                    <span className="hidden sm:inline">Prev</span>
                                </button>

                                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pg) => {
                                    // Show first, last, and window around current page
                                    if (
                                        pg === 1 ||
                                        pg === totalPages ||
                                        (pg >= currentPage - 1 && pg <= currentPage + 1)
                                    ) {
                                        return (
                                            <button
                                                key={pg}
                                                onClick={() => handlePageChange(pg)}
                                                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full text-xs sm:text-sm font-heading font-bold transition-all cursor-pointer ${
                                                    currentPage === pg
                                                        ? "bg-[#164a08] text-white shadow-md"
                                                        : "bg-white text-stone-700 border border-stone-200 hover:bg-[#164a08]/10"
                                                }`}
                                            >
                                                {pg}
                                            </button>
                                        );
                                    } else if (
                                        (pg === currentPage - 2 && pg > 1) ||
                                        (pg === currentPage + 2 && pg < totalPages)
                                    ) {
                                        return (
                                            <span
                                                key={pg}
                                                className="px-1 text-stone-400 font-mono text-sm"
                                            >
                                                ...
                                            </span>
                                        );
                                    }
                                    return null;
                                })}

                                <button
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                    className="p-2 sm:px-3 sm:py-2 rounded-full border border-stone-300 text-xs sm:text-sm font-heading font-semibold hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1"
                                >
                                    <span className="hidden sm:inline">Next</span>
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </AppLayout>
    );
}

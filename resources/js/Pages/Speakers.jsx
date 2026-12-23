import React, { useState, useMemo } from "react";
import AppLayout from "../Layouts/AppLayout";
import { Search, RotateCcw, Layers, Users, MapPin } from "lucide-react";

const SpeakerAvatar = ({ speaker }) => {
    const [imgError, setImgError] = useState(false);

    const resolvePath = (s) => {
        const path = s?.photo_url || s?.photo;
        if (!path) return null;
        if (path.startsWith("http://") || path.startsWith("https://"))
            return path;
        if (path.startsWith("/storage/") || path.startsWith("/images/"))
            return path;
        if (path.startsWith("storage/") || path.startsWith("images/"))
            return `/${path}`;
        return `/images/${path.replace(/^\/+/, "")}`;
    };

    const photo = resolvePath(speaker);

    const getInitials = (name) => {
        if (!name) return "AP";
        const clean = name
            .replace(
                /^(Dr\.|Prof\.|Vd\.|Vaidya|Vaidyaraj|Acharya|Ashtavaidyan|Ms\.|Mr\.|Mrs\.)\s+/gi,
                "",
            )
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
                loading="lazy"
                className="w-full h-full object-cover object-top rounded-full"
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

    const allCategories = useMemo(() => {
        const cats = categories.filter(Boolean);
        return ["ALL", ...cats];
    }, [categories]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setActiveSearch(searchTerm.trim());
    };

    const handleReset = () => {
        setSearchTerm("");
        setActiveSearch("");
        setActiveCategory("ALL");
    };

    const filteredSpeakers = useMemo(() => {
        return speakers.filter((s) => {
            const matchesCategory =
                activeCategory === "ALL" || s.category === activeCategory;
            const query = activeSearch.toLowerCase();
            const matchesSearch =
                !activeSearch ||
                (s.name && s.name.toLowerCase().includes(query)) ||
                (s.designation &&
                    s.designation.toLowerCase().includes(query)) ||
                (s.institution &&
                    s.institution.toLowerCase().includes(query)) ||
                (s.talk_topic && s.talk_topic.toLowerCase().includes(query)) ||
                (s.country && s.country.toLowerCase().includes(query)) ||
                (s.category && s.category.toLowerCase().includes(query));
            return matchesCategory && matchesSearch;
        });
    }, [speakers, activeCategory, activeSearch]);

    const groupedSpeakers = useMemo(() => {
        const order = categories.filter(Boolean);
        const groups = new Map();

        filteredSpeakers.forEach((speaker) => {
            const key = speaker.category || "Speakers";
            if (!groups.has(key)) {
                groups.set(key, []);
            }
            groups.get(key).push(speaker);
        });

        const sortedEntries = [];
        order.forEach((cat) => {
            if (groups.has(cat)) {
                sortedEntries.push([cat, groups.get(cat)]);
                groups.delete(cat);
            }
        });
        groups.forEach((items, cat) => {
            sortedEntries.push([cat, items]);
        });

        return sortedEntries;
    }, [filteredSpeakers, categories]);

    return (
        <AppLayout
            title="Conclave Speakers — AYURPRAVAH 2027"
            description="Meet the keynote speakers, academicians, researchers, and clinical experts presenting at AYURPRAVAH 2027, IIT Delhi."
        >
            {() => (
                <div className="space-y-12 sm:space-y-16 pb-24">
                    {/* Top Banner Card */}
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
                        <div className="bg-[#F7F5EC] border border-[#164a08]/15 rounded-3xl p-4 sm:p-6 lg:p-8 shadow-sm relative overflow-hidden">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                                {/* Left Side: Prominent 16:9 Auditorium Stage Image */}
                                <div className="lg:col-span-7 relative">
                                    <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-[#164a08]/15 shadow-md bg-[#164a08]">
                                        <img
                                            src="/images/speakers-auditorium.jpg"
                                            alt="AYURPRAVAH Auditorium Keynote Address"
                                            className="w-full h-full object-cover object-center"
                                        />
                                    </div>
                                </div>

                                {/* Right Side: Heading & Real DB Metrics */}
                                <div className="lg:col-span-5 space-y-5">
                                    <div className="space-y-2">
                                        <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#164a08] leading-tight">
                                            Conclave{" "}
                                            <span className="text-[#3e7405]">
                                                Speakers
                                            </span>
                                        </h1>
                                        <div className="w-16 h-1 bg-[#DFC479] rounded-full mt-2"></div>
                                        <p className="text-sm sm:text-base font-sans text-[#503323]/85 leading-relaxed pt-1">
                                            Clinicians, Samhita scholars,
                                            academicians, and specialists
                                            presenting at AYURPRAVAH 2027.
                                        </p>
                                    </div>

                                    {/* 2 Live Metric Cards */}
                                    <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-1">
                                        <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-black/5 text-center shadow-xs">
                                            <div className="w-9 h-9 sm:w-10 sm:h-10 mx-auto rounded-full bg-[#F7F5EC] border border-[#164a08]/20 flex items-center justify-center text-[#164a08] mb-1.5">
                                                <Users className="w-4 h-4 sm:w-5 sm:h-5 text-[#164a08]" />
                                            </div>
                                            <div className="font-heading font-black text-xl sm:text-2xl text-[#164a08]">
                                                {speakers.length}
                                            </div>
                                            <div className="text-[10px] sm:text-xs text-[#503323]/80 font-sans font-medium mt-0.5 leading-snug">
                                                Conclave Speakers
                                            </div>
                                        </div>

                                        <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-black/5 text-center shadow-xs">
                                            <div className="w-9 h-9 sm:w-10 sm:h-10 mx-auto rounded-full bg-[#F7F5EC] border border-[#164a08]/20 flex items-center justify-center text-[#164a08] mb-1.5">
                                                <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-[#164a08]" />
                                            </div>
                                            <div className="font-heading font-black text-xl sm:text-2xl text-[#164a08]">
                                                {categories.length}
                                            </div>
                                            <div className="text-[10px] sm:text-xs text-[#503323]/80 font-sans font-medium mt-0.5 leading-snug">
                                                Session Tracks
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Directory Section Header & Search */}
                    <div
                        id="speakers-directory"
                        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24 space-y-8"
                    >
                        {/* Search Bar + Reset Button */}
                        <form
                            onSubmit={handleSearchSubmit}
                            className="max-w-2xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
                        >
                            <div className="relative flex-1">
                                <Search className="w-4 h-4 text-stone-400 absolute left-4.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="Search by name, designation, topic, or state..."
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                        setActiveSearch(e.target.value.trim());
                                    }}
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

                        {/* Category Filter Pills */}
                        {/* {allCategories.length > 2 && (
                            <div className="flex flex-wrap items-center justify-center gap-2">
                                {allCategories.map((cat) => (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => {
                                            setActiveCategory(cat);
                                        }}
                                        className={`px-4 py-2 sm:px-5 sm:py-2.5 rounded-full text-xs sm:text-sm font-sans font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                                            activeCategory === cat
                                                ? "bg-[#164a08] text-white shadow-md ring-2 ring-[#DFC479]/40"
                                                : "bg-white text-[#503323] border border-black/10 hover:bg-[#164a08]/10 hover:border-[#164a08]/30"
                                        }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        )} */}

                        {/* Grouped Speaker Sections (matching Our Team layout) */}
                        <div className="space-y-16 sm:space-y-20 pt-2">
                            {groupedSpeakers.map(([groupTitle, members]) => (
                                <section
                                    key={groupTitle}
                                    className="scroll-mt-24"
                                >
                                    <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12 space-y-2.5">
                                        <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#164a08] tracking-tight">
                                            {groupTitle}
                                        </h2>
                                        <div className="w-16 h-1 bg-[#DFC479] mx-auto rounded-full"></div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-7">
                                        {members.map((speaker) => {
                                            const showInstitution =
                                                speaker.institution &&
                                                speaker.designation &&
                                                !speaker.designation
                                                    .toLowerCase()
                                                    .includes(
                                                        speaker.institution.toLowerCase(),
                                                    );

                                            return (
                                                <div
                                                    key={speaker.id}
                                                    className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/80 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between text-center group hover:-translate-y-1"
                                                >
                                                    <div>
                                                        {/* Avatar with concentric ring */}
                                                        <div className="relative mx-auto w-[196px] h-[196px] sm:w-[225px] sm:h-[225px] mb-5">
                                                            <div className="w-full h-full p-1.5 rounded-full border-2 border-dashed border-[#DFC479] group-hover:border-[#164a08] transition-colors">
                                                                <div className="w-full h-full rounded-full overflow-hidden shadow-inner bg-[#F7F5EC]">
                                                                    <SpeakerAvatar
                                                                        speaker={
                                                                            speaker
                                                                        }
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Speaker Name & Full Designation */}
                                                        <h3 className="font-heading font-bold text-[20px] text-[#164a08] leading-snug group-hover:text-[#3e7405] transition-colors">
                                                            {speaker.name}
                                                        </h3>

                                                        {speaker.designation && (
                                                            <p className="text-[17.5px] sm:text-[18px] font-medium text-[#503323]/90 mt-2 leading-relaxed">
                                                                {
                                                                    speaker.designation
                                                                }
                                                            </p>
                                                        )}

                                                        {showInstitution && (
                                                            <p className="text-sm font-semibold text-[#3e7405] mt-1 leading-relaxed">
                                                                {
                                                                    speaker.institution
                                                                }
                                                            </p>
                                                        )}

                                                        {/* Presentation Topic Box */}
                                                        {speaker.talk_topic && (
                                                            <div className="mt-4 bg-[#F7F5EC] border border-[#164a08]/10 rounded-2xl p-3 sm:p-3.5 text-xs font-sans text-[#164a08] font-medium leading-relaxed text-center">
                                                                "
                                                                {
                                                                    speaker.talk_topic
                                                                }
                                                                "
                                                            </div>
                                                        )}
                                                    </div>

                                                    {speaker.country &&
                                                        speaker.country !==
                                                            "TBC" && (
                                                            <div className="pt-3 mt-4 border-t border-stone-100 text-[11px] font-sans font-semibold text-[#3e7405] flex items-center justify-center gap-1">
                                                                <MapPin className="w-3 h-3 shrink-0" />
                                                                <span>
                                                                    {
                                                                        speaker.country
                                                                    }
                                                                </span>
                                                            </div>
                                                        )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </section>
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
                                    type="button"
                                    onClick={handleReset}
                                    className="text-xs text-[#164a08] font-bold underline cursor-pointer"
                                >
                                    Reset Filters & View All
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </AppLayout>
    );
}

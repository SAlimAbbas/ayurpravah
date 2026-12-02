import React, { useState } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import { Link } from "@inertiajs/react";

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
                /^(Dr\.|Prof\.|Vd\.|Vaidya|Vaidyaraj|Acharya|Ashtavaidyan|Ms\.|Mr\.)\s+/gi,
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
                className="w-full h-full object-cover object-top"
                onError={() => setImgError(true)}
            />
        );
    }

    return (
        <div className="w-full h-full bg-gradient-to-br from-[#0e3005] via-[#164a08] to-[#243F05] flex flex-col items-center justify-center text-[#DFC479] font-heading font-bold select-none p-2 text-center">
            <span className="text-2xl sm:text-3xl tracking-widest">
                {getInitials(speaker.name)}
            </span>
        </div>
    );
};

export default function SpeakersSection({ speakers = [] }) {
    const [activeCategory, setActiveCategory] = useState("ALL");

    const categories = [
        "ALL",
        ...new Set(speakers.map((s) => s.category).filter(Boolean)),
    ];

    const filtered =
        activeCategory === "ALL"
            ? speakers.slice(0, 8)
            : speakers.filter((s) => s.category === activeCategory);

    if (!speakers.length) return null;

    return (
        <section
            id="speakers"
            className="py-12 sm:py-16 md:py-20 bg-[#F7F5EC] border-b border-black/5"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
                    <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#164a08]">
                        Our Esteemed Speakers
                    </h2>
                    <div className="mt-4 w-20 h-1 bg-[#164a08] mx-auto rounded-full"></div>
                    <p className="mt-4 text-sm sm:text-base font-sans text-[#503323]/90 leading-relaxed">
                        Clinicians, Samhita scholars, academicians, and
                        specialists leading the sessions at AYURPRAVAH 2027.
                    </p>
                </div>

                {/* Category Pills */}
                {/* {categories.length > 2 && (
                    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-8 sm:mb-12">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setActiveCategory(cat)}
                                className={`px-5 py-2 rounded-full text-xs sm:text-sm font-sans font-semibold transition cursor-pointer ${
                                    activeCategory === cat
                                        ? "bg-[#164a08] text-white shadow-md"
                                        : "bg-white text-[#503323] border border-[#164a08]/10 hover:bg-[#164a08]/10"
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                )} */}

                {/* Speakers Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-7">
                    {filtered.map((speaker) => {
                        const showInstitution =
                            speaker.institution &&
                            speaker.designation &&
                            !speaker.designation
                                .toLowerCase()
                                .includes(speaker.institution.toLowerCase());

                        return (
                            <div
                                key={speaker.id}
                                className="bg-white rounded-3xl p-5 sm:p-6 border border-[#164a08]/10 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1"
                            >
                                <div>
                                    {/* Speaker Avatar Frame */}
                                    <div className="w-[196px] h-[196px] sm:w-[225px] sm:h-[225px] mx-auto rounded-full p-1.5 bg-gradient-to-br from-[#164a08] via-[#3e7405] to-[#DFC479] shadow-sm mb-5 overflow-hidden group-hover:scale-105 transition-transform duration-300">
                                        <div className="w-full h-full rounded-full overflow-hidden border-2 border-white bg-[#F7F5EC]">
                                            <SpeakerAvatar speaker={speaker} />
                                        </div>
                                    </div>

                                    <div className="text-center">
                                        <span className="text-xs font-sans font-bold tracking-wider text-[#3e7405] uppercase">
                                            {speaker.category}
                                        </span>
                                        <h3 className="font-heading text-[20px] font-bold text-[#164a08] mt-1.5 leading-snug">
                                            {speaker.name}
                                        </h3>
                                        <p className="text-[17.5px] sm:text-[18px] font-sans text-[#503323]/90 mt-2 leading-relaxed">
                                            {speaker.designation}
                                        </p>
                                        {showInstitution && (
                                            <p className="text-sm font-sans text-[#3e7405] font-semibold mt-1">
                                                {speaker.institution}
                                            </p>
                                        )}
                                    </div>

                                    {speaker.talk_topic && (
                                        <div className="mt-4 bg-[#F7F5EC] border border-[#164a08]/10 rounded-2xl p-3 text-xs font-sans text-[#164a08] font-medium leading-relaxed text-center">
                                            "{speaker.talk_topic}"
                                        </div>
                                    )}
                                </div>

                                {speaker.country &&
                                    speaker.country !== "TBC" && (
                                        <div className="pt-3 mt-4 border-t border-stone-100 text-[11px] font-sans font-semibold text-[#3e7405] flex items-center justify-center gap-1">
                                            <MapPin className="w-3 h-3 shrink-0" />
                                            <span>{speaker.country}</span>
                                        </div>
                                    )}
                            </div>
                        );
                    })}
                </div>

                {/* View All Speakers Link */}
                <div className="mt-12 text-center">
                    <Link
                        href="/speakers"
                        className="inline-flex items-center space-x-2 bg-[#164a08] text-white px-8 py-3.5 rounded-full text-sm font-heading font-bold tracking-wider uppercase hover:bg-[#0e3005] transition shadow-md"
                    >
                        <span>VIEW ALL SPEAKERS & GUESTS</span>
                        <ArrowRight className="w-4 h-4 text-[#DFC479]" />
                    </Link>
                </div>
            </div>
        </section>
    );
}

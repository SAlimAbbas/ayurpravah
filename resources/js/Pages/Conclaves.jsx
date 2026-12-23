import React, { useState } from "react";
import AppLayout from "../Layouts/AppLayout";
import {
    ArrowRight,
    CheckCircle2,
    FileText,
    Search,
    Wrench,
} from "lucide-react";
import { Link } from "@inertiajs/react";
import { getConclaveIcon } from "../content/icons";

const parseFocusAreas = (raw) => {
    if (Array.isArray(raw)) return raw;
    if (typeof raw === "string") {
        try {
            const parsed = JSON.parse(raw || "[]");
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }
    return [];
};

export default function Conclaves({ conclaves = [] }) {
    const [search, setSearch] = useState("");

    const query = search.trim().toLowerCase();
    const filtered = conclaves.filter((c) => {
        if (!query) return true;
        const areas = parseFocusAreas(c.focus_areas).join(" ");
        return (
            c.title?.toLowerCase().includes(query) ||
            c.short_description?.toLowerCase().includes(query) ||
            c.description?.toLowerCase().includes(query) ||
            c.workshop_info?.toLowerCase().includes(query) ||
            areas.toLowerCase().includes(query)
        );
    });

    return (
        <AppLayout
            title="13 Thematic Conclaves & Scientific Tracks"
            description="Explore all 13 specialized conclaves of AYURPRAVAH 2027 spanning clinical panchakarma, pharmacology, AI diagnostics, and policy."
        >
            {() => (
                <div className="py-16 space-y-16">
                    {/* Header */}
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <h1 className="font-heading text-3xl sm:text-5xl md:text-6xl font-black text-[#164a08]">
                            13 Major Conclaves
                        </h1>
                        <div className="mt-4 w-20 h-1 bg-[#164a08] mx-auto rounded-full"></div>
                        <p className="mt-4 max-w-3xl mx-auto text-base sm:text-lg font-sans text-[#503323]/90 leading-relaxed">
                            Each conclave operates as a dedicated scientific
                            forum featuring keynotes, evidence panels, hands-on
                            masterclasses, and peer-reviewed oral and poster
                            paper defenses.
                        </p>

                        {/* Search Input (50px pure curve) */}
                        <div className="mt-8 max-w-lg mx-auto relative">
                            <Search className="w-5 h-5 text-gray-400 absolute left-4.5 top-3.5" />
                            <input
                                type="text"
                                placeholder="Search tracks, clinical specialties, keywords..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full text-sm font-sans pl-12 pr-6 py-3.5 rounded-full border border-black/10 bg-white focus:outline-none focus:ring-2 focus:ring-[#164a08]/30 shadow-sm"
                            />
                        </div>
                    </div>

                    {/* Conclaves Grid */}
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filtered.map((conclave, idx) => {
                                const focusAreas = parseFocusAreas(
                                    conclave.focus_areas,
                                );
                                const TrackIcon = getConclaveIcon(
                                    conclave.slug,
                                    idx,
                                );
                                const trackNumber =
                                    conclave.sort_order ?? idx + 1;

                                return (
                                    <div
                                        key={conclave.id}
                                        className="bg-white rounded-3xl p-7 border border-black/5 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                                    >
                                        <div>
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="w-11 h-11 rounded-full bg-[#164a08]/10 text-[#164a08] flex items-center justify-center shrink-0">
                                                    <TrackIcon className="w-5 h-5 text-[#164a08]" />
                                                </div>
                                                <span className="px-3.5 py-1 rounded-full bg-[#F7F5EC] font-mono text-sm text-[#164a08] font-bold tracking-wider">
                                                    TRACK{" "}
                                                    {String(
                                                        trackNumber,
                                                    ).padStart(2, "0")}
                                                </span>
                                            </div>

                                            <h3 className="font-heading text-lg sm:text-xl font-bold text-[#164a08] leading-snug">
                                                {conclave.title}
                                            </h3>

                                            <p className="mt-3 text-sm sm:text-base font-sans text-[#503323]/90 leading-relaxed">
                                                {conclave.description ||
                                                    conclave.short_description}
                                            </p>

                                            {focusAreas.length > 0 && (
                                                <div className="mt-5 pt-4 border-t border-black/5 space-y-2">
                                                    <span className="text-xs font-sans font-bold tracking-wider text-[#3e7405] uppercase block">
                                                        Core Focus Areas
                                                    </span>
                                                    <ul className="space-y-2 text-sm text-[#503323]/90">
                                                        {focusAreas.map(
                                                            (area, areaIdx) => (
                                                                <li
                                                                    key={
                                                                        areaIdx
                                                                    }
                                                                    className="flex items-start gap-2 leading-snug"
                                                                >
                                                                    <CheckCircle2 className="w-4 h-4 text-[#164a08] shrink-0 mt-0.5" />
                                                                    <span>
                                                                        {area}
                                                                    </span>
                                                                </li>
                                                            ),
                                                        )}
                                                    </ul>
                                                </div>
                                            )}

                                            {conclave.workshop_info && (
                                                <div className="mt-5 rounded-2xl bg-[#F7F5EC] border border-[#164a08]/10 px-4 py-3 text-sm text-[#503323]/90 leading-relaxed">
                                                    <div className="flex items-center gap-1.5 text-xs font-heading font-bold text-[#164a08] uppercase tracking-wider mb-1">
                                                        <Wrench className="w-3.5 h-3.5 text-[#164a08] shrink-0" />
                                                        <span>
                                                            Workshop & Session
                                                            Format
                                                        </span>
                                                    </div>
                                                    <p>
                                                        {conclave.workshop_info}
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-6 pt-5 border-t border-black/5">
                                            <Link
                                                href={`/submit-abstract?track=${encodeURIComponent(conclave.title)}`}
                                                className="w-full inline-flex items-center justify-center gap-2 bg-[#164a08] text-white px-5 py-3 rounded-full text-sm font-heading font-bold tracking-wide hover:bg-[#0e3005] transition shadow-sm"
                                            >
                                                <FileText className="w-4 h-4 text-[#DFC479] shrink-0" />
                                                <span>
                                                    Submit Paper for this Track
                                                </span>
                                                <ArrowRight className="w-4 h-4 text-[#DFC479] shrink-0" />
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {filtered.length === 0 && (
                            <div className="bg-white rounded-3xl p-10 text-center text-stone-500 border border-black/5 max-w-md mx-auto space-y-3">
                                <Search className="w-8 h-8 text-stone-400 mx-auto" />
                                <p className="text-base font-semibold text-stone-700">
                                    No conclaves found matching your search.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setSearch("")}
                                    className="text-xs text-[#164a08] font-bold underline cursor-pointer"
                                >
                                    Clear Search
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </AppLayout>
    );
}

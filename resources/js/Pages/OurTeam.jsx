import React, { useState, useMemo } from "react";
import AppLayout from "../Layouts/AppLayout";
import { Link } from "@inertiajs/react";
import {
    Phone,
    Mail,
    Globe,
    Building2,
    Share2,
    Users,
    Award,
    Sparkles,
} from "lucide-react";

// Helper component for Member Avatar with initials fallback and image error resilience
const MemberAvatar = ({ member, sizeClass = "w-28 h-28 sm:w-32 sm:h-32" }) => {
    const [imgError, setImgError] = useState(false);

    const resolvePhoto = (m) => {
        const path = m?.photo_url || m?.photo;
        if (!path) return null;
        if (path.startsWith("http://") || path.startsWith("https://")) return path;
        if (path.startsWith("/storage/")) return path;
        if (path.startsWith("storage/")) return `/${path}`;
        return `/storage/${path.replace(/^\/+/, "")}`;
    };

    const photo = resolvePhoto(member);

    const getInitials = (name) => {
        if (!name) return "AP";
        const clean = name
            .replace(/^(Dr\.|Prof\.|Vd\.|Acharya|Ms\.|Mr\.)\s+/i, "")
            .replace(/[\(\)\[\]#0-9]/g, "")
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
                alt={member.name}
                className="w-full h-full object-cover rounded-full"
                onError={() => setImgError(true)}
            />
        );
    }

    return (
        <div className="w-full h-full bg-gradient-to-br from-[#0e3005] via-[#164a08] to-[#243F05] flex flex-col items-center justify-center text-[#DFC479] font-heading font-bold select-none p-2 text-center rounded-full">
            <span className="text-xl sm:text-2xl tracking-wider">
                {getInitials(member.name)}
            </span>
        </div>
    );
};

// State-filterable section component
const StateFilterableSection = ({ section }) => {
    const members = section.members || [];

    // Extract unique regions/states present in this section
    const regions = useMemo(() => {
        const unique = Array.from(
            new Set(members.map((m) => m.state_region).filter(Boolean)),
        );
        // Put "International" and "National" at the beginning if present
        const priority = ["International", "National", "Delhi NCR", "Uttar Pradesh", "Maharashtra", "Gujarat", "Kerala", "Karnataka", "Rajasthan", "Madhya Pradesh"];
        unique.sort((a, b) => {
            const indexA = priority.indexOf(a);
            const indexB = priority.indexOf(b);
            if (indexA !== -1 && indexB !== -1) return indexA - indexB;
            if (indexA !== -1) return -1;
            if (indexB !== -1) return 1;
            return a.localeCompare(b);
        });
        return ["ALL", ...unique];
    }, [members]);

    const [activeRegion, setActiveRegion] = useState("ALL");

    const filteredMembers = useMemo(() => {
        if (activeRegion === "ALL") return members;
        return members.filter((m) => m.state_region === activeRegion);
    }, [members, activeRegion]);

    return (
        <div className="space-y-8">
            {/* Filter Pills */}
            {regions.length > 2 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none justify-start sm:justify-center px-4 -mx-4 sm:mx-0">
                    {regions.map((reg) => (
                        <button
                            key={reg}
                            onClick={() => setActiveRegion(reg)}
                            className={`px-4 py-2 sm:px-5 sm:py-2.5 rounded-full text-xs sm:text-sm font-sans font-semibold transition-all duration-200 cursor-pointer shrink-0 whitespace-nowrap ${
                                activeRegion === reg
                                    ? "bg-[#164a08] text-white shadow-md ring-2 ring-[#DFC479]/40"
                                    : "bg-white text-[#503323] border border-black/10 hover:bg-[#164a08]/10 hover:border-[#164a08]/30"
                            }`}
                        >
                            {reg}
                        </button>
                    ))}
                </div>
            )}

            {/* Members Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                {filteredMembers.map((member) => (
                    <div
                        key={member.id}
                        className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xs hover:shadow-xl transition-all duration-300 text-center flex flex-col justify-between group hover:-translate-y-1"
                    >
                        <div>
                            {/* Avatar with decorative ring and phone badge */}
                            <div className="relative mx-auto w-28 h-28 sm:w-32 sm:h-32 mb-4">
                                <div className="w-full h-full p-1.5 rounded-full border-2 border-dashed border-[#DFC479] group-hover:border-[#164a08] transition-colors">
                                    <div className="w-full h-full rounded-full overflow-hidden shadow-inner bg-[#F7F5EC]">
                                        <MemberAvatar member={member} />
                                    </div>
                                </div>
                                {member.phone && (
                                    <a
                                        href={`tel:${member.phone.replace(/[^0-9+]/g, "")}`}
                                        title={`Call ${member.name}`}
                                        className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#164a08] text-[#DFC479] hover:text-white hover:bg-[#3e7405] flex items-center justify-center shadow-md transition-transform hover:scale-110 cursor-pointer border-2 border-white"
                                    >
                                        <Phone className="w-3.5 h-3.5 fill-current" />
                                    </a>
                                )}
                            </div>

                            {member.state_region && (
                                <span className="inline-block px-3 py-0.5 rounded-full text-[10px] sm:text-xs font-sans font-bold tracking-wider text-[#3e7405] bg-[#3e7405]/10 uppercase mb-2">
                                    {member.state_region}
                                </span>
                            )}

                            <h4 className="font-heading font-bold text-base sm:text-lg text-[#164a08] leading-snug group-hover:text-[#3e7405] transition-colors">
                                {member.name}
                            </h4>

                            <p className="text-xs sm:text-sm font-semibold text-[#3e7405] mt-1 leading-snug">
                                {member.role}
                            </p>

                            {member.organization && (
                                <p className="text-xs text-[#503323]/80 mt-1 line-clamp-2 leading-relaxed">
                                    {member.organization}
                                </p>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {filteredMembers.length === 0 && (
                <div className="bg-white rounded-2xl p-8 text-center text-stone-500 border border-black/5">
                    No members listed under {activeRegion} yet.
                </div>
            )}
        </div>
    );
};

export default function OurTeam({ sections = [] }) {
    return (
        <AppLayout
            title="Our Organizing Team & Leadership Committees"
            description="Meet the distinguished Chairpersons, Executive Directors, Steering Committee, State Coordinators and Advisors leading AYURPRAVAH 2027."
        >
            {() => (
                <div className="space-y-12 sm:space-y-16 pb-24">
                    {/* Hero Header Banner */}
                    <div className="relative bg-[#164a08] text-white pt-12 pb-16 sm:pt-16 sm:pb-20 border-b border-[#DFC479]/30 overflow-hidden">
                        {/* Background Motif Overlay */}
                        <div className="absolute inset-0 z-0 pointer-events-none opacity-20">
                            <img
                                src="/images/section-bg-mandala.jpg"
                                alt="Sacred Mandala Architecture"
                                className="w-full h-full object-cover object-center"
                            />
                            <div className="absolute inset-0 bg-gradient-to-b from-[#164a08]/90 via-[#164a08]/70 to-[#164a08]" />
                        </div>

                        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
                            <span className="inline-block px-4 py-1.5 rounded-full text-xs font-sans font-bold tracking-[0.25em] text-[#DFC479] uppercase bg-white/10 border border-[#DFC479]/30 shadow-xs">
                                Conference Leadership & Committees
                            </span>
                            <h1 className="font-heading text-3xl sm:text-5xl md:text-6xl font-black text-white leading-tight">
                                Our Organizing Team
                            </h1>
                            <div className="w-24 h-1 bg-[#DFC479] mx-auto rounded-full"></div>
                            <p className="max-w-2xl mx-auto text-sm sm:text-base md:text-lg font-sans text-[#ECE7D6]/90 leading-relaxed pt-2">
                                Convened by the Yasharth Veda Foundation, AyurWings HealthTech, and premier national faculty to ensure clinical excellence, academic rigor, and seamless global execution.
                            </p>
                        </div>
                    </div>

                    {/* Dynamic Sections Rendered From Database */}
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-24">
                        {sections.map((section, sIdx) => {
                            const members = section.members || [];
                            const layout = section.layout_type || "standard";

                            return (
                                <section
                                    key={section.id}
                                    id={`section-${section.id}`}
                                    className="scroll-mt-28"
                                >
                                    {/* Section Heading & Subheading */}
                                    <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-2">
                                        {section.subtitle && (
                                            <span className="text-xs sm:text-sm font-sans font-bold tracking-[0.2em] text-[#3e7405] uppercase block">
                                                {section.subtitle}
                                            </span>
                                        )}
                                        <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#164a08] tracking-tight">
                                            {section.title}
                                        </h2>
                                        <div className="w-16 h-0.5 bg-[#DFC479] mx-auto rounded-full mt-2"></div>
                                        {section.description && (
                                            <p className="text-sm sm:text-base font-sans text-[#503323]/85 leading-relaxed pt-1 max-w-xl mx-auto">
                                                {section.description}
                                            </p>
                                        )}
                                    </div>

                                    {/* 1. DIRECTORS & ADVISORY STYLE (Circular photos with gold concentric ring & phone badge) */}
                                    {(layout === "directors" || layout === "standard") && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8 justify-center">
                                            {members.map((member) => (
                                                <div
                                                    key={member.id}
                                                    className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xs hover:shadow-xl transition-all duration-300 text-center flex flex-col justify-between group hover:-translate-y-1"
                                                >
                                                    <div>
                                                        {/* Avatar with dotted concentric ring */}
                                                        <div className="relative mx-auto w-32 h-32 sm:w-36 sm:h-36 mb-4">
                                                            <div className="w-full h-full p-2 rounded-full border-2 border-dashed border-[#DFC479] group-hover:border-[#164a08] transition-colors">
                                                                <div className="w-full h-full rounded-full overflow-hidden shadow-inner bg-[#F7F5EC]">
                                                                    <MemberAvatar member={member} />
                                                                </div>
                                                            </div>
                                                            {member.phone && (
                                                                <a
                                                                    href={`tel:${member.phone.replace(/[^0-9+]/g, "")}`}
                                                                    title={`Call ${member.name}`}
                                                                    className="absolute bottom-1 right-1 w-8 h-8 rounded-full bg-[#164a08] text-[#DFC479] hover:text-white hover:bg-[#3e7405] flex items-center justify-center shadow-md transition-transform hover:scale-110 cursor-pointer border-2 border-white"
                                                                >
                                                                    <Phone className="w-3.5 h-3.5 fill-current" />
                                                                </a>
                                                            )}
                                                        </div>

                                                        <h3 className="font-heading font-bold text-base sm:text-lg text-[#164a08] leading-snug group-hover:text-[#3e7405] transition-colors">
                                                            {member.name}
                                                        </h3>

                                                        <p className="text-xs sm:text-sm font-semibold text-[#3e7405] mt-1 leading-snug">
                                                            {member.role}
                                                        </p>

                                                        {member.organization && (
                                                            <p className="text-xs text-[#503323]/80 mt-1 line-clamp-2 leading-relaxed">
                                                                {member.organization}
                                                            </p>
                                                        )}
                                                    </div>

                                                    {(member.email || member.social_link) && (
                                                        <div className="pt-3 mt-3 border-t border-stone-100 flex items-center justify-center gap-3 text-xs text-[#164a08]">
                                                            {member.email && (
                                                                <a
                                                                    href={`mailto:${member.email}`}
                                                                    className="hover:text-[#3e7405] transition"
                                                                    title={member.email}
                                                                >
                                                                    <Mail className="w-4 h-4" />
                                                                </a>
                                                            )}
                                                            {member.social_link && (
                                                                <a
                                                                    href={member.social_link}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="hover:text-[#3e7405] transition"
                                                                    title="Profile"
                                                                >
                                                                    <Globe className="w-4 h-4" />
                                                                </a>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* 2. EXECUTIVE DIRECTORS & SCIENTIFIC STYLE (Card frames) */}
                                    {layout === "executive" && (
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-5xl mx-auto">
                                            {members.map((member) => (
                                                <div
                                                    key={member.id}
                                                    className="bg-white rounded-3xl p-7 border-2 border-stone-200/90 shadow-sm hover:shadow-xl transition-all duration-300 text-center flex flex-col justify-between group hover:-translate-y-1.5"
                                                >
                                                    <div>
                                                        <div className="relative mx-auto w-32 h-32 sm:w-36 sm:h-36 mb-5">
                                                            <div className="w-full h-full p-2 rounded-full border-2 border-[#164a08]/20 group-hover:border-[#164a08] transition-colors">
                                                                <div className="w-full h-full rounded-full overflow-hidden shadow-md bg-[#F7F5EC]">
                                                                    <MemberAvatar member={member} />
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <h3 className="font-heading font-bold text-lg sm:text-xl text-[#164a08] group-hover:text-[#3e7405] transition-colors">
                                                            {member.name}
                                                        </h3>

                                                        <div className="mt-2 inline-block px-3.5 py-1 rounded-full text-xs font-sans font-bold text-[#164a08] bg-[#F7F5EC] border border-[#164a08]/15">
                                                            {member.role}
                                                        </div>

                                                        {member.organization && (
                                                            <p className="text-xs sm:text-sm text-[#503323]/85 mt-2.5 leading-relaxed">
                                                                {member.organization}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* 3. ORGANIZING TEAM & STEERING COMMITTEE GRID */}
                                    {layout === "grid" && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                                            {members.map((member) => (
                                                <div
                                                    key={member.id}
                                                    className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xs hover:shadow-xl transition-all duration-300 text-center flex flex-col justify-between group hover:-translate-y-1"
                                                >
                                                    <div>
                                                        <div className="relative mx-auto w-28 h-28 sm:w-32 sm:h-32 mb-4">
                                                            <div className="w-full h-full p-1.5 rounded-full border-2 border-dashed border-[#DFC479] group-hover:border-[#164a08] transition-colors">
                                                                <div className="w-full h-full rounded-full overflow-hidden shadow-inner bg-[#F7F5EC]">
                                                                    <MemberAvatar member={member} />
                                                                </div>
                                                            </div>
                                                            {member.phone && (
                                                                <a
                                                                    href={`tel:${member.phone.replace(/[^0-9+]/g, "")}`}
                                                                    title={`Call ${member.name}`}
                                                                    className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#164a08] text-[#DFC479] hover:text-white hover:bg-[#3e7405] flex items-center justify-center shadow-md transition-transform hover:scale-110 cursor-pointer border-2 border-white"
                                                                >
                                                                    <Phone className="w-3.5 h-3.5 fill-current" />
                                                                </a>
                                                            )}
                                                        </div>

                                                        <h4 className="font-heading font-bold text-base sm:text-lg text-[#164a08] leading-snug group-hover:text-[#3e7405] transition-colors">
                                                            {member.name}
                                                        </h4>

                                                        <p className="text-xs sm:text-sm font-semibold text-[#3e7405] mt-1 leading-snug">
                                                            {member.role}
                                                        </p>

                                                        {member.organization && (
                                                            <p className="text-xs text-[#503323]/80 mt-1 line-clamp-2 leading-relaxed">
                                                                {member.organization}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* 4. STATE & REGION FILTERABLE SECTION */}
                                    {layout === "state_filter" && (
                                        <StateFilterableSection section={section} />
                                    )}

                                    {/* 5. SOCIAL MEDIA & OUTREACH COMPACT CIRCLE GRID */}
                                    {layout === "social_media" && (
                                        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200/80 shadow-sm">
                                            <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-6 gap-6 sm:gap-8 text-center items-start">
                                                {members.map((member) => (
                                                    <div
                                                        key={member.id}
                                                        className="group flex flex-col items-center"
                                                    >
                                                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full p-1 bg-[#F7F5EC] border border-[#164a08]/20 group-hover:border-[#164a08] group-hover:scale-105 transition-all duration-200 shadow-xs mb-2 overflow-hidden flex items-center justify-center">
                                                            <MemberAvatar member={member} sizeClass="w-full h-full" />
                                                        </div>
                                                        <span className="font-heading font-bold text-xs sm:text-sm text-[#164a08] leading-tight block truncate max-w-full">
                                                            {member.name}
                                                        </span>
                                                        <span className="text-[11px] text-[#3e7405] font-sans mt-0.5 line-clamp-1">
                                                            {member.role}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </section>
                            );
                        })}
                    </div>
                </div>
            )}
        </AppLayout>
    );
}

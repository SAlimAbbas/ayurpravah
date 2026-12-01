import React, { useState, useMemo } from "react";
import AppLayout from "../Layouts/AppLayout";
import { Phone, Mail, Globe, ExternalLink } from "lucide-react";

const MemberAvatar = ({ member, objectPositionClass = "object-top" }) => {
    const [imgError, setImgError] = useState(false);

    const resolvePhoto = (m) => {
        const path = m?.photo_url || m?.photo;
        if (!path) return null;
        if (path.startsWith("http://") || path.startsWith("https://"))
            return path;
        if (path.startsWith("/storage/") || path.startsWith("/images/"))
            return path;
        if (path.startsWith("storage/") || path.startsWith("images/"))
            return `/${path}`;
        return `/images/${path.replace(/^\/+/, "")}`;
    };

    const photo = resolvePhoto(member);

    const getInitials = (name) => {
        if (!name) return "AP";
        const clean = name
            .replace(
                /^(Dr\.|Prof\.|Vd\.|Vaidya|Vaidyaraj|Acharya|Ms\.|Mr\.)\s+/gi,
                "",
            )
            .replace(/[\(\)\[\]#0-9@]/g, "")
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
                loading="lazy"
                className={`w-full h-full object-cover ${objectPositionClass} rounded-full`}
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

const isDistinctOrg = (member) => {
    if (!member.organization) return false;
    const orgClean = member.organization.trim().toLowerCase();
    if (
        orgClean === "ayurpravah 2027" ||
        orgClean === "ayurpravah" ||
        orgClean === "ayurpravah management"
    ) {
        return false;
    }
    if (member.role && member.role.toLowerCase().includes(orgClean)) {
        return false;
    }
    return true;
};

const MemberCard = ({
    member,
    ringClass = "border-dashed border-[#DFC479]",
    avatarSizeClass = "w-[196px] h-[196px] sm:w-[225px] sm:h-[225px]",
}) => {
    const showOrg = isDistinctOrg(member);

    return (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/80 shadow-xs hover:shadow-xl transition-all duration-300 text-center flex flex-col justify-between group hover:-translate-y-1">
            <div>
                <div className={`relative mx-auto ${avatarSizeClass} mb-5`}>
                    <div
                        className={`w-full h-full p-1.5 rounded-full border-2 ${ringClass} group-hover:border-[#164a08] transition-colors`}
                    >
                        <div className="w-full h-full rounded-full overflow-hidden shadow-inner bg-[#F7F5EC]">
                            <MemberAvatar member={member} />
                        </div>
                    </div>
                    {member.phone && (
                        <a
                            href={`tel:${member.phone.replace(/[^0-9+]/g, "")}`}
                            title={`Call ${member.name}: ${member.phone}`}
                            className="absolute bottom-2 right-2 w-10 h-10 rounded-full bg-[#164a08] text-[#DFC479] hover:text-white hover:bg-[#3e7405] flex items-center justify-center shadow-md transition-transform hover:scale-110 cursor-pointer border-2 border-white"
                        >
                            <Phone className="w-4 h-4 fill-current" />
                        </a>
                    )}
                </div>

                <h3 className="font-heading font-bold text-[20px] text-[#164a08] leading-snug group-hover:text-[#3e7405] transition-colors">
                    {member.name}
                </h3>

                {member.role && (
                    <p className="text-[17.5px] sm:text-[18px] font-semibold text-[#3e7405] mt-2 leading-relaxed">
                        {member.role}
                    </p>
                )}

                {showOrg && (
                    <p className="text-sm text-[#503323]/85 mt-1.5 leading-relaxed">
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
    );
};

const StateFilterableSection = ({ section }) => {
    const members = section.members || [];

    const regions = useMemo(() => {
        const seen = [];
        members.forEach((m) => {
            if (m.state_region && !seen.includes(m.state_region)) {
                seen.push(m.state_region);
            }
        });
        return ["ALL", ...seen];
    }, [members]);

    const [activeRegion, setActiveRegion] = useState("ALL");

    const filteredMembers = useMemo(() => {
        if (activeRegion === "ALL") return members;
        return members.filter((m) => m.state_region === activeRegion);
    }, [members, activeRegion]);

    return (
        <div className="space-y-8">
            {/* State Filter Pills */}
            {regions.length > 2 && (
                <div className="bg-[#F7F5EC] border border-[#164a08]/12 rounded-3xl p-4 sm:p-6 shadow-xs">
                    <div className="flex flex-wrap items-center justify-center gap-2">
                        {regions.map((reg) => (
                            <button
                                key={reg}
                                type="button"
                                onClick={() => setActiveRegion(reg)}
                                className={`px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-xs font-sans font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                                    activeRegion === reg
                                        ? "bg-[#164a08] text-white shadow-md ring-2 ring-[#DFC479]/40"
                                        : "bg-white text-[#503323] border border-black/10 hover:bg-[#164a08]/10 hover:border-[#164a08]/30"
                                }`}
                            >
                                {reg === "ALL"
                                    ? `ALL (${members.length})`
                                    : reg}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Members Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-7">
                {filteredMembers.map((member) => (
                    <div
                        key={member.id}
                        className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/80 shadow-xs hover:shadow-xl transition-all duration-300 text-center flex flex-col justify-between group hover:-translate-y-1"
                    >
                        <div>
                            <div className="relative mx-auto w-[196px] h-[196px] sm:w-[225px] sm:h-[225px] mb-5">
                                <div className="w-full h-full p-1.5 rounded-full border-2 border-dashed border-[#DFC479] group-hover:border-[#164a08] transition-colors">
                                    <div className="w-full h-full rounded-full overflow-hidden shadow-inner bg-[#F7F5EC]">
                                        <MemberAvatar member={member} />
                                    </div>
                                </div>
                                {member.phone && (
                                    <a
                                        href={`tel:${member.phone.replace(/[^0-9+]/g, "")}`}
                                        title={`Call ${member.name}: ${member.phone}`}
                                        className="absolute bottom-2 right-2 w-10 h-10 rounded-full bg-[#164a08] text-[#DFC479] hover:text-white hover:bg-[#3e7405] flex items-center justify-center shadow-md transition-transform hover:scale-110 cursor-pointer border-2 border-white"
                                    >
                                        <Phone className="w-4 h-4 fill-current" />
                                    </a>
                                )}
                            </div>

                            {member.state_region && (
                                <span className="inline-block px-3 py-0.5 rounded-full text-[10px] sm:text-xs font-sans font-bold tracking-wider text-[#3e7405] bg-[#eef2e1] uppercase mb-2">
                                    {member.state_region}
                                </span>
                            )}

                            <h4 className="font-heading font-bold text-[20px] text-[#164a08] leading-snug group-hover:text-[#3e7405] transition-colors">
                                {member.name}
                            </h4>

                            <p className="text-[17.5px] sm:text-[18px] font-semibold text-[#3e7405] mt-1.5 leading-snug">
                                {member.role}
                            </p>

                            {isDistinctOrg(member) && (
                                <p className="text-sm text-[#503323]/80 mt-1.5 leading-relaxed">
                                    {member.organization}
                                </p>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {filteredMembers.length === 0 && (
                <div className="bg-white rounded-2xl p-8 text-center text-stone-500 border border-black/5">
                    No coordinators listed under {activeRegion}.
                </div>
            )}
        </div>
    );
};

export default function OurTeam({ sections = [] }) {
    const totalMembers = useMemo(
        () =>
            sections.reduce(
                (acc, sec) => acc + (sec.members ? sec.members.length : 0),
                0,
            ),
        [sections],
    );

    const scrollToSection = (id) => {
        const el = document.getElementById(`section-${id}`);
        if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    return (
        <AppLayout
            title="Our Organizing Team & Committees — AYURPRAVAH 2027"
            description="Organizers, Executive Directors, National & International Advisors, Committees, and State Coordinators for AYURPRAVAH 2027."
        >
            {() => (
                <div className="space-y-10 sm:space-y-14 pb-24">
                    {/* Hero Header Banner */}
                    <div className="relative bg-[#164a08] text-white pt-12 pb-14 sm:pt-16 sm:pb-18 border-b border-[#DFC479]/30 overflow-hidden">
                        <div className="absolute inset-0 z-0 pointer-events-none opacity-20">
                            <img
                                src="/images/section-bg-mandala.jpg"
                                alt="AYURPRAVAH Background"
                                className="w-full h-full object-cover object-center"
                            />
                            <div className="absolute inset-0 bg-gradient-to-b from-[#164a08]/90 via-[#164a08]/75 to-[#164a08]" />
                        </div>

                        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
                            <h1 className="font-heading text-3xl sm:text-5xl md:text-6xl font-black text-white leading-tight">
                                Our Organizing Team
                            </h1>
                            <div className="w-24 h-1 bg-[#DFC479] mx-auto rounded-full"></div>
                            <p className="max-w-2xl mx-auto text-sm sm:text-base font-sans text-[#ECE7D6]/90 leading-relaxed pt-1">
                                Specialized Committees & Leaders and
                                Coordinators driving AYURPRAVAH 2027 at IIT
                                Delhi.
                            </p>
                        </div>
                    </div>

                    {/* Quick Section Jump Directory */}
                    {sections.length > 1 && (
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[#164a08]/12 shadow-xs">
                                <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                                    {sections.map((sec) => (
                                        <button
                                            key={sec.id}
                                            type="button"
                                            onClick={() =>
                                                scrollToSection(sec.id)
                                            }
                                            className="px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-sans font-semibold bg-[#F7F5EC] text-[#164a08] hover:bg-[#164a08] hover:text-white border border-[#164a08]/10 transition cursor-pointer"
                                        >
                                            {sec.title} (
                                            {sec.members?.length || 0})
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Dynamic Sections Rendered From Database */}
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-20">
                        {sections.map((section) => {
                            const members = section.members || [];
                            if (!members.length) return null;
                            const layout = section.layout_type || "grid";

                            return (
                                <section
                                    key={section.id}
                                    id={`section-${section.id}`}
                                    className="scroll-mt-24"
                                >
                                    {/* Clean Section Heading */}
                                    <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12 space-y-2.5">
                                        <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#164a08] tracking-tight">
                                            {section.title}
                                        </h2>
                                        <div className="w-16 h-1 bg-[#DFC479] mx-auto rounded-full"></div>
                                    </div>

                                    {/* 1. DIRECTORS / ADVISORS LAYOUT */}
                                    {(layout === "directors" ||
                                        layout === "standard") && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-7">
                                            {members.map((member) => (
                                                <MemberCard
                                                    key={member.id}
                                                    member={member}
                                                    ringClass="border-dashed border-[#DFC479]"
                                                    avatarSizeClass="w-[196px] h-[196px] sm:w-[225px] sm:h-[225px]"
                                                />
                                            ))}
                                        </div>
                                    )}

                                    {/* 2. EXECUTIVE DIRECTORS LAYOUT */}
                                    {layout === "executive" && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-7">
                                            {members.map((member) => (
                                                <div
                                                    key={member.id}
                                                    className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-[#164a08]/15 shadow-sm hover:shadow-xl transition-all duration-300 text-center flex flex-col justify-between group hover:-translate-y-1.5"
                                                >
                                                    <div>
                                                        <div className="relative mx-auto w-[196px] h-[196px] sm:w-[225px] sm:h-[225px] mb-5">
                                                            <div className="w-full h-full p-2 rounded-full border-2 border-[#164a08]/25 group-hover:border-[#164a08] transition-colors">
                                                                <div className="w-full h-full rounded-full overflow-hidden shadow-md bg-[#F7F5EC]">
                                                                    <MemberAvatar
                                                                        member={
                                                                            member
                                                                        }
                                                                    />
                                                                </div>
                                                            </div>
                                                            {member.phone && (
                                                                <a
                                                                    href={`tel:${member.phone.replace(/[^0-9+]/g, "")}`}
                                                                    title={`Call ${member.name}: ${member.phone}`}
                                                                    className="absolute bottom-2 right-2 w-10 h-10 rounded-full bg-[#164a08] text-[#DFC479] hover:text-white hover:bg-[#3e7405] flex items-center justify-center shadow-md transition-transform hover:scale-110 cursor-pointer border-2 border-white"
                                                                >
                                                                    <Phone className="w-4 h-4 fill-current" />
                                                                </a>
                                                            )}
                                                        </div>

                                                        <h3 className="font-heading font-bold text-[20px] text-[#164a08] group-hover:text-[#3e7405] transition-colors">
                                                            {member.name}
                                                        </h3>

                                                        <div className="mt-2 inline-block px-4 py-1.5 rounded-full text-[17.5px] sm:text-[18px] font-sans font-bold text-[#164a08] bg-[#F7F5EC] border border-[#164a08]/15">
                                                            {member.role}
                                                        </div>

                                                        {isDistinctOrg(
                                                            member,
                                                        ) && (
                                                            <p className="text-sm text-[#503323]/85 mt-2.5 leading-relaxed">
                                                                {
                                                                    member.organization
                                                                }
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* 3. STANDARD COMMITTEE GRID */}
                                    {layout === "grid" && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-7">
                                            {members.map((member) => (
                                                <MemberCard
                                                    key={member.id}
                                                    member={member}
                                                />
                                            ))}
                                        </div>
                                    )}

                                    {/* 4. STATE COORDINATOR FILTERABLE DIRECTORY */}
                                    {layout === "state_filter" && (
                                        <StateFilterableSection
                                            section={section}
                                        />
                                    )}

                                    {/* 5. SOCIAL MEDIA PARTNERS COMPACT LOGO GRID */}
                                    {layout === "social_media" && (
                                        <div className="bg-white rounded-3xl p-5 sm:p-8 border border-stone-200/80 shadow-sm">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-7 text-center items-start">
                                                {members.map((member) => {
                                                    const handle =
                                                        member.name || "";
                                                    const href =
                                                        member.social_link ||
                                                        (handle.startsWith("@")
                                                            ? `https://instagram.com/${handle.slice(1)}`
                                                            : null);

                                                    return (
                                                        <div
                                                            key={member.id}
                                                            className="group flex flex-col items-center p-4 rounded-3xl bg-[#F7F5EC]/50 border border-[#164a08]/10 hover:shadow-lg transition-all"
                                                        >
                                                            <div className="w-[196px] h-[196px] sm:w-[225px] sm:h-[225px] rounded-full p-1.5 bg-[#F7F5EC] border-2 border-[#164a08]/20 group-hover:border-[#164a08] group-hover:scale-105 transition-all duration-200 shadow-xs mb-4 overflow-hidden flex items-center justify-center">
                                                                <MemberAvatar
                                                                    member={
                                                                        member
                                                                    }
                                                                    objectPositionClass="object-center"
                                                                />
                                                            </div>
                                                            {href ? (
                                                                <a
                                                                    href={href}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="inline-flex items-center gap-1.5 font-heading font-bold text-[20px] text-[#164a08] hover:text-[#3e7405] transition break-all"
                                                                >
                                                                    <span>
                                                                        {handle}
                                                                    </span>
                                                                    <ExternalLink className="w-4 h-4 shrink-0" />
                                                                </a>
                                                            ) : (
                                                                <span className="font-heading font-bold text-[20px] text-[#164a08] leading-tight block break-all">
                                                                    {handle}
                                                                </span>
                                                            )}
                                                            <span className="text-[17.5px] sm:text-[18px] font-sans font-medium text-[#3e7405] mt-1">
                                                                {member.role ||
                                                                    "Social Media Partner"}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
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

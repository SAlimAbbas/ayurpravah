import React from "react";
import { Link, usePage } from "@inertiajs/react";
import { Calendar, MapPin, ArrowRight } from "lucide-react";
import CountdownTimer from "./CountdownTimer";

export default function Hero({
    onOpenRegister,
    siteSettings: customSiteSettings,
}) {
    const { props } = usePage();
    const siteSettings = customSiteSettings || props?.site_settings || {};

    const brandHindi = siteSettings.brand_hindi || "आयुर प्रवाह";
    const eventName = siteSettings.event_name || "AYURPRAVAH 2027";
    const eyebrow =
        siteSettings.eyebrow || "INTERNATIONAL AYUSH CONCLAVE & EXPO";
    const tagline =
        siteSettings.tagline || "One Vision. One Platform. One Future.";
    const supporting =
        siteSettings.supporting ||
        "A landmark international gathering bringing the Ayurveda and wider AYUSH ecosystem into meaningful conversation with contemporary science, evidence-led clinical practice, emerging technology, industry, entrepreneurship and global healthcare.";
    const datesLabel =
        siteSettings.dates_label || "16th, 17th & 18th April 2027";
    const countdownDate = siteSettings.countdown_date || "2027-04-16T09:00:00";
    const rawVenueName = siteSettings.venue?.name;
    const rawVenueCity = siteSettings.venue?.city;

    // Fallback to confirmed Master Document venue if DB setting is still default placeholder
    const venueName =
        rawVenueName && rawVenueName !== "To Be Announced"
            ? rawVenueName
            : "IIT Delhi (Hauz Khas)";
    const venueCity =
        rawVenueCity && rawVenueCity !== "TBC" ? rawVenueCity : "New Delhi";
    const venueDisplay = venueName.includes("Delhi")
        ? `${venueName}`
        : `${venueName}, ${venueCity}`;

    return (
        <section className="relative overflow-hidden bg-[#0e3005] pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-18 border-b border-black/10">
            {/* Multi-Screen Responsive Hero Background Graphic */}
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                <img
                    src="/images/hero-iit-delhi.jpg"
                    alt="Indian Institute of Technology Delhi (IIT Delhi) Campus"
                    className="w-full h-full object-cover object-center"
                />
                {/* Deep botanical scrim: keeps the IIT Delhi aerial view crisp and vibrant while ensuring strong text contrast */}
                <div className="absolute inset-0 bg-gradient-to-b from-[#092104]/75 via-[#0e3005]/58 to-[#092104]/85" />
                <div className="absolute inset-0 bg-radial from-[#092104]/35 via-transparent to-[#092104]/60" />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                {/* Official Eyebrow Chip */}
                <div className="inline-flex items-center space-x-2 bg-[#164a08]/90 backdrop-blur-md border border-[#DFC479]/40 rounded-full px-4 sm:px-5 py-1.5 sm:py-2 shadow-md mb-4 sm:mb-6">
                    <span className="text-[11px] sm:text-xs md:text-sm font-sans font-bold tracking-[0.15em] sm:tracking-[0.2em] text-[#DFC479] uppercase">
                        {eyebrow}
                    </span>
                </div>

                {/* Grand Sacred Hindi Wordmark */}
                <div className="mb-1 sm:mb-2">
                    <h2 className="font-hindi text-3xl sm:text-6xl md:text-7xl font-extrabold text-[#DFC479] tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                        {brandHindi}
                    </h2>
                </div>

                {/* English Name */}
                <h1 className="font-heading text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white tracking-tight uppercase leading-none drop-shadow-[0_4px_18px_rgba(0,0,0,0.5)]">
                    {eventName}
                </h1>

                {/* Tagline */}
                <p className="mt-3 sm:mt-5 font-heading text-lg sm:text-2xl md:text-3xl font-bold text-[#DFC479] tracking-wide drop-shadow-sm">
                    {tagline}
                </p>

                {/* Supporting Narrative */}
                <p className="mt-3 sm:mt-4 max-w-3xl mx-auto text-sm sm:text-base md:text-lg font-sans font-medium text-[#F7F5EC] leading-relaxed px-2 drop-shadow-sm">
                    {supporting}
                </p>

                {/* Meta Badges: Date & Venue */}
                <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-2.5 sm:gap-6 text-xs sm:text-sm md:text-base font-sans font-semibold text-[#164a08]">
                    <div className="inline-flex items-center space-x-2 bg-white/95 backdrop-blur-sm px-4 py-2 sm:px-5 sm:py-2.5 rounded-full border border-[#DFC479]/40 shadow-md">
                        <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-[#164a08]" />
                        <span className="text-sm sm:text-base md:text-lg">
                            {datesLabel}
                        </span>
                    </div>
                    <div className="inline-flex items-center space-x-2 bg-white/95 backdrop-blur-sm px-4 py-2 sm:px-5 sm:py-2.5 rounded-full border border-[#DFC479]/40 shadow-md">
                        <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-[#164a08]" />
                        <span className="text-sm sm:text-base md:text-lg">
                            {venueDisplay}
                        </span>
                    </div>
                </div>

                {/* Live Dynamic Countdown Timer */}
                <div className="mt-8 sm:mt-12">
                    <CountdownTimer
                        targetDate={countdownDate}
                        label="CONCLAVE COMMENCES IN"
                        darkBg={true}
                    />
                </div>

                {/* Call-to-Action Buttons */}
                <div className="mt-8 sm:mt-12 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 max-w-xl mx-auto">
                    <button
                        onClick={onOpenRegister}
                        className="w-full sm:w-auto inline-flex items-center justify-center space-x-2.5 bg-[#DFC479] text-[#164a08] px-6 sm:px-8 py-3.5 sm:py-4 rounded-full font-heading text-xs sm:text-sm md:text-base font-bold tracking-wider hover:bg-white shadow-xl transition-all transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                    >
                        <span>REGISTER AS DELEGATE</span>
                        <ArrowRight className="w-4 h-4 text-[#164a08]" />
                    </button>

                    <Link
                        href="/program"
                        className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-white text-[#164a08] px-6 sm:px-8 py-3.5 sm:py-4 rounded-full font-heading text-xs sm:text-sm md:text-base font-bold tracking-wider hover:bg-[#F7F5EC] transition-all shadow-lg whitespace-nowrap"
                    >
                        <span>EXPLORE PROGRAMME</span>
                    </Link>

                    <Link
                        href="/submit-abstract"
                        className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-[#3e7405] text-white border border-white/25 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full font-heading text-xs sm:text-sm md:text-base font-bold tracking-wider hover:bg-[#325e04] transition-all shadow-lg whitespace-nowrap"
                    >
                        <span>CALL FOR PAPERS</span>
                    </Link>
                </div>

                {/* Organizers Credit Strip */}
                <div className="mt-10 sm:mt-14 pt-6 sm:pt-8 border-t border-white/15 text-xs sm:text-sm font-sans text-[#ECE7D6] flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-2">
                    <span className="font-semibold uppercase tracking-wider text-[11px] sm:text-xs text-[#DFC479]">
                        Jointly Organized By:
                    </span>
                    <span className="font-heading font-semibold text-white">
                        Indian Institute of Technology Delhi
                    </span>
                    <span className="text-white/40">•</span>
                    <span className="font-heading font-semibold text-white">
                        Yasharth Veda Foundation
                    </span>
                    <span className="text-white/40">•</span>
                    <span className="font-heading font-semibold text-white">
                        In Association with AyurWings HealthTech
                    </span>
                </div>
            </div>
        </section>
    );
}

import React from "react";
import { Link, usePage } from "@inertiajs/react";
import { ArrowRight, Calendar, MapPin, Mail, Phone } from "lucide-react";

export default function Footer() {
    const { props } = usePage();
    const siteSettings = props.site_settings || {};
    const brandHindi = siteSettings.brand_hindi || "आयुर प्रवाह";
    const eventName = siteSettings.event_name || "AYURPRAVAH 2027";
    const datesLabel =
        siteSettings.dates_label || "16th, 17th & 18th April 2027";
    const rawVenueName = siteSettings.venue?.name;
    const venueName =
        rawVenueName && rawVenueName !== "To Be Announced"
            ? rawVenueName
            : "Indian Institute of Technology Delhi, Hauz Khas, New Delhi 110016";

    const defaultDepartments = [
        {
            name: "General & Secretariat",
            email: "info@ayurpravah.com",
            phone: "+91 97043 21786 / +91 85869 59638",
        },
        {
            name: "Exhibition & Stalls",
            email: "expo@ayurpravah.com",
            phone: "+91 97160 48074 / +91 76690 89388",
        },
        {
            name: "Research & Abstracts",
            email: "ayurpravah.research@gmail.com",
            phone: "+91 97043 21786",
        },
        {
            name: "Startups & Pitch",
            email: "info@ayurpravah.com",
            phone: "+91 85869 59638",
        },
    ];

    const departments =
        siteSettings.departments && siteSettings.departments.length > 0
            ? siteSettings.departments
            : defaultDepartments;

    return (
        <footer className="relative overflow-hidden bg-[#092104] text-[#ECE7D6] pt-20 pb-14 border-t border-black/10">
            <div className="absolute inset-0 z-0 pointer-events-none">
                <img
                    src="/images/footer-iit-delhi-bg.png"
                    alt="IIT Delhi Campus"
                    className="w-full h-full object-cover object-right-bottom"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#051a02]/70 via-[#051a02]/45 to-[#051a02]/25" />
            </div>
            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Upper Grid: Brand + Departments + Quick Links */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 pb-14 border-b border-white/10">
                    {/* Brand Column */}
                    <div className="lg:col-span-2 space-y-4">
                        <div className="flex items-center space-x-3">
                            <div className="bg-white/95 rounded-xl px-2.5 py-1.5 shadow-sm inline-flex items-center gap-2">
                                <img
                                    src="/images/main-logo.png"
                                    alt="AyurPravah Main Logo"
                                    className="h-14 w-auto object-contain"
                                />
                                <div className="h-6 w-px bg-stone-300" />
                                <img
                                    src="/images/logo.png"
                                    alt="Yasharth Veda Foundation"
                                    className="h-14 w-14 rounded-full object-contain"
                                />
                            </div>
                        </div>

                        <p className="text-sm sm:text-base font-sans text-[#ECE7D6]/85 leading-relaxed max-w-md pt-2">
                            Uniting global healthcare experts, clinical
                            researchers, visionary startups, traditional
                            scholars and pharmaceutical innovators under one
                            sacred banner to shape the evidence-based future of
                            global Ayurveda.
                        </p>

                        <div className="space-y-2 pt-3 text-sm font-sans text-[#DFC479]">
                            <div className="flex items-center space-x-2">
                                <Calendar className="w-4 h-4 text-[#DFC479] shrink-0" />
                                <span className="text-white font-bold">
                                    Dates:
                                </span>
                                <span>{datesLabel}</span>
                            </div>
                            <div className="flex items-start space-x-2">
                                <MapPin className="w-4 h-4 text-[#DFC479] shrink-0 mt-0.5" />
                                <span className="text-white font-bold">
                                    Venue:
                                </span>
                                <span>{venueName}</span>
                            </div>
                        </div>

                        {/* Joint Organisers */}
                        <div className="pt-4">
                            <div className="text-xs font-sans font-semibold tracking-wider text-[#DFC479] uppercase mb-2">
                                Joint Conclave Stewardship
                            </div>
                            <div className="flex flex-col space-y-1.5 text-sm text-white">
                                <span className="font-heading font-medium tracking-wide">
                                    • Indian Institute of Technology Delhi
                                </span>
                                <span className="font-heading font-medium tracking-wide">
                                    • Yasharth Veda Foundation
                                </span>
                                <span className="font-heading font-medium tracking-wide text-[#ECE7D6]/85">
                                    • In association with AyurWings HealthTech
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Quick Links Column */}
                    <div className="space-y-4">
                        <h4 className="font-heading text-base font-bold text-white uppercase tracking-wider border-l-2 border-[#3e7405] pl-3">
                            Conclave Pillars
                        </h4>
                        <ul className="space-y-2.5 text-sm font-sans text-[#ECE7D6]/85">
                            <li>
                                <Link
                                    href="/conclaves"
                                    className="hover:text-white transition"
                                >
                                    13 Scientific Conclaves
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/speakers"
                                    className="hover:text-white transition"
                                >
                                    Eminent Speakers
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/program"
                                    className="hover:text-white transition"
                                >
                                    Day-wise Schedule
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/expo"
                                    className="hover:text-white transition"
                                >
                                    International Expo
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/submit-abstract"
                                    className="hover:text-white transition"
                                >
                                    Call for Scientific Papers
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/our-team"
                                    className="hover:text-white transition font-medium text-[#DFC479]"
                                >
                                    Our Organizing Team
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/about"
                                    className="hover:text-white transition"
                                >
                                    About Yasharth & AyurWings
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/gallery"
                                    className="hover:text-white transition"
                                >
                                    Conclave Gallery
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Delegate Services Column */}
                    <div className="space-y-4">
                        <h4 className="font-heading text-base font-bold text-white uppercase tracking-wider border-l-2 border-[#3e7405] pl-3">
                            Delegate Portal
                        </h4>
                        <ul className="space-y-2.5 text-sm font-sans text-[#ECE7D6]/85">
                            <li>
                                <Link
                                    href="/register/delegate"
                                    className="hover:text-white transition font-semibold text-[#DFC479] inline-flex items-center gap-1.5"
                                >
                                    <span>Register as Delegate</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/register/exhibitor"
                                    className="hover:text-white transition"
                                >
                                    Book Exhibition Stall
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/accommodation"
                                    className="hover:text-white transition"
                                >
                                    Partner Accommodations
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/venue"
                                    className="hover:text-white transition"
                                >
                                    Venue & Travel Advisory
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/partners"
                                    className="hover:text-white transition"
                                >
                                    Partnership Opportunities
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/faq"
                                    className="hover:text-white transition"
                                >
                                    FAQ's
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Department Coordinators Column */}
                    <div className="space-y-4">
                        <h4 className="font-heading text-base font-bold text-white uppercase tracking-wider border-l-2 border-[#3e7405] pl-3">
                            Helpdesk Cells
                        </h4>
                        <div className="space-y-3 text-sm font-sans">
                            {departments.slice(0, 3).map((dept, i) => (
                                <div
                                    key={i}
                                    className="bg-[#0e3005]/60 p-3.5 rounded-2xl border border-white/10"
                                >
                                    <div className="font-bold text-white text-sm">
                                        {dept.name}
                                    </div>
                                    {dept.email && (
                                        <div className="text-xs text-[#DFC479] truncate mt-1 flex items-center gap-1.5">
                                            <Mail className="w-3.5 h-3.5 shrink-0" />
                                            <span className="truncate">
                                                {dept.email}
                                            </span>
                                        </div>
                                    )}
                                    {dept.phone && (
                                        <div className="text-xs text-gray-300 mt-1 flex items-center gap-1.5">
                                            <Phone className="w-3.5 h-3.5 shrink-0" />
                                            <span>{dept.phone}</span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom Bar: Copyright, Compliance, Policies */}
                <div className="pt-8 pb-24 sm:pb-8 flex flex-col md:flex-row items-center justify-between text-sm font-sans text-[#ECE7D6]/75 space-y-4 md:space-y-0">
                    <div className="text-center md:text-left">
                        © {new Date().getFullYear()} {eventName} (आयुर प्रवाह).
                        All rights reserved.
                        <span className="block text-xs text-[#DFC479] mt-1 italic font-serif">
                            From Knowledge to Innovation. From Innovation to
                            Impact. From Bharat to the World.
                        </span>
                    </div>

                    <div className="flex flex-wrap justify-center gap-5 text-sm text-[#DFC479]">
                        <Link
                            href="/privacy-policy"
                            className="hover:underline"
                        >
                            Privacy Policy
                        </Link>
                        <span>•</span>
                        <Link href="/terms" className="hover:underline">
                            Terms & Conditions
                        </Link>
                        <span>•</span>
                        <Link href="/refund-policy" className="hover:underline">
                            Cancellation & Refund Policy
                        </Link>
                        <span>•</span>
                        <a
                            href="/sitemap.xml"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:underline"
                        >
                            Sitemap
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}

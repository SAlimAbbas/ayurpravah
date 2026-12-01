import React, { useState, useEffect, useMemo } from "react";
import { ChevronLeft, ChevronRight, Leaf, MapPin } from "lucide-react";

const GuestAvatar = ({ guest }) => {
    const [imgError, setImgError] = useState(false);

    const resolvePath = (g) => {
        const path = g?.photo_url || g?.photo;
        if (!path) return null;
        if (path.startsWith("http://") || path.startsWith("https://"))
            return path;
        if (path.startsWith("/storage/") || path.startsWith("/images/"))
            return path;
        if (path.startsWith("storage/") || path.startsWith("images/"))
            return `/${path}`;
        return `/images/${path.replace(/^\/+/, "")}`;
    };

    const photo = resolvePath(guest);

    const getInitials = (name) => {
        if (!name) return "AP";
        const clean = name
            .replace(/^(Dr\.|Prof\.|Vd\.|Vaidya|Mr\.|Mrs\.|Shri|Acharya)\s+/gi, "")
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
                alt={guest.name}
                loading="lazy"
                className="w-full h-full object-cover object-top rounded-full border-4 border-white bg-[#F7F5EC]"
                onError={() => setImgError(true)}
            />
        );
    }

    return (
        <div className="w-full h-full rounded-full border-4 border-white bg-gradient-to-br from-[#0e3005] via-[#164a08] to-[#243F05] flex items-center justify-center text-[#DFC479] font-heading font-bold text-2xl tracking-wider select-none">
            {getInitials(guest.name)}
        </div>
    );
};

export default function GuestsOfHonourSection({ guests = [] }) {
    const [perView, setPerView] = useState(3);
    const [currentPage, setCurrentPage] = useState(0);

    useEffect(() => {
        const updatePerView = () => {
            if (window.innerWidth < 640) {
                setPerView(1);
            } else if (window.innerWidth < 1024) {
                setPerView(2);
            } else {
                setPerView(3);
            }
        };
        updatePerView();
        window.addEventListener("resize", updatePerView);
        return () => window.removeEventListener("resize", updatePerView);
    }, []);

    const pages = useMemo(() => {
        if (!guests.length) return [];
        const chunks = [];
        for (let i = 0; i < guests.length; i += perView) {
            chunks.push(guests.slice(i, i + perView));
        }
        return chunks;
    }, [guests, perView]);

    const totalPages = pages.length || 1;

    useEffect(() => {
        if (currentPage >= totalPages) {
            setCurrentPage(0);
        }
    }, [currentPage, totalPages]);

    if (!guests.length) return null;

    const handlePrev = () => {
        setCurrentPage((prev) => (prev - 1 + totalPages) % totalPages);
    };

    const handleNext = () => {
        setCurrentPage((prev) => (prev + 1) % totalPages);
    };

    return (
        <section
            id="guests-of-honour"
            className="py-12 sm:py-16 md:py-20 bg-white border-b border-black/5 overflow-hidden"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
                    <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#164a08] tracking-tight">
                        Guests of Honour & Distinguished Dignitaries
                    </h2>

                    {/* Ornamental Divider */}
                    <div
                        className="mt-4 flex items-center justify-center gap-3"
                        aria-hidden="true"
                    >
                        <span className="w-16 h-0.5 bg-gradient-to-r from-transparent to-[#DFC479] rounded-full" />
                        <span className="w-7 h-7 rounded-full bg-[#F7F5EC] border border-[#164a08]/25 text-[#164a08] flex items-center justify-center shadow-2xs">
                            <Leaf className="w-3.5 h-3.5 text-[#3e7405]" />
                        </span>
                        <span className="w-16 h-0.5 bg-gradient-to-l from-transparent to-[#DFC479] rounded-full" />
                    </div>

                    <p className="mt-4 text-sm sm:text-base font-sans text-[#503323]/85 leading-relaxed">
                        National commissioners, vice chancellors, institutional
                        directors, and luminaries gracing AYURPRAVAH 2027.
                    </p>
                </div>

                {/* Carousel Shell */}
                <div className="relative px-2 sm:px-8">
                    {totalPages > 1 && (
                        <>
                            <button
                                type="button"
                                onClick={handlePrev}
                                aria-label="Previous Guests of Honour"
                                className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white text-[#164a08] border border-[#164a08]/20 shadow-lg hover:bg-[#164a08] hover:text-white transition-all flex items-center justify-center cursor-pointer"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>

                            <button
                                type="button"
                                onClick={handleNext}
                                aria-label="Next Guests of Honour"
                                className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white text-[#164a08] border border-[#164a08]/20 shadow-lg hover:bg-[#164a08] hover:text-white transition-all flex items-center justify-center cursor-pointer"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </>
                    )}

                    {/* Carousel Viewport */}
                    <div className="overflow-hidden py-3 px-1">
                        <div
                            className="flex transition-transform duration-500 ease-out"
                            style={{
                                transform: `translateX(-${currentPage * 100}%)`,
                            }}
                        >
                            {pages.map((group, pageIdx) => (
                                <div
                                    key={pageIdx}
                                    className="w-full shrink-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-2 sm:px-4"
                                >
                                    {group.map((guest) => (
                                        <article
                                            key={guest.id}
                                            className="bg-gradient-to-b from-white to-[#F7F5EC] border border-[#164a08]/12 rounded-3xl p-6 sm:p-8 text-center flex flex-col items-center justify-between relative overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
                                        >
                                            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#164a08] via-[#3e7405] to-[#DFC479] opacity-0 group-hover:opacity-100 transition-opacity" />

                                            <div className="flex flex-col items-center w-full">
                                                {/* Concentric Gradient Portrait Ring */}
                                                <div className="w-[196px] h-[196px] sm:w-[225px] sm:h-[225px] rounded-full p-1.5 bg-gradient-to-br from-[#164a08] via-[#3e7405] to-[#DFC479] mb-5 shadow-md shrink-0 group-hover:scale-105 transition-transform duration-300">
                                                    <GuestAvatar guest={guest} />
                                                </div>

                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-sans font-bold uppercase tracking-wider text-[#164a08] bg-[#eef2e1] border border-[#164a08]/15 mb-3">
                                                    Guest of Honour
                                                </span>

                                                <h3 className="font-heading text-[20px] font-bold text-[#164a08] leading-snug mb-3">
                                                    {guest.name}
                                                </h3>

                                                {/* Ornamental dot divider */}
                                                <div
                                                    className="flex items-center justify-center gap-2 mb-3"
                                                    aria-hidden="true"
                                                >
                                                    <span className="w-10 h-px bg-gradient-to-r from-transparent to-[#DFC479]" />
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#164a08]" />
                                                    <span className="w-10 h-px bg-gradient-to-l from-transparent to-[#DFC479]" />
                                                </div>

                                                <p className="text-[17.5px] sm:text-[18px] font-sans text-[#503323]/90 leading-relaxed">
                                                    {guest.designation}
                                                </p>
                                            </div>

                                            {guest.country && (
                                                <div className="mt-4 pt-3 border-t border-[#164a08]/10 w-full flex items-center justify-center gap-1.5 text-[11px] font-sans font-semibold text-[#3e7405]">
                                                    <MapPin className="w-3 h-3 shrink-0" />
                                                    <span>{guest.country}</span>
                                                </div>
                                            )}
                                        </article>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Pagination Dots */}
                {totalPages > 1 && (
                    <div
                        className="mt-5 flex items-center justify-center gap-2 flex-wrap"
                        aria-label="Carousel pagination"
                    >
                        {pages.map((_, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => setCurrentPage(idx)}
                                aria-label={`Go to slide ${idx + 1}`}
                                className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                                    currentPage === idx
                                        ? "w-7 bg-[#164a08]"
                                        : "w-2.5 bg-[#164a08]/25 hover:bg-[#3e7405]"
                                }`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

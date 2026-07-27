import Image from 'next/image';
import React from 'react';

// --- Premium Custom SVGs matching the Luxury Theme (#b89565) ---

const PoolIcon = () => (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#b89565" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 4v8M16 4v8M20 8h-4" />
        <path d="M2 14c1.5 0 2.5-1 4-1s2.5 1 4 1 2.5-1 4-1 2.5 1 4 1" />
        <path d="M2 19c1.5 0 2.5-1 4-1s2.5 1 4 1 2.5-1 4-1 2.5 1 4 1" />
    </svg>
);

const BarIcon = () => (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#b89565" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 18h20" />
        <path d="M4 18v4" />
        <path d="M20 18v4" />
        <path d="M7 18v-4a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v4" />
        <path d="M12 5l-3 6h6z" />
        <path d="M12 11v1" />
    </svg>
);

const SunsetIcon = () => (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#b89565" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 14a4 4 0 0 0 4-4h-8a4 4 0 0 0 4 4z" />
        <path d="M2 14h20" />
        <path d="M4 18h16" />
        <path d="M6 22h12" />
        <path d="M12 4v2" />
        <path d="M5 7l1.5 1.5" />
        <path d="M19 7l-1.5 1.5" />
    </svg>
);

const CabanaIcon = () => (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#b89565" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 21h20" />
        <path d="M4 21V9l8-6 8 6v12" />
        <path d="M8 21v-7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v7" />
        <path d="M12 12v9" />
    </svg>
);

const MusicIcon = () => (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#b89565" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
        <path d="M9 9l12-2" />
        <path d="M2 22h20" opacity="0.4" />
    </svg>
);

const FamilyIcon = () => (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#b89565" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="8" cy="7" r="3" />
        <circle cx="16" cy="8" r="2.5" />
        <path d="M4 16c0-2.2 1.8-4 4-4h.5" />
        <path d="M20 16c0-1.7-1.3-3-3-3h-.5" />
        <path d="M2 19c1.5 0 2.5-.5 4-.5s2.5.5 4 .5 2.5-.5 4-.5 2.5.5 4 .5" />
        <path d="M2 22c1.5 0 2.5-.5 4-.5s2.5.5 4 .5 2.5-.5 4-.5 2.5.5 4 .5" />
    </svg>
);

export default function PoolExperience() {
    return (
        <section className="w-full bg-[#fbfaf8] py-16 md:py-24 font-sans selection:bg-[#b89565] selection:text-white">
            <div className="max-w-[1400px] mx-auto px-6 lg:px-12 flex flex-col lg:flex-row items-center gap-12 lg:gap-20">

                <div className="w-full lg:w-[45%]">
                    <p className="text-[#b89565] text-xs font-bold uppercase tracking-[0.15em] mb-4">
                        POOL EXPERIENCE
                    </p>

                    <h2 className="text-[#0f2c23] text-4xl md:text-5xl lg:text-[54px] font-serif leading-[1.1] mb-6">
                        Experience The Finest <br className="hidden md:block" /> Poolside Luxury
                    </h2>

                    <p className="text-gray-600 text-sm md:text-base leading-relaxed mb-12 max-w-lg font-medium">
                        Our swimming pool is designed to offer the perfect balance of relaxation, recreation and refined luxury. Whether you're looking for a refreshing dip or a peaceful moment by the water, every moment here is unforgettable.
                    </p>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-y-10 gap-x-6">

                        <div className="flex flex-col sm:flex-row items-start gap-4">
                            <div className="shrink-0 mt-0.5">
                                <PoolIcon />
                            </div>
                            <p className="text-[#0f2c23] text-[13px] sm:text-[15px] font-bold leading-snug">
                                Infinity Edge <br className="hidden sm:block" /> Pool
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-start gap-4">
                            <div className="shrink-0 mt-0.5">
                                <BarIcon />
                            </div>
                            <p className="text-[#0f2c23] text-[13px] sm:text-[15px] font-bold leading-snug">
                                Pool Bar & <br className="hidden sm:block" /> Refreshments
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-start gap-4">
                            <div className="shrink-0 mt-0.5">
                                <SunsetIcon />
                            </div>
                            <p className="text-[#0f2c23] text-[13px] sm:text-[15px] font-bold leading-snug">
                                Sunset <br className="hidden sm:block" /> Deck
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-start gap-4">
                            <div className="shrink-0 mt-0.5">
                                <CabanaIcon />
                            </div>
                            <p className="text-[#0f2c23] text-[13px] sm:text-[15px] font-bold leading-snug">
                                Private <br className="hidden sm:block" /> Cabana
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-start gap-4">
                            <div className="shrink-0 mt-0.5">
                                <MusicIcon />
                            </div>
                            <p className="text-[#0f2c23] text-[13px] sm:text-[15px] font-bold leading-snug">
                                Live Music <br className="hidden sm:block" /> Events
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-start gap-4">
                            <div className="shrink-0 mt-0.5">
                                <FamilyIcon />
                            </div>
                            <p className="text-[#0f2c23] text-[13px] sm:text-[15px] font-bold leading-snug">
                                Family <br className="hidden sm:block" /> Pool
                            </p>
                        </div>

                    </div>
                </div>
                <div className="w-full lg:w-[55%] relative h-[450px] lg:h-[400px] rounded-3xl overflow-hidden shadow-[0_20px_50px_-12px_rgba(15,44,35,0.3)]">
                    <Image
                        src="/image/modern-house-swimming-pool-21978628.webp"
                        alt="Luxury Poolside Experience"
                        fill
                        className="object-cover transition-transform duration-1000 hover:scale-105"
                        sizes="(max-width: 1024px) 100vw, 55vw"
                    />
                </div>

            </div>
        </section>
    );
}
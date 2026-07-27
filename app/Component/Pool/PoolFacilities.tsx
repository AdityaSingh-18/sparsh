import Image from 'next/image';
import React from 'react';

const WavesIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#b89565" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12h20" /><path d="M4 16c1.5 0 2.5-1 4-1s2.5 1 4 1 2.5-1 4-1 2.5 1 4 1" /><path d="M4 20c1.5 0 2.5-1 4-1s2.5 1 4 1 2.5-1 4-1 2.5 1 4 1" /></svg>
);
const LoungeIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#b89565" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 22h8" /><path d="M12 16v6" /><path d="M4 4l8 12 8-12H4z" /></svg>
);
const TentIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#b89565" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22V8l8-4 8 4v14" /><path d="M4 8h16" /><path d="M12 4v18" /></svg>
);
const TowelIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#b89565" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 10v6" /><path d="M9 10v6" /><rect width="16" height="20" x="4" y="2" rx="2" /><path d="M4 6h16" /></svg>
);
const ShowerIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#b89565" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v6" /><path d="M9 5h6" /><path d="M12 12v.01" /><path d="M9 14v.01" /><path d="M15 14v.01" /><path d="M12 16v.01" /><path d="M9 18v.01" /><path d="M15 18v.01" /></svg>
);
const LifeguardIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#b89565" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="7" r="4" /><path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" /><path d="M12 11v4" /><path d="M10 13h4" /></svg>
);

export default function PoolFacilities() {
    return (
        <section className="w-full bg-[#fbfaf8] py-16 md:py-24 font-sans selection:bg-[#b89565] selection:text-white">
            <div className="max-w-[1400px] mx-auto px-6 lg:px-12">

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                    <div>
                        <p className="text-[#b89565] text-xs font-bold uppercase tracking-[0.15em] mb-3">
                            POOL FACILITIES
                        </p>
                        <h2 className="text-[#0f2c23] text-3xl md:text-4xl lg:text-5xl font-serif leading-tight">
                            World-Class Amenities For Your Comfort
                        </h2>
                    </div>
                    <button className="border border-[#b89565]/40 text-[#0f2c23] hover:bg-[#b89565] hover:border-[#b89565] hover:text-white px-8 py-3 rounded-md text-[11px] font-bold uppercase tracking-wider transition-all duration-300">
                        VIEW ALL FACILITIES
                    </button>
                </div>
                <div className="flex flex-col lg:flex-row gap-5">

                    <div className="bg-white rounded-2xl shadow-[0_2px_15px_rgba(0,0,0,0.04)] border border-gray-100 overflow-hidden flex flex-col group">
                        <div className="relative h-44 w-full overflow-hidden">
                            <Image
                                src="/image/modern-house-swimming-pool-21978628.webp"
                                alt="Infinity Pool"
                                fill
                                className="object-cover transition-transform duration-700 group-hover:scale-105"
                            />

                            {/* FIXED POSITIONING: Now it will overlap the boundary of image and content */}
                            <div className="absolute top-[130px] left-5 w-11 h-11 bg-[#0f2c23] rounded-full flex items-center justify-center border-[4px] border-white z-10 shadow-lg">
                                <WavesIcon />
                            </div>
                        </div>
                        <div className="pt-8 pb-6 px-5 flex-grow">
                            <h4 className="text-[#0f2c23] font-bold text-[15px] mb-2">Infinity Pool</h4>
                            <p className="text-gray-500 text-[11px] leading-relaxed font-medium pr-2">
                                Crystal-clear infinity pool with panoramic resort views.
                            </p>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-[0_2px_15px_rgba(0,0,0,0.04)] border border-gray-100 overflow-hidden flex flex-col group">
                        <div className="relative h-44 w-full overflow-hidden">
                            <Image
                                src="/image/modern-house-swimming-pool-21978628.webp"
                                alt="Poolside Lounge"
                                fill
                                className="object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute top-[130px] left-5 w-11 h-11 bg-[#0f2c23] rounded-full flex items-center justify-center border-[4px] border-white z-10 shadow-lg">
                                <LoungeIcon />
                            </div>
                        </div>
                        <div className="pt-8 pb-6 px-5 flex-grow">
                            <h4 className="text-[#0f2c23] font-bold text-[15px] mb-2">Poolside Lounge</h4>
                            <p className="text-gray-500 text-[11px] leading-relaxed font-medium pr-2">
                                Premium lounging spaces with comfortable seating.
                            </p>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-[0_2px_15px_rgba(0,0,0,0.04)] border border-gray-100 overflow-hidden flex flex-col group">
                        <div className="relative h-44 w-full overflow-hidden">
                            <Image
                                src="/image/modern-house-swimming-pool-21978628.webp"
                                alt="Private Cabanas"
                                fill
                                className="object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute top-[130px] left-5 w-11 h-11 bg-[#0f2c23] rounded-full flex items-center justify-center border-[4px] border-white z-10 shadow-lg">
                                <TentIcon />
                            </div>
                        </div>
                        <div className="pt-8 pb-6 px-5 flex-grow">
                            <h4 className="text-[#0f2c23] font-bold text-[15px] mb-2">Private Cabanas</h4>
                            <p className="text-gray-500 text-[11px] leading-relaxed font-medium pr-2">
                                Exclusive cabanas for ultimate privacy and relaxation.
                            </p>
                        </div>
                    </div>
                    <div className="lg:w-[22.5%] bg-[#f6f4f0] rounded-2xl p-6 xl:p-8 flex flex-col justify-center gap-7">

                        <div className="flex gap-4 items-start">
                            <div className="shrink-0 mt-0.5"><TowelIcon /></div>
                            <div>
                                <h5 className="text-[#0f2c23] font-bold text-[13px] mb-1">Towels & Amenities</h5>
                                <p className="text-gray-500 text-[11px] font-medium leading-relaxed">
                                    Complimentary premium towels and bath amenities for your comfort.
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-4 items-start">
                            <div className="shrink-0 mt-0.5"><ShowerIcon /></div>
                            <div>
                                <h5 className="text-[#0f2c23] font-bold text-[13px] mb-1">Shower & Locker</h5>
                                <p className="text-gray-500 text-[11px] font-medium leading-relaxed">
                                    Clean shower and locker facilities available for all guests.
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-4 items-start">
                            <div className="shrink-0 mt-0.5"><LifeguardIcon /></div>
                            <div>
                                <h5 className="text-[#0f2c23] font-bold text-[13px] mb-1">Lifeguard Support</h5>
                                <p className="text-gray-500 text-[11px] font-medium leading-relaxed">
                                    Trained lifeguards ensure your safety at all times.
                                </p>
                            </div>
                        </div>

                    </div>

                    <div className="lg:w-[22.5%] bg-[#0f2c23] rounded-2xl p-6 xl:p-8 flex flex-col justify-center text-white shadow-xl">
                        <h3 className="font-serif text-[22px] mb-6 tracking-wide">Pool Timings</h3>

                        <div className="flex flex-col gap-5">
                            <div className="border-b border-white/10 pb-4">
                                <p className="text-[#b89565] text-xs font-bold mb-1.5 uppercase tracking-wider">Adult Pool</p>
                                <p className="text-gray-300 text-xs font-medium">06:00 AM - 10:00 PM</p>
                            </div>

                            <div className="border-b border-white/10 pb-4">
                                <p className="text-[#b89565] text-xs font-bold mb-1.5 uppercase tracking-wider">Kids Pool</p>
                                <p className="text-gray-300 text-xs font-medium">08:00 AM - 08:00 PM</p>
                            </div>

                            <div>
                                <p className="text-[#b89565] text-xs font-bold mb-1.5 uppercase tracking-wider">Pool Bar</p>
                                <p className="text-gray-300 text-xs font-medium">11:00 AM - 11:00 PM</p>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}
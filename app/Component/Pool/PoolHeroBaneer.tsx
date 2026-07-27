import Image from 'next/image';
import React from 'react';

const CalendarIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c19b62" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
);
const UserIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c19b62" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
);

export default function PoolHeroBanner() {
  return (
    <section className="relative w-full min-h-[90vh] flex flex-col justify-center pb-24 font-sans selection:bg-[#b89565] selection:text-white">

      <div className="absolute inset-0 z-0 bg-[#030906]">
        <Image
          src="/image/modern-house-swimming-pool-21978628.webp"
          alt="Luxury Infinity Pool"
          fill
          className="object-cover opacity-70"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#05110c]/95 via-[#05110c]/50 to-[#05110c]/80 z-10" />
      </div>

      <div className="relative z-20 w-full max-w-[1400px] mx-auto px-6 lg:px-12 flex flex-col lg:flex-row justify-between items-center gap-12 mt-16">

        <div className="w-full lg:w-[55%] text-white">
          <p className="text-[#c19b62] text-xs md:text-sm font-semibold tracking-[0.2em] uppercase mb-4">
            Swimming Pool
          </p>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-serif mb-4 leading-[1.1] tracking-wide">
            Luxury Infinity Pool
          </h1>
          <h2 className="text-[#c19b62] text-xl md:text-2xl font-serif mb-6 max-w-lg leading-snug tracking-wide">
            Immerse Yourself In Serenity <br className="hidden md:block" /> And Unforgettable Experiences
          </h2>
          <p className="text-gray-300 text-sm md:text-base leading-loose mb-10 max-w-md font-light">
            Dive into a world of relaxation and indulge in pure luxury at our infinity pool, designed for your comfort and unforgettable moments.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <button className="bg-[#c19b62] hover:bg-[#a88654] text-[#030906] px-8 py-3.5 rounded-sm text-sm font-bold tracking-wide transition-all duration-300">
              RESERVE STAY
            </button>
            <button className="bg-transparent border border-gray-500 hover:border-white text-white px-8 py-3.5 rounded-sm text-sm font-bold tracking-wide transition-all duration-300">
              VIEW GALLERY
            </button>
          </div>
        </div>
        <div className="w-full lg:w-[420px] bg-white/95 backdrop-blur-md border border-gray-100 rounded-2xl p-8 shadow-2xl">
          <h3 className="text-[22px] font-serif text-[#0f2c23] font-bold mb-6">
            Book Your Pool Experience
          </h3>

          <form className="space-y-5">

            <div className="flex gap-4">
             
              <div className="w-1/2 relative group">
                <label className="block text-gray-500 text-[11px] mb-1.5 font-medium uppercase tracking-wider">Check-in</label>
                <input
                  type="date"
                  defaultValue="2024-05-24"
                  className="w-full bg-gray-50 border border-gray-200 focus:border-[#b89565] focus:bg-white transition-colors text-[#0f2c23] font-medium text-sm rounded-lg py-3 pl-3 pr-10 outline-none cursor-pointer relative [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:top-0 [&::-webkit-calendar-picker-indicator]:left-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:z-10"
                />
                <div className="absolute right-3 top-[36px] pointer-events-none z-0">
                  <CalendarIcon />
                </div>
              </div>
              <div className="w-1/2 relative group">
                <label className="block text-gray-500 text-[11px] mb-1.5 font-medium uppercase tracking-wider">Check-out</label>
                <input
                  type="date"
                  defaultValue="2024-05-25"
                  className="w-full bg-gray-50 border border-gray-200 focus:border-[#b89565] focus:bg-white transition-colors text-[#0f2c23] font-medium text-sm rounded-lg py-3 pl-3 pr-10 outline-none cursor-pointer relative [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:top-0 [&::-webkit-calendar-picker-indicator]:left-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:z-10"
                />
                <div className="absolute right-3 top-[36px] pointer-events-none z-0">
                  <CalendarIcon />
                </div>
              </div>
            </div>

            <div className="relative group">
              <label className="block text-gray-500 text-[11px] mb-1.5 font-medium uppercase tracking-wider">Guests</label>
              <select className="w-full bg-gray-50 border border-gray-200 focus:border-[#b89565] focus:bg-white transition-colors text-[#0f2c23] font-medium text-sm rounded-lg py-3 pl-3 pr-10 appearance-none outline-none cursor-pointer">
                <option>2 Adults</option>
                <option>1 Adult</option>
                <option>3 Adults</option>
              </select>
              <div className="absolute right-3 top-[36px] pointer-events-none">
                <UserIcon />
              </div>
            </div>

            <div className="relative group">
              <label className="block text-gray-500 text-[11px] mb-1.5 font-medium uppercase tracking-wider">Experience Type</label>
              <select className="w-full bg-gray-50 border border-gray-200 focus:border-[#b89565] focus:bg-white transition-colors text-[#0f2c23] font-medium text-sm rounded-lg py-3 pl-3 pr-10 appearance-none outline-none cursor-pointer">
                <option>Day Access</option>
                <option>Night Party</option>
                <option>...</option>
              </select>
              <div className="absolute right-3 top-[36px] pointer-events-none">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#b89565" strokeWidth="1.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
              </div>
            </div>

            <button type="button" className="w-full bg-[#0f2c23] hover:bg-[#1a4034] text-white py-3.5 rounded-lg text-sm font-bold tracking-wide transition-all duration-300 mt-4 shadow-lg active:scale-[0.98]">
              CHECK AVAILABILITY
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-gray-100">
            <p className="text-gray-500 text-xs font-medium mb-1.5">Need help?</p>
            <div className="flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#b89565" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
              <span className="text-[#0f2c23] font-semibold text-sm tracking-wide">+91 98765 43210</span>
            </div>
          </div>
        </div>

      </div>

      <div className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 w-[90%] max-w-[1000px] z-30 hidden md:flex">
        <div className="w-full bg-white border border-gray-100 rounded-3xl px-10 py-6 flex items-center justify-between shadow-[0_20px_50px_-12px_rgba(0,0,0,0.2)]">

          <div className="flex items-center gap-4 group">
            <svg className="transition-colors group-hover:stroke-[#0f2c23]" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#b89565" strokeWidth="1.5"><path d="M2 12h20" /><path d="M4 16c1.5 0 2.5-1 4-1s2.5 1 4 1 2.5-1 4-1 2.5 1 4 1" /><path d="M4 20c1.5 0 2.5-1 4-1s2.5 1 4 1 2.5-1 4-1 2.5 1 4 1" /><path d="M9 12V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v8" /></svg>
            <div>
              <p className="text-[#0f2c23] text-[15px] font-semibold tracking-wide">25m</p>
              <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">Infinity Pool</p>
            </div>
          </div>

          <div className="w-px h-10 bg-gray-200"></div>

          <div className="flex items-center gap-4 group">
            <svg className="transition-colors group-hover:stroke-[#0f2c23]" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#b89565" strokeWidth="1.5"><path d="M8 22h8" /><path d="M12 16v6" /><path d="M4 4l8 12 8-12H4z" /><path d="M8 10h8" /></svg>
            <div>
              <p className="text-[#0f2c23] text-[15px] font-semibold tracking-wide">Pool</p>
              <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">Bar</p>
            </div>
          </div>

          <div className="w-px h-10 bg-gray-200"></div>

          <div className="flex items-center gap-4 group">
            <svg className="transition-colors group-hover:stroke-[#0f2c23]" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#b89565" strokeWidth="1.5"><path d="M4 22V8l8-4 8 4v14" /><path d="M4 8h16" /><path d="M12 4v18" /><path d="M8 22v-8" /><path d="M16 22v-8" /></svg>
            <div>
              <p className="text-[#0f2c23] text-[15px] font-semibold tracking-wide">Private</p>
              <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">Cabana</p>
            </div>
          </div>

          <div className="w-px h-10 bg-gray-200"></div>

          <div className="flex items-center gap-4 group">
            <svg className="transition-colors group-hover:stroke-[#0f2c23]" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#b89565" strokeWidth="1.5"><path d="M12 16a4 4 0 0 0 4-4h-8a4 4 0 0 0 4 4z" /><path d="M2 16h20" /><path d="M12 4v2" /><path d="M5 8l1.5 1.5" /><path d="M19 8l-1.5 1.5" /></svg>
            <div>
              <p className="text-[#0f2c23] text-[15px] font-semibold tracking-wide">Stunning</p>
              <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">Sunset View</p>
            </div>
          </div>

        </div>
      </div>

    </section>
  );
}
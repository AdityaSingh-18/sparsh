"use client";

import React from 'react';
import { CalendarDays, Clock, User, ChevronDown } from 'lucide-react';

export default function LightReservationBar() {
  return (
    // Solid light background (#FAF8F6), no images
    <section className="w-full bg-[#FAF8F6] py-14 font-sans border-y border-gray-200/60">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8">
        
        <div className="flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-6">
          
          {/* ========================================== */}
          {/* LEFT SIDE: Text Content                    */}
          {/* ========================================== */}
          <div className="w-full lg:w-1/3 flex flex-col text-center lg:text-left">
            <span className="text-[#b89565] text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
              Reservation
            </span>
            <h2 className="text-3xl md:text-[40px] font-serif text-[#0F2C23] mb-3 leading-tight">
              Reserve Your Table
            </h2>
            <p className="text-gray-500 text-[13px] md:text-sm font-medium">
              An unforgettable experience awaits.
            </p>
          </div>

          {/* ========================================== */}
          {/* RIGHT SIDE: Form & Button                  */}
          {/* ========================================== */}
          <div className="w-full lg:w-2/3 flex justify-center lg:justify-end">
            <form className="flex flex-col sm:flex-row flex-wrap xl:flex-nowrap items-center gap-4 lg:gap-5 w-full lg:w-auto">
              
              {/* 1. Date Input (Floating Label Box) */}
              <div className="relative w-full sm:w-[calc(50%-8px)] xl:w-44 border border-gray-300 rounded-[3px] bg-transparent group focus-within:border-[#b89565] transition-colors">
                <span className="absolute -top-[9px] left-3 bg-[#FAF8F6] px-1.5 text-[9px] font-bold text-gray-500 uppercase tracking-wider group-focus-within:text-[#b89565] transition-colors">
                  Date
                </span>
                <div className="flex items-center px-4 py-3.5">
                  <CalendarDays size={16} className="text-gray-500 mr-3" strokeWidth={2} />
                  <input 
                    type="text" 
                    placeholder="DD / MM / YYYY" 
                    onFocus={(e) => e.target.type = 'date'} 
                    onBlur={(e) => !e.target.value && (e.target.type = 'text')}
                    className="w-full bg-transparent text-[#0F2C23] text-sm outline-none placeholder-gray-400 cursor-pointer appearance-none [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer z-10"
                  />
                </div>
              </div>

              {/* 2. Time Dropdown */}
              <div className="relative w-full sm:w-[calc(50%-8px)] xl:w-44 border border-gray-300 rounded-[3px] bg-transparent group focus-within:border-[#b89565] transition-colors">
                <span className="absolute -top-[9px] left-3 bg-[#FAF8F6] px-1.5 text-[9px] font-bold text-gray-500 uppercase tracking-wider group-focus-within:text-[#b89565] transition-colors">
                  Time
                </span>
                <div className="flex items-center px-4 py-3.5">
                  <Clock size={16} className="text-gray-500 mr-3" strokeWidth={2} />
                  <select className="w-full bg-transparent text-[#0F2C23] text-sm outline-none cursor-pointer appearance-none">
                    <option value="" disabled selected className="text-gray-500">Select</option>
                    <option value="19:00">07:00 PM</option>
                    <option value="19:30">07:30 PM</option>
                    <option value="20:00">08:00 PM</option>
                    <option value="20:30">08:30 PM</option>
                    <option value="21:00">09:00 PM</option>
                  </select>
                  <ChevronDown size={14} className="text-gray-500 absolute right-4 pointer-events-none" />
                </div>
              </div>

              {/* 3. Guests Dropdown */}
              <div className="relative w-full sm:w-full xl:w-44 border border-gray-300 rounded-[3px] bg-transparent group focus-within:border-[#b89565] transition-colors">
                <span className="absolute -top-[9px] left-3 bg-[#FAF8F6] px-1.5 text-[9px] font-bold text-gray-500 uppercase tracking-wider group-focus-within:text-[#b89565] transition-colors">
                  Guests
                </span>
                <div className="flex items-center px-4 py-3.5">
                  <User size={16} className="text-gray-500 mr-3" strokeWidth={2} />
                  <select className="w-full bg-transparent text-[#0F2C23] text-sm outline-none cursor-pointer appearance-none">
                    <option value="2" selected>2 Guests</option>
                    <option value="1">1 Guest</option>
                    <option value="3">3 Guests</option>
                    <option value="4">4 Guests</option>
                    <option value="5+">5+ Guests</option>
                  </select>
                  <ChevronDown size={14} className="text-gray-500 absolute right-4 pointer-events-none" />
                </div>
              </div>

              {/* 4. Solid Black Button */}
              <button 
                type="button" 
                className="w-full sm:w-auto xl:w-auto bg-[#0F2C23] hover:bg-[#1a4034] text-white text-[10px] font-bold uppercase tracking-widest py-4 px-8 rounded-[3px] transition-all duration-300 shadow-md active:scale-95 shrink-0 ml-0 xl:ml-2"
              >
                RESERVE TABLE
              </button>

            </form>
          </div>

        </div>
      </div>
    </section>
  );
}
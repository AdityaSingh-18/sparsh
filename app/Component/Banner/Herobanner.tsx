"use client";

import React, { useState, forwardRef } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format } from 'date-fns';
import {
  ArrowRight,
  Play,
  Calendar,
  Users,
  DoorOpen,
  X
} from 'lucide-react';
import Link from 'next/link';

// --- Custom Number Input Component ---
interface NumberInputProps {
  label: string;
  value: number | string;
  onChange: (val: string) => void;
  onBlur: () => void;
  icon: React.ReactNode;
  suffix: string;
}

const CustomNumberInput: React.FC<NumberInputProps> = ({ label, value, onChange, onBlur, icon, suffix }) => (
  <div className="flex items-center gap-3 w-35 group">
    <div className="text-gray-400 shrink-0 transition-colors group-hover:text-[#0F2C23]">
      {icon}
    </div>
    <div className="flex flex-col w-full">
      <label className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-0.5 group-focus-within:text-gray-700 transition-colors cursor-text">
        {label}
      </label>
      <div className="flex items-center text-sm sm:text-base text-gray-900 font-semibold transition-colors group-focus-within:text-[#0f2c23]">
        <input
          type="number"
          min="1"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className="bg-transparent outline-none w-8 p-0 border-none hide-arrows font-semibold placeholder-gray-300"
          placeholder="1"
        />
        <span>{suffix}{Number(value) > 1 ? 's' : ''}</span>
      </div>
    </div>
  </div>
);

// --- Custom Date Input for React-DatePicker ---
const CustomDateInput = forwardRef<HTMLButtonElement, any>(({ value, onClick }, ref) => (
  <button
    className="text-sm sm:text-base text-gray-900 font-semibold bg-transparent outline-none cursor-pointer text-left p-0 border-none hover:text-[#0f2c23] transition-colors whitespace-nowrap"
    onClick={onClick}
    ref={ref}
  >
    {value || "Select Date"}
  </button>
));
CustomDateInput.displayName = 'CustomDateInput';

// --- Main Component ---
export default function Herobanner() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [checkIn, setCheckIn] = useState<Date | null>(today);
  const [checkOut, setCheckOut] = useState<Date | null>(tomorrow);
  const [guests, setGuests] = useState<number | string>(2);
  const [rooms, setRooms] = useState<number | string>(1);

  // State for Mobile Modal
  const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);

  const handleGuestsBlur = () => {
    const val = Number(guests);
    if (isNaN(val) || val < 1) setGuests(1);
  };

  const handleRoomsBlur = () => {
    const val = Number(rooms);
    if (isNaN(val) || val < 1) setRooms(1);
  };

  const handleCheckAvailability = () => {
    setIsMobileModalOpen(false); // Close modal on submit if open
    alert(
      `Searching Availability:\n\n` +
      `Check In: ${checkIn ? format(checkIn, 'dd MMM, yyyy') : 'Not selected'}\n` +
      `Check Out: ${checkOut ? format(checkOut, 'dd MMM, yyyy') : 'Not selected'}\n` +
      `Guests: ${guests}\n` +
      `Rooms: ${rooms}`
    );
  };

  return (
    <div className="relative w-full min-h-[100vh]  overflow-hidden flex flex-col justify-end items-center bg-gray-900 font-sans selection:bg-[#b89565] selection:text-white">

      {/* BACKGROUND VIDEO SETUP */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source
            src="/video/IMG_4499.MP4"
            type="video/MP4"
          />
        </video>
        {/* Elegant Dual-Layer Dark Backdrop mask for maximum copy contrast */}
        <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px]"></div>
        <div className="absolute inset-0 bg-[#0F2C23]/30"></div>
      </div>

      {/* Main Centered Content Container */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 lg:pb-20 flex flex-col items-center justify-end text-center">

        {/* Centralized Text Content */}
        <div className="flex flex-col items-center space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-1000">

          <p className="text-[#b89565] font-semibold text-shadow-sm tracking-[0.3em] text-xs sm:text-sm uppercase">
            ESCAPE. RECHARGE. RECONNECT.
          </p>

          <h1 className="text-5xl sm:text-4xl md:text-5xl text-shadow-sm font-serif font-extralight tracking-wider text-white leading-tight uppercase">
            EXPERIENCE SPARSH CANOPY RESORT
          </h1>

          <div className="w-16 h-[2px] bg-[#b89565] my-1 rounded-full"></div>

          {/* Centered One-Line Luxury Paragraph */}
          <p className="text-white/90 mt-2 text-sm sm:text-base md:text-lg max-w-3xl font-light tracking-wide leading-relaxed">
            A premium private pool resort featuring 15 elegant rooms, stunning poolside party lawns, and complete bespoke catering freedom.
          </p>

          {/* Centered Action CTAs */}
          {/* <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6 w-full sm:w-auto">
            <Link 
              href="/Rooms" 
              className="w-full sm:w-auto flex items-center justify-center gap-3 bg-[#b89565] hover:bg-[#b89565]/90 text-white px-8 py-4 rounded-xl hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-300 shadow-xl group text-xs font-bold uppercase tracking-widest"
            >
              <span className="tracking-widest">Explore Rooms</span>
              <div className="border border-white/20 rounded-full p-1 group-hover:bg-white/10 transition-colors">
                <ArrowRight size={12} />
              </div>
            </Link>
            
            <button className="w-full sm:w-auto flex items-center justify-center gap-3 text-white hover:text-[#b89565] transition-colors px-6 py-4 group text-xs font-bold uppercase tracking-widest">
              <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white/20 group-hover:border-[#b89565] transition-all duration-300">
                <Play size={12} className="ml-0.5 animate-pulse" fill="currentColor" />
              </div>
              <span>Watch Video</span>
            </button>
          </div> */}
        </div>

      </div>

      {/* --- Desktop Booking Bar & Mobile Trigger --- */}


      {/* --- MOBILE MODAL OVERLAY --- */}
      {isMobileModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 backdrop-blur-sm md:hidden animate-in fade-in duration-300">
          <div className="bg-white w-full rounded-t-3xl p-6 pb-8 animate-in slide-in-from-bottom-full duration-300 shadow-2xl">

            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-[#0f2c23]">Your Stay</h2>
              <button
                onClick={() => setIsMobileModalOpen(false)}
                className="p-2 bg-gray-100 rounded-full text-gray-500 hover:text-gray-900 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Mobile Inputs Layout */}
            <div className="flex flex-col gap-6">

              <div className="flex justify-between items-center border-b border-gray-100 pb-4 group">
                <div className="flex gap-4 items-center">
                  <Calendar className="text-gray-400 group-focus-within:text-[#0f2c23]" size={24} strokeWidth={1.5} />
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-0.5">Check In</span>
                    <DatePicker
                      selected={checkIn}
                      onChange={(date: Date | null) => {
                        setCheckIn(date);
                        if (date && checkOut && date >= checkOut) {
                          const newOut = new Date(date);
                          newOut.setDate(newOut.getDate() + 1);
                          setCheckOut(newOut);
                        }
                      }}
                      minDate={today}
                      dateFormat="dd MMM, yyyy"
                      customInput={<CustomDateInput />}
                      withPortal
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center border-b border-gray-100 pb-4 group">
                <div className="flex gap-4 items-center">
                  <Calendar className="text-gray-400 group-focus-within:text-[#0f2c23]" size={24} strokeWidth={1.5} />
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-0.5">Check Out</span>
                    <DatePicker
                      selected={checkOut}
                      onChange={(date: Date | null) => setCheckOut(date)}
                      minDate={checkIn || today}
                      dateFormat="dd MMM, yyyy"
                      customInput={<CustomDateInput />}
                      withPortal
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center border-b border-gray-100 pb-4">
                <CustomNumberInput
                  label="Guests"
                  value={guests}
                  onChange={setGuests}
                  onBlur={handleGuestsBlur}
                  icon={<Users size={24} strokeWidth={1.5} />}
                  suffix="Guest"
                />
              </div>

              <div className="flex justify-between items-center pb-2">
                <CustomNumberInput
                  label="Rooms"
                  value={rooms}
                  onChange={setRooms}
                  onBlur={handleRoomsBlur}
                  icon={<DoorOpen size={24} strokeWidth={1.5} />}
                  suffix="Room"
                />
              </div>

              <button
                onClick={handleCheckAvailability}
                className="w-full bg-[#0f2c23] text-white px-8 py-4 rounded-2xl hover:bg-[#b89565] transition-all duration-300 font-semibold text-base mt-2 shadow-lg active:scale-95"
              >
                Search Availability
              </button>

            </div>
          </div>
        </div>
      )}

      {/* Global Overrides and native spin-button hiding */}
      <style dangerouslySetInnerHTML={{
        __html: `
        /* Hide browser default number arrows */
        .hide-arrows::-webkit-outer-spin-button,
        .hide-arrows::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        .hide-arrows {
          -moz-appearance: textfield;
        }

        /* React DatePicker Styles */
        .react-datepicker-popper {
          z-index: 110 !important; 
        }
        .react-datepicker {
          font-family: inherit !important;
          border: 1px solid #f3f4f6 !important;
          border-radius: 1.5rem !important;
          box-shadow: 0 20px 50px -12px rgba(0,0,0,0.15) !important;
          overflow: hidden;
        }
        .checkin-popper {
          margin-left: 25px!important;
        }
        .checkout-popper {
          margin-left: -32px !important;
        }
        .react-datepicker__header {
          background-color: #f8f5f0 !important;
          border-bottom: 1px solid #e5e7eb !important;
          padding-top: 1rem !important;
        }
        .react-datepicker__current-month {
          color: #0f2c23 !important;
          font-weight: 700 !important;
        }
        .react-datepicker__day-name {
          color: #6b7280 !important;
          font-weight: 600 !important;
        }
        .react-datepicker__day {
          color: #374151 !important;
          border-radius: 0.5rem !important;
          transition: all 0.2s;
        }
        .react-datepicker__day:hover:not(.react-datepicker__day--disabled) {
          background-color: #f3f4f6 !important;
          color: #0f2c23 !important;
        }
        .react-datepicker__day--selected, .react-datepicker__day--keyboard-selected {
          background-color: #0f2c23 !important;
          color: white !important;
          font-weight: 600 !important;
        }
        .react-datepicker__day--disabled {
          color: #d1d5db !important;
          cursor: not-allowed !important;
        }
      `}} />
    </div>
  );
}
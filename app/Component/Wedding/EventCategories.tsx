"use client";

import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X, Search, ChevronDown, Check, RefreshCw, CalendarRange, Users, Sparkles } from 'lucide-react';

export default function ExploreEvents() {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<{title: string, type: string} | null>(null);

  const events = [
    {
      id: 1,
      title: "Wedding Events",
      type: "wedding",
      description: "Exchange vows in a breathtaking outdoor canopy setting or within our magnificent high-ceiling banquet halls.",
      image: "/image/image.png",
    },
    {
      id: 2,
      title: "Birthday Parties",
      type: "party",
      description: "Celebrate milestone moments with fine luxury dining arrangements, artisanal mocktails, and curated live themes.",
      image: "/image/image.png",
    },
    {
      id: 3,
      title: "Poolside Galas",
      type: "party",
      description: "Unwind along our sparkling crystal waters matching ambient accent lighting layouts with tailored setups.",
      image: "/image/image.png",
    },
    {
      id: 4,
      title: "Corporate Events",
      type: "corporate",
      description: "Sophisticated open layouts ideal for private executive strategy sessions, company retreats, and networking dinners.",
      image: "/image/image.png",
    }
  ];

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = window.innerWidth < 768 ? 300 : 420;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const openModal = (event: typeof events[0]) => {
    setSelectedEvent(event);
    setIsModalOpen(true);
  };

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isModalOpen]);

  // Clean Modern Luxury Input Field Base System
  const inputWrapperClass = "relative flex items-center border-b border-gray-200 py-3 focus-within:border-[#b89565] transition-all duration-300 w-full";
  const inputBaseClass = "w-full outline-none bg-transparent text-sm text-[#0F2C23] placeholder-gray-400 font-light";

  return (
    <>
      <section className="w-full bg-[#FCFAF5] py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          
          {/* Section Heading Module */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <span className="text-[#b89565] font-semibold tracking-[0.2em] text-xs uppercase block mb-3">
                Signature Gatherings
              </span>
              <h2 className="text-3xl md:text-5xl font-serif text-[#0F2C23] tracking-tight">
                Explore Our Curated Spaces
              </h2>
            </div>
            
            {/* Elegant Custom Navigation Controls */}
            <div className="flex gap-3 self-end">
              <button 
                onClick={() => scroll('left')}
                className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:text-white hover:bg-[#0F2C23] hover:border-[#0F2C23] transition-all duration-300"
                aria-label="Scroll Left"
              >
                <ChevronLeft size={20} strokeWidth={1.5} />
              </button>
              <button 
                onClick={() => scroll('right')}
                className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:text-white hover:bg-[#0F2C23] hover:border-[#0F2C23] transition-all duration-300"
                aria-label="Scroll Right"
              >
                <ChevronRight size={20} strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Cards Carousel Viewport */}
          <div 
            ref={scrollRef}
            className="flex gap-8 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-12 pt-2 px-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            {events.map((event) => (
              <div 
                key={event.id} 
                className="bg-white rounded-2xl border border-gray-100/70 shadow-[0_10px_30px_rgba(0,0,0,0.02)] flex flex-col shrink-0 w-[290px] md:w-[380px] snap-start overflow-hidden group transition-all duration-500 hover:shadow-[0_20px_50px_rgba(15,44,35,0.06)] hover:-translate-y-1.5"
              >
                {/* Media Wrapper */}
                <div className="relative w-full h-60 md:h-72 overflow-hidden bg-gray-100">
                  <Image 
                    src={event.image} 
                    alt={event.title} 
                    fill 
                    className="object-cover transition-transform duration-1000 group-hover:scale-105" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>
                
                {/* Typography Container */}
                <div className="p-8 flex flex-col items-start flex-grow">
                  <h3 className="text-2xl font-serif text-[#0F2C23] mb-3 group-hover:text-[#b89565] transition-colors duration-300">
                    {event.title}
                  </h3>
                  <p className="text-[13px] text-gray-500 mb-8 leading-relaxed font-light flex-grow">
                    {event.description}
                  </p>
                  
                  <button 
                    onClick={() => openModal(event)}
                    className="group/btn flex items-center gap-3 w-full justify-center py-3.5 bg-gray-50 hover:bg-[#0F2C23] border border-gray-100 hover:border-[#0F2C23] text-[#0F2C23] hover:text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-all duration-300"
                  >
                    <span>Request Proposal</span>
                    <ChevronRight size={14} className="transform group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ========================================= */}
      {/* --- PREMIUM COMPREHENSIVE PROPOSAL MODAL --- */}
      {/* ========================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-md p-4 sm:p-6 transition-all">
          <div className="absolute inset-0" onClick={() => setIsModalOpen(false)}></div>

          {/* Form Window */}
          <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl p-8 md:p-12 animate-in fade-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto [&::-webkit-scrollbar]:hidden">
            
            {/* Top Navigation */}
            <div className="flex justify-between items-center mb-10 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2 text-[#b89565]">
                <Sparkles size={16} />
                <span className="text-xs font-bold uppercase tracking-widest">Event Inquiries</span>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-[#b89565] hover:bg-gray-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Main Title Banner */}
            <div className="mb-12">
              <h2 className="text-3xl md:text-4xl font-serif text-[#0F2C23] tracking-tight mb-2">
                {selectedEvent?.type === 'wedding' ? 'Plan Your Luxury Wedding' : `Setup Your ${selectedEvent?.title}`}
              </h2>
              <p className="text-xs text-gray-500 font-light">
                Provide your custom event metrics below. Our dedicated reservations advisor will build your custom layout proposal package.
              </p>
            </div>

            {/* Dynamic Submission Engine Form */}
            <form className="space-y-8">
              
              {/* Context Row 1: Dual Columns conditional logic */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {selectedEvent?.type === 'wedding' ? (
                  <>
                    <div className={inputWrapperClass}>
                      <input type="text" placeholder="Groom's Full Name *" required className={inputBaseClass} />
                    </div>
                    <div className={inputWrapperClass}>
                      <input type="text" placeholder="Bride's Full Name *" required className={inputBaseClass} />
                    </div>
                  </>
                ) : (
                  <>
                    <div className={inputWrapperClass}>
                      <input type="text" placeholder="Host Organiser / Corporate Entity *" required className={inputBaseClass} />
                    </div>
                    <div className={inputWrapperClass}>
                      <input type="text" placeholder="Primary Contact Person *" required className={inputBaseClass} />
                    </div>
                  </>
                )}
              </div>

              {/* Context Row 2: Triple Multi Column Form Blocks */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className={inputWrapperClass}>
                  <input type="text" placeholder="Your Name *" required className={inputBaseClass} />
                </div>
                <div className={inputWrapperClass}>
                  <input type="email" placeholder="Email Address *" required className={inputBaseClass} />
                </div>
                
                {/* Clean International Mobile System Layout */}
                <div className={inputWrapperClass}>
                  <span className="flex items-center gap-1 text-xs text-gray-400 mr-3 shrink-0 font-medium bg-gray-50 px-2 py-0.5 rounded border border-gray-100">
                    🇮🇳 +91
                  </span>
                  <input type="tel" placeholder="Mobile Number *" required className={inputBaseClass} />
                </div>
              </div>

              {/* Context Row 3: Event Destination Anchor */}
              <div className={inputWrapperClass}>
                <Search size={15} className="text-gray-400 mr-3 shrink-0" />
                <input type="text" placeholder="Preferred Gathering Zone (e.g., Main Lawn, Poolside, Banquet) *" required className={inputBaseClass} />
              </div>

              {/* Context Row 4: Chrono Metrics Block */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className={inputWrapperClass}>
                  <CalendarRange size={15} className="text-gray-400 mr-3 shrink-0" />
                  <input 
                    type="text" 
                    placeholder="Planned Event Date *" 
                    required
                    onFocus={(e) => e.target.type = 'date'} 
                    onBlur={(e) => !e.target.value && (e.target.type = 'text')} 
                    className={inputBaseClass} 
                  />
                </div>
                
                <div className={inputWrapperClass}>
                  <Users size={15} className="text-gray-400 mr-3 shrink-0" />
                  <select required className={`${inputBaseClass} appearance-none pr-6 cursor-pointer`}>
                    <option value="" disabled selected>Expected Guest Attendance *</option>
                    <option value="50-100">50 to 100 Guests</option>
                    <option value="100-300">100 to 300 Guests</option>
                    <option value="300-500">300 to 500 Guests</option>
                    <option value="500+">More than 500 Guests</option>
                  </select>
                  <ChevronDown size={14} className="absolute right-0 text-gray-400 pointer-events-none" />
                </div>
              </div>

              {/* Context Row 5: Luxury Private Inventory Addons Toggle */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-gray-50/60 p-4 rounded-xl border border-gray-100/80">
                <span className="text-xs font-medium text-[#0F2C23] tracking-wider uppercase">Include Dedicated Luxury Room Inventory Block?</span>
                <div className="flex items-center gap-6">
                  
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input type="radio" name="rooms_allocated" className="peer hidden" />
                    <div className="w-4 h-4 rounded-full border border-gray-300 flex items-center justify-center transition-all peer-checked:border-[#b89565] peer-checked:bg-[#b89565]">
                      <div className="w-1.5 h-1.5 rounded-full bg-white opacity-0 peer-checked:opacity-100 transition-opacity" />
                    </div>
                    <span className="text-xs text-gray-600 font-light group-hover:text-[#0F2C23]">Yes, requires stay</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input type="radio" name="rooms_allocated" defaultChecked className="peer hidden" />
                    <div className="w-4 h-4 rounded-full border border-gray-300 flex items-center justify-center transition-all peer-checked:border-[#b89565] peer-checked:bg-[#b89565]">
                      <div className="w-1.5 h-1.5 rounded-full bg-white opacity-0 peer-checked:opacity-100 transition-opacity" />
                    </div>
                    <span className="text-xs text-gray-600 font-light group-hover:text-[#0F2C23]">No, event venue only</span>
                  </label>

                </div>
              </div>

              {/* Context Row 6: Geography Data Dropdown Modules */}
              <div className="space-y-3">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-widest">Origin/Current Location</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className={inputWrapperClass}>
                    <select required className={`${inputBaseClass} appearance-none cursor-pointer`}>
                      <option value="" disabled selected>Country *</option>
                      <option value="IN">India</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-0 text-gray-400 pointer-events-none" />
                  </div>
                  <div className={inputWrapperClass}>
                    <select required className={`${inputBaseClass} appearance-none cursor-pointer`}>
                      <option value="" disabled selected>State *</option>
                      <option value="RJ">Rajasthan</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-0 text-gray-400 pointer-events-none" />
                  </div>
                  <div className={inputWrapperClass}>
                    <select className={`${inputBaseClass} appearance-none cursor-pointer`}>
                      <option value="" disabled selected>City</option>
                      <option value="JP">Jaipur</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-0 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Context Row 7: Special Instructions Field */}
              <div className={inputWrapperClass}>
                <input type="text" placeholder="Share specific thematic requirements, staging setups, or food preferences..." className={inputBaseClass} />
              </div>

              {/* Context Row 8: Explicit Compliance Verification */}
              <div className="pt-2">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <input type="checkbox" required className="peer hidden" />
                  <div className="w-4 h-4 rounded border border-gray-300 flex items-center justify-center transition-colors peer-checked:bg-[#0F2C23] peer-checked:border-[#0F2C23] shrink-0 mt-0.5">
                    <Check size={10} strokeWidth={3} className="text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
                  </div>
                  <span className="text-xs text-gray-500 font-light leading-relaxed group-hover:text-gray-700">
                    I authorize the resort planning desk to process this data in compliance with the venue's corporate <span className="text-[#b89565] underline hover:text-[#a38050]">Privacy Guidelines</span>.
                  </span>
                </label>
              </div>

              {/* Context Row 9: Anti-Spam reCAPTCHA System Layout */}
              <div className="flex justify-start pt-2">
                <div className="border border-gray-100 bg-gray-50/80 px-4 py-3 rounded-xl flex items-center justify-between w-64 shadow-sm">
                  <div className="flex items-center gap-3">
                    <input type="checkbox" required className="w-5 h-5 rounded border-gray-300 cursor-pointer accent-[#0F2C23]" />
                    <span className="text-xs text-gray-600 font-medium">I am not a robot</span>
                  </div>
                  <div className="flex flex-col items-center opacity-70">
                    <RefreshCw size={18} className="text-blue-600 mb-0.5" strokeWidth={2.5}/>
                    <span className="text-[8px] text-gray-400 tracking-tighter">reCAPTCHA</span>
                  </div>
                </div>
              </div>

              {/* Context Row 10: Complete Submission Event Action Button */}
              <div className="pt-4 flex justify-end">
                <button 
                  type="submit" 
                  className="w-full sm:w-auto bg-[#0F2C23] hover:bg-[#b89565] text-white px-10 py-4 rounded-xl text-xs font-bold uppercase tracking-[0.15em] transition-all duration-300 shadow-xl active:scale-[0.98]"
                >
                  Generate Proposal Package
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </>
  );
}
"use client";

import Image from 'next/image';
import React, { useRef } from 'react';
import { CalendarDays, ChevronRight, ChevronLeft } from 'lucide-react';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'outline-dark' | 'outline-gold' | 'outline-white' | 'solid-gold';
  className?: string;
}

const Button: React.FC<ButtonProps> = ({ children, variant = 'outline-dark', className = '' }) => {
  const baseClasses = "px-8 py-3.5 text-[12px] font-bold uppercase tracking-wider rounded-lg transition-all duration-300 whitespace-nowrap shadow-sm active:scale-[0.98]";
  
  const variants = {
    'outline-dark': "border-2 border-[#0F2C23] text-[#0F2C23] hover:bg-[#0F2C23] hover:text-white",
    'outline-gold': "border-2 border-[#b89565] text-[#b89565] hover:bg-[#b89565] hover:text-white",
    'outline-white': "border-2 border-white text-white hover:bg-white hover:text-[#b89565]",
    'solid-gold': "bg-[#b89565] text-white hover:bg-[#a38050] hover:shadow-md"
  };

  return (
    <button className={`${baseClasses} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

interface EventCardProps {
  image: string;
  title: string;
  dateTime: string;
}

const EventCard: React.FC<EventCardProps> = ({ image, title, dateTime }) => (
  <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-5 text-center border border-gray-100/50 flex flex-col items-center shrink-0 w-[300px] md:w-[350px] snap-start hover:shadow-[0_8px_30px_rgb(184,149,101,0.15)] transition-shadow duration-300">
    <div className="relative w-full h-48 md:h-56 mb-6 rounded-xl overflow-hidden group">
      <Image src={image} alt={title} fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
    </div>
    <h4 className="text-xl font-bold text-[#0F2C23] mb-3 leading-tight flex-grow">{title}</h4>
    <div className="flex items-center justify-center gap-2 text-[14px] text-gray-500 mb-6 font-medium bg-gray-50 py-2 px-4 rounded-full w-full">
      <CalendarDays size={18} className="text-[#b89565]" />
      <span>{dateTime}</span>
    </div>
    <Button variant="outline-gold" className="w-full">
      BOOK TICKET
    </Button>
  </div>
);

// --- Main Section Component ---
export default function PoolEvents() {
  const eventsScrollRef = useRef<HTMLDivElement>(null);

  const eventData = [
    { image: '/image/modern-house-swimming-pool-21978628.webp', title: 'Sunset Pool Party', dateTime: '25 May 2024 | 4:00 PM' },
    { image: '/image/modern-house-swimming-pool-21978628.webp', title: 'DJ Night Pool Event', dateTime: '01 Jun 2024 | 6:00 PM' },
    { image: '/image/modern-house-swimming-pool-21978628.webp', title: 'Private Birthday Bash', dateTime: '15 Jun 2024 | 8:00 PM' },
    { image: '/image/modern-house-swimming-pool-21978628.webp', title: 'Corporate Pool Gathering', dateTime: '22 Jun 2024 | 5:00 PM' },
    { image: '/image/modern-house-swimming-pool-21978628.webp', title: 'Weekend Chill Vibes', dateTime: '29 Jun 2024 | 2:00 PM' },
  ];

  const scroll = (direction: 'left' | 'right') => {
    if (eventsScrollRef.current) {
      const scrollAmount = window.innerWidth < 768 ? 320 : 380; 
      eventsScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section className="w-full bg-[#FAF8F6] py-20 lg:py-28 font-sans selection:bg-[#b89565] selection:text-white">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 relative">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-12 h-0.5 bg-[#b89565]"></span>
              <p className="text-[#b89565] text-xs font-bold uppercase tracking-[0.2em]">
                Discover Magic
              </p>
            </div>
            <h2 className="text-[#0F2C23] text-4xl lg:text-5xl xl:text-6xl font-serif leading-tight mb-4">
              Unforgettable <span className="text-[#b89565] italic">Poolside</span> Events
            </h2>
            <p className="text-gray-500 text-lg">
              Immerse yourself in our exclusive pool events. From sun-kissed afternoon parties to electrifying DJ nights under the stars.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0">
            {/* Scroll Navigation Buttons */}
            <div className="flex gap-2 hidden sm:flex mr-4">
              <button 
                onClick={() => scroll('left')}
                className="w-12 h-12 rounded-full border border-gray-300 flex items-center justify-center text-gray-500 hover:bg-[#b89565] hover:text-white hover:border-[#b89565] transition-all duration-300 focus:outline-none"
              >
                <ChevronLeft size={24} strokeWidth={2} />
              </button>
              <button 
                onClick={() => scroll('right')}
                className="w-12 h-12 rounded-full border border-gray-300 flex items-center justify-center text-gray-500 hover:bg-[#b89565] hover:text-white hover:border-[#b89565] transition-all duration-300 focus:outline-none"
              >
                <ChevronRight size={24} strokeWidth={2} />
              </button>
            </div>

            <Button variant="solid-gold">
              VIEW ALL EVENTS
            </Button>
          </div>
        </div>

        {/* Carousel Section */}
        <div className="relative group -mx-6 px-6 lg:mx-0 lg:px-0">
          <div 
            ref={eventsScrollRef}
            className="flex gap-6 lg:gap-8 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-12 pt-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            {eventData.map((event, index) => (
              <EventCard key={index} {...event} />
            ))}
          </div>

          {/* Mobile Only Scroll Buttons Overlay (Optional, but good for UX) */}
          <div className="flex sm:hidden justify-center gap-4 mt-2">
            <button 
              onClick={() => scroll('left')}
              className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-gray-500 hover:bg-[#b89565] hover:text-white transition-all"
            >
              <ChevronLeft size={20} />
            </button>
            <button 
              onClick={() => scroll('right')}
              className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-gray-500 hover:bg-[#b89565] hover:text-white transition-all"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}
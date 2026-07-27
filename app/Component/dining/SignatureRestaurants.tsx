"use client";

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

export default function SignatureRestaurants() {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Restaurant Data
  const restaurants = [
    {
      id: 1,
      title: "The Grand Pavilion",
      description: "Multi-cuisine fine dining",
      image: "/image/image.png", // Update this path
      link: "/dining/grand-pavilion"
    },
    {
      id: 2,
      title: "Poolside Lounge",
      description: "Relaxed luxury by the pool",
      image: "/image/image.png", // Update this path
      link: "/dining/poolside-lounge"
    },
    {
      id: 3,
      title: "Rooftop Bar & Grill",
      description: "Panoramic views & crafted cocktails",
      image: "/image/image.png", // Update this path
      link: "/dining/rooftop-bar"
    },
    {
      id: 4,
      title: "Spice Route",
      description: "Authentic regional Indian flavors",
      image: "/image/image.png", // Update this path
      link: "/dining/spice-route"
    }
  ];

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = window.innerWidth < 768 ? 300 : 400;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section className="w-full bg-[#FAF8F6] py-24 font-sans relative overflow-hidden">
      
      {/* Subtle background decoration */}
      <div className="absolute left-0 top-1/4 w-64 h-64 bg-[#b89565]/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-[1400px] mx-auto px-4 md:px-8">
        
        {/* ========================================== */}
        {/* HEADER SECTION                             */}
        {/* ========================================== */}
        <div className="text-center mb-14">
          <div className="flex items-center justify-center gap-4 mb-3">
            <div className="w-8 h-[1px] bg-[#b89565]"></div>
            <span className="text-[#b89565] text-[11px] md:text-xs font-bold uppercase tracking-[0.2em]">
              Our Signature Restaurants
            </span>
            <div className="w-8 h-[1px] bg-[#b89565]"></div>
          </div>
          <h2 className="text-3xl md:text-[40px] font-serif text-[#0F2C23] font-medium">
            Distinctive Dining Destinations
          </h2>
        </div>

        {/* ========================================== */}
        {/* SLIDER WRAPPER (Left/Right Arrows)         */}
        {/* ========================================== */}
        <div className="relative group">
          
          {/* Left Arrow */}
          <button 
            onClick={() => scroll('left')}
            className="hidden md:flex absolute -left-5 lg:-left-6 top-[45%] -translate-y-1/2 z-10 w-12 h-12 bg-white border border-gray-100 shadow-[0_4px_15px_rgba(0,0,0,0.05)] rounded-full items-center justify-center text-gray-400 hover:text-[#b89565] hover:border-[#b89565] transition-all duration-300"
          >
            <ChevronLeft size={24} strokeWidth={1.5} />
          </button>

          {/* Cards Scroll View */}
          <div 
            ref={scrollRef}
            className="flex gap-5 md:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-6 pt-2 px-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            {restaurants.map((restaurant) => (
              <div 
                key={restaurant.id} 
                className="relative rounded-2xl overflow-hidden shrink-0 w-[250px] md:w-[300px] lg:w-[429px] h-[300px] md:h-[300px] snap-start group shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_30px_rgba(184,149,101,0.15)] transition-all duration-300"
              >
                {/* Image */}
                <Image 
                  src={restaurant.image} 
                  alt={restaurant.title} 
                  fill 
                  className="object-cover transition-transform duration-700 group-hover:scale-105" 
                />
                
                {/* Dark Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F2C23]/95 via-[#0F2C23]/40 to-transparent"></div>
                
                {/* Content (Bottom Left) */}
                <div className="absolute bottom-0 left-0 p-6 md:p-8 w-full flex flex-col justify-end">
                  <h3 className="text-2xl font-serif text-white mb-1.5 drop-shadow-md">
                    {restaurant.title}
                  </h3>
                  <p className="text-[13px] text-gray-300 mb-5 font-light">
                    {restaurant.description}
                  </p>
                  
                  {/* Discover Link */}
                  <Link 
                    href={restaurant.link}
                    className="inline-flex items-center gap-2 text-[#b89565] text-[10px] font-bold uppercase tracking-widest group/link w-fit"
                  >
                    DISCOVER
                    <ArrowRight size={14} strokeWidth={2.5} className="transition-transform duration-300 group-hover/link:translate-x-1.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Right Arrow */}
          <button 
            onClick={() => scroll('right')}
            className="hidden md:flex absolute -right-5 lg:-right-6 top-[45%] -translate-y-1/2 z-10 w-12 h-12 bg-white border border-gray-100 shadow-[0_4px_15px_rgba(0,0,0,0.05)] rounded-full items-center justify-center text-gray-400 hover:text-[#b89565] hover:border-[#b89565] transition-all duration-300"
          >
            <ChevronRight size={24} strokeWidth={1.5} />
          </button>
        </div>

        {/* ========================================== */}
        {/* PAGINATION DOTS (Bottom Center)            */}
        {/* ========================================== */}
        <div className="flex items-center justify-center gap-3 mt-8">
          <div className="w-2 h-2 rounded-full border border-[#b89565] transition-colors hover:bg-[#b89565] cursor-pointer"></div>
          <div className="w-2 h-2 rounded-full border border-[#b89565] transition-colors hover:bg-[#b89565] cursor-pointer"></div>
          <div className="w-2 h-2 rounded-full border border-[#b89565] transition-colors hover:bg-[#b89565] cursor-pointer"></div>
          {/* Active Dot indicator */}
          <div className="w-2 h-2 rounded-full bg-[#0F2C23]"></div>
          <div className="w-2 h-2 rounded-full bg-[#b89565]"></div>
        </div>

      </div>
    </section>
  );
}
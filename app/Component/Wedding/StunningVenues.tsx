"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Users } from 'lucide-react';

export default function StunningVenues() {
  
  const mainVenue = {
    title: "The Grand Lawn",
    capacity: "500+ Guests",
    description: "An expansive, manicured emerald turf landscape ideal for grand open-air celebrations under the stars.",
    image: "/image/modern-house-swimming-pool-21978628.webp", 
    link: "/venue/grand-lawn"
  };

  const subVenues = [
    { title: "Pool Deck", capacity: "120 Guests", image: "/image/image.png", link: "/venue/pool-deck" },
    { title: "Regal Banquet Hall", capacity: "300 Guests", image: "/image/modern-house-swimming-pool-21978628.webp", link: "/venue/regal-banquet" },
    { title: "Garden Pavilion", capacity: "80 Guests", image: "/image/modern-house-swimming-pool-21978628.webp", link: "/venue/garden-pavilion" },
    { title: "Rooftop Terrace", capacity: "150 Guests", image: "/image/image.png", link: "/venue/rooftop-terrace" }
  ];

  return (
    <section className="w-full bg-[#FCFAF5] py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        
        {/* Modern Minimalist Header */}
        <div className="flex flex-col mb-16">
          <span className="text-[#b89565] font-semibold tracking-[0.2em] text-xs uppercase block mb-3">
            Architectural Spaces
          </span>
          <h2 className="text-3xl md:text-5xl font-serif text-[#0F2C23] tracking-tight">
            Our Stunning Venues
          </h2>
        </div>

        {/* Master Asymmetric Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* PRIMARY COLUMN: The Grand Showcase Feature Card */}
          <div className="lg:col-span-6 xl:col-span-7 flex">
            <Link 
              href={mainVenue.link} 
              className="relative group rounded-2xl overflow-hidden w-full min-h-[480px] lg:min-h-[560px] flex flex-col justify-end shadow-[0_10px_30px_rgba(0,0,0,0.02)] transition-all duration-500"
            >
              <Image 
                src={mainVenue.image} 
                alt={mainVenue.title} 
                fill 
                className="object-cover transition-transform duration-1000 group-hover:scale-105" 
              />
              {/* Dynamic Brand Overlay System */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F2C23]/95 via-[#0F2C23]/40 to-transparent opacity-90 group-hover:opacity-100 transition-opacity duration-500" />
              
              {/* Content Panel */}
              <div className="relative z-10 p-8 md:p-12 text-white">
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/10 px-3 py-1 rounded-md text-[11px] font-medium tracking-wider uppercase w-fit mb-4">
                  <Users size={12} className="text-[#b89565]" />
                  <span>{mainVenue.capacity}</span>
                </div>

                <h3 className="text-3xl md:text-4xl font-serif text-white mb-4 tracking-tight flex items-center gap-3">
                  {mainVenue.title}
                  <ArrowUpRight size={24} className="text-[#b89565] opacity-0 -translate-y-1 translate-x-1 group-hover:opacity-100 group-hover:translate-y-0 group-hover:translate-x-0 transition-all duration-300" />
                </h3>
                
                <p className="text-gray-300 text-sm md:text-base font-light leading-relaxed max-w-xl mb-0">
                  {mainVenue.description}
                </p>
              </div>
            </Link>
          </div>

          {/* SECONDARY COLUMN: Balanced Quad-Grid Layout */}
          <div className="lg:col-span-6 xl:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {subVenues.map((venue, index) => (
              <Link 
                key={index} 
                href={venue.link} 
                className="relative group rounded-2xl overflow-hidden min-h-[240px] lg:min-h-0 flex flex-col justify-end shadow-[0_10px_30px_rgba(0,0,0,0.02)] transition-all duration-500"
              >
                <Image 
                  src={venue.image} 
                  alt={venue.title} 
                  fill 
                  className="object-cover transition-transform duration-1000 group-hover:scale-105" 
                />
                {/* Standardized subtle overlay fading upward into deep green brand space on interaction */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent group-hover:from-[#0F2C23]/90 transition-all duration-500" />
                
                {/* Text Layout Element */}
                <div className="relative z-10 p-6 transition-transform duration-500 group-hover:-translate-y-1">
                  <span className="text-[10px] text-[#b89565] uppercase font-semibold tracking-widest block mb-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                    {venue.capacity}
                  </span>
                  <h4 className="text-xl font-serif text-white tracking-tight flex items-center justify-between gap-2">
                    <span>{venue.title}</span>
                    <ArrowUpRight size={16} className="text-white/40 group-hover:text-[#b89565] transition-colors" />
                  </h4>
                </div>
              </Link>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
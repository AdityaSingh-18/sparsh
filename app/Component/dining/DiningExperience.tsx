"use client";

import React from 'react';
import Image from 'next/image';
import { ChefHat, Utensils, ConciergeBell, MapPin, ArrowRight } from 'lucide-react';

export default function CulinaryHero() {
  
  
  const features = [
    {
      id: 1,
      icon: <ChefHat size={28} strokeWidth={1.5} />,
      title: "World Class\nChef"
    },
    {
      id: 2,
      icon: <Utensils size={28} strokeWidth={1.5} />,
      title: "Seasonal &\nFresh Ingredients"
    },
    {
      id: 3,
      icon: <ConciergeBell size={28} strokeWidth={1.5} />,
      title: "Signature\nExperiences"
    },
    {
      id: 4,
      icon: <MapPin size={28} strokeWidth={1.5} />,
      title: "Premium\nAmbiance"
    }
  ];

  return (
    <section className="relative w-full h-auto min-h-[85vh] flex items-center py-20 overflow-hidden font-sans">
      
      <div className="absolute inset-0 z-0">
        <Image 
          src="/image/f3d9b4cc-953f-4673-bbc8-a1b584323b9c.png" 
          alt="Luxury Culinary Experience" 
          fill 
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 "></div>
      </div>

      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 lg:px-12 flex flex-col lg:flex-row items-center justify-between gap-16 lg:gap-8">
        
        <div className="w-full lg:w-[55%]">
          <h4 className="text-[#b89565] text-[11px] md:text-xs font-bold uppercase tracking-[0.2em] mb-4">
            Dining & Culinary Experience
          </h4>
          
          <h1 className="text-4xl md:text-5xl lg:text-[64px] font-serif text-white leading-[1.1] mb-6 drop-shadow-lg">
            A Culinary Experience <br />
            <span className="text-[#b89565] italic font-light">Beyond Extraordinary</span>
          </h1>
          
          <p className="text-gray-300 max-w-md text-sm md:text-base leading-relaxed mb-10 font-light drop-shadow-md">
            Indulge in gourmet delights curated by our master chefs and crafted to perfection.
          </p>
          
          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <button className="w-full sm:w-auto bg-[#b89565] hover:bg-[#a38050] text-white px-8 py-4 rounded-sm text-[11px] font-bold uppercase tracking-widest transition-all duration-300 shadow-[0_4px_20px_rgba(184,149,101,0.3)] active:scale-[0.98] flex items-center justify-center gap-3 group">
              RESERVE A TABLE
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </button>
            
            <button className="w-full sm:w-auto border border-white/40 text-white hover:border-white hover:bg-white/10 px-8 py-4 rounded-sm text-[11px] font-bold uppercase tracking-widest transition-all duration-300 backdrop-blur-sm active:scale-[0.98]">
              EXPLORE MENUS
            </button>
          </div>
        </div>

        <div className="w-full lg:w-[35%] flex justify-end">
          
          <div className="w-full max-w-[380px] bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl p-8 md:p-10 shadow-[0_8px_32px_rgba(0,0,0,0.3)] relative">
            
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/10 to-transparent pointer-events-none"></div>

            <div className="relative z-10 flex flex-col gap-6">
              {features.map((feature, index) => (
                <div 
                  key={feature.id} 
                  className={`flex items-center gap-6 group ${
                    index !== features.length - 1 ? 'border-b border-white/10 pb-6' : ''
                  }`}
                >
                  <div className="text-[#b89565] transition-transform duration-500 group-hover:scale-110 drop-shadow-[0_0_8px_rgba(184,149,101,0.4)]">
                    {feature.icon}
                  </div>
                  
                  <p className="text-gray-200 font-sans text-[15px] leading-snug font-medium tracking-wide whitespace-pre-line group-hover:text-white transition-colors">
                    {feature.title}
                  </p>
                </div>
              ))}
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
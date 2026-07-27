"use client";

import React from 'react';
import Image from 'next/image';
import { ArrowRight, Leaf, Sparkles, Globe, Sprout } from 'lucide-react';

export default function ChefAndPhilosophy() {
  
  // Philosophy Icons Data
  const philosophies = [
    { id: 1, title: "Locally Sourced\nIngredients", icon: <Leaf size={28} strokeWidth={1.5} /> },
    { id: 2, title: "Innovative\nCreations", icon: <Sparkles size={28} strokeWidth={1.5} /> },
    { id: 3, title: "Global\nFlavors", icon: <Globe size={28} strokeWidth={1.5} /> },
    { id: 4, title: "Sustainable\nPractices", icon: <Sprout size={28} strokeWidth={1.5} /> },
  ];

  return (
    <section className="w-full bg-[#FAF8F6] py-10 font-sans">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8">
        
        {/* Main Grid: 2 Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <div className="bg-[#0F2C23] rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-[0_4px_20px_rgba(0,0,0,0.08)]">
            
            {/* Content Half */}
            <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
              <h4 className="text-[#b89565] text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
                Meet Our Master Chef
              </h4>
              
              <h2 className="text-3xl md:text-2xl font-serif text-white mb-4 leading-tight">
                Chef Arjun Malhotra
              </h2>
              
              <p className="text-gray-300 text-sm leading-relaxed mb-4 font-light">
                With 20+ years of global experience, Chef Arjun brings artistry, passion and innovation to every plate.
              </p>
              
              {/* Signature Style Text */}
              <div className="mb-2">
                <span className="text-[#b89565] font-serif italic text-3xl md:text-2xl tracking-wider">
                  Arjun Malhotra
                </span>
              </div>
              <p className="text-[#b89565] text-[9px] font-bold uppercase tracking-[0.2em] mb-10">
                Executive Chef
              </p>
              
              {/* Button */}
              <button className="flex items-center gap-3 border border-[#b89565] text-[#b89565] hover:bg-[#b89565] hover:text-white px-6 py-3 rounded-sm text-[10px] font-bold uppercase tracking-widest transition-colors duration-300 w-fit group">
                Our Chef's Story
                <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </div>

            {/* Image Half */}
            <div className="w-full md:w-1/2 relative min-h-[150px] md:min-h-full">
              {/* Image path update karna */}
              <Image 
                src="/image/image.png" 
                alt="Master Chef Arjun Malhotra" 
                fill 
                className="object-cover"
              />
            </div>
            
          </div>

          {/* ========================================== */}
          {/* RIGHT CARD: Culinary Philosophy (Light)    */}
          {/* ========================================== */}
          <div className="bg-white rounded-2xl overflow-hidden flex flex-col shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-gray-100">
            
            {/* Top Content Half */}
            <div className="w-full p-8 md:p-5 flex flex-col items-center justify-center flex-grow">
              <h4 className="text-[#b89565] text-[11px] font-bold uppercase tracking-[0.2em] mb-10 text-center">
                Our Culinary Philosophy
              </h4>
              
              {/* Icons Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-4 w-full divide-x-0 md:divide-x divide-gray-200">
                {philosophies.map((item) => (
                  <div key={item.id} className="flex flex-col items-center text-center px-2 group">
                    <div className="text-[#b89565] mb-4 transition-transform duration-300 group-hover:-translate-y-1">
                      {item.icon}
                    </div>
                    <p className="text-gray-600 text-[11px] font-medium leading-relaxed whitespace-pre-line">
                      {item.title}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Image Half */}
            <div className="w-full relative h-[250px] md:h-[150px]">
               {/* Image path update karna */}
              <Image 
                src="/image/image.png" 
                alt="Gourmet Plated Dish" 
                fill 
                className="object-cover"
              />
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
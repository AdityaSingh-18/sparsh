"use client";

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
export default function SpecialMenus() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const menus = [
    {
      id: 1,
      title: "Royal Rajasthani Thali",
      description: "A royal spread of authentic Rajasthani flavors.",
      price: "1,499",
      image: "/image/image.png",
      link: "/menu/rajasthani-thali"
    },
    {
      id: 2,
      title: "Luxury Continental",
      description: "A selection of the finest continental delights.",
      price: "1,299",
      image: "/image/image.png", 
      link: "/menu/continental"
    },
    {
      id: 3,
      title: "Wedding Catering",
      description: "Exquisite menus for your special celebrations.",
      price: "1,799",
      image: "/image/image.png", 
      link: "/menu/wedding-catering"
    },
    {
      id: 4,
      title: "Corporate Catering",
      description: "Premium catering for meetings, conferences & corporate events.",
      price: "1,199",
      image: "/image/image.png", 
      link: "/menu/corporate-catering"
    },
    {
      id: 5,
      title: "Gourmet Italian",
      description: "Authentic wood-fired pizzas and handmade pastas.",
      price: "1,599",
      image: "/image/image.png", 
      link: "/menu/italian"
    }
  ];

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = window.innerWidth < 768 ? 290 : 340;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section className="w-full bg-[#FAF8F6] py-20 font-sans relative">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8">
        
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-[36px] font-serif text-[#0F2C23] font-bold mb-4">
            Our Special Menus
          </h2>
          <div className="flex items-center justify-center gap-2">
            <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#b89565]"></div>
            <div className="w-1.5 h-1.5 rotate-45 border border-[#b89565]"></div>
            <div className="w-1.5 h-1.5 rotate-45 bg-[#b89565]"></div>
            <div className="w-1.5 h-1.5 rotate-45 border border-[#b89565]"></div>
            <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#b89565]"></div>
          </div>
        </div>
        <div className="relative group">
          <button 
            onClick={() => scroll('left')}
            className="hidden md:flex absolute -left-5 lg:-left-6 top-[45%] -translate-y-1/2 z-10 w-12 h-12 bg-white border border-gray-100 shadow-[0_4px_15px_rgba(0,0,0,0.05)] rounded-full items-center justify-center text-gray-400 hover:text-[#b89565] hover:border-[#b89565] transition-all duration-300"
          >
            <ChevronLeft size={24} strokeWidth={1.5} />
          </button>

          <div 
            ref={scrollRef}
            className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-8 pt-2 px-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            {menus.map((menu) => (
              <div 
                key={menu.id} 
               
                className="bg-white rounded-xl overflow-hidden border border-gray-200 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col shrink-0 w-[280px] md:w-[320px] snap-start group hover:shadow-[0_8px_30px_rgba(184,149,101,0.12)] hover:border-[#b89565]/40 transition-all duration-300 hover:-translate-y-1"
              >
                
                <div className="relative w-full h-[200px] overflow-hidden">
                  <Image 
                    src={menu.image} 
                    alt={menu.title} 
                    fill 
                    className="object-cover transition-transform duration-700 group-hover:scale-105" 
                  />
                </div>
                
                <div className="p-6 md:p-8 flex flex-col flex-grow">
                  
                  <div className="text-center mb-8 flex-grow">
                    <h3 className="text-[19px] font-serif text-[#0F2C23] font-bold mb-3">
                      {menu.title}
                    </h3>
                    <p className="text-[13px] text-gray-500 leading-relaxed px-2">
                      {menu.description}
                    </p>
                  </div>
                  
                  <div className="flex items-end justify-between pt-4 border-t border-gray-100 mt-auto">
                    
                    <div className="flex flex-col">
                      <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                        Starting From
                      </span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-[20px] font-serif text-[#0F2C23] font-bold">
                          ₹ {menu.price}
                        </span>
                        <span className="text-[11px] text-gray-500 font-medium">
                          /person
                        </span>
                      </div>
                    </div>
                    
                    <Link 
                      href={menu.link}
                      className="border border-[#b89565] text-[#b89565] hover:bg-[#b89565] hover:text-white px-5 py-2.5 rounded-sm text-[10px] font-bold uppercase tracking-widest transition-colors duration-300"
                    >
                      VIEW MENU
                    </Link>
                    
                  </div>

                </div>
              </div>
            ))}
          </div>
          <button 
            onClick={() => scroll('right')}
            className="hidden md:flex absolute -right-5 lg:-right-6 top-[45%] -translate-y-1/2 z-10 w-12 h-12 bg-white border border-gray-100 shadow-[0_4px_15px_rgba(0,0,0,0.05)] rounded-full items-center justify-center text-gray-400 hover:text-[#b89565] hover:border-[#b89565] transition-all duration-300"
          >
            <ChevronRight size={24} strokeWidth={1.5} />
          </button>

        </div>
      </div>
    </section>
  );
}
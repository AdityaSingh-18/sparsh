"use client";

import Image from 'next/image';
import React, { useRef, useEffect, useState } from 'react';
import { ChevronRight, ChevronLeft, X } from 'lucide-react'; // X icon add kiya modal close ke liye

export default function PoolGalleryDining() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  
  // --- MODAL STATE ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const galleryItems = [
    { id: 1, title: "Pool Day View", img: "/image/modern-house-swimming-pool-21978628.webp" },
    { id: 2, title: "Pool Night View", img: "/image/modern-house-swimming-pool-21978628.webp" },
    { id: 3, title: "Cabana Area", img: "/image/modern-house-swimming-pool-21978628.webp" },
    { id: 4, title: "Sunset Deck", img: "/image/modern-house-swimming-pool-21978628.webp" },
    { id: 5, title: "Family Zone", img: "/image/modern-house-swimming-pool-21978628.webp" },
    { id: 6, title: "Pool Party", img: "/image/modern-house-swimming-pool-21978628.webp" },
  ];

  // Manual Scroll Function for Arrows (Main Slider)
  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = window.innerWidth < 768 ? 276 : 296; 
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Update Dots on Scroll
  const handleScroll = () => {
    if (scrollRef.current) {
      const scrollLeft = scrollRef.current.scrollLeft;
      setActiveIndex(Math.round(scrollLeft / (window.innerWidth < 768 ? 276 : 296)));
    }
  };

  // Autoplay Slider Logic
  useEffect(() => {
    if (isHovered || isModalOpen) return; // Agar hover ho ya modal khula ho toh auto-play rok do

    const interval = setInterval(() => {
      if (scrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        if (scrollLeft + clientWidth >= scrollWidth - 10) {
          scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          scrollRef.current.scrollBy({ left: window.innerWidth < 768 ? 276 : 296, behavior: 'smooth' });
        }
      }
    }, 3000); 

    return () => clearInterval(interval);
  }, [isHovered, isModalOpen]);

  // --- MODAL FUNCTIONS ---
  const openModal = (index: number) => {
    setSelectedImageIndex(index);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const modalNext = (e: React.MouseEvent) => {
    e.stopPropagation(); // Click background pe na jaye
    setSelectedImageIndex((prev) => (prev + 1) % galleryItems.length);
  };

  const modalPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedImageIndex((prev) => (prev - 1 + galleryItems.length) % galleryItems.length);
  };

  return (
    <>
      <section className="w-full  py-20 font-sans selection:bg-[#b89565] selection:text-white overflow-hidden">
        <div className="max-w-[1500px] mx-auto px-6 lg:px-10">
          
          <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-[#b89565] text-xs font-bold uppercase tracking-[0.15em] mb-3">POOL GALLERY</p>
              <h2 className="text-white text-3xl md:text-4xl lg:text-[42px] font-serif tracking-wide">Moments Of Relaxation</h2>
            </div>
            <button className="border border-[#b89565]/60 text-[#b89565] hover:bg-[#b89565] hover:text-[#0f2c23] px-6 py-2.5 rounded text-[11px] font-bold uppercase tracking-widest transition-all duration-300 shrink-0">
              VIEW FULL GALLERY
            </button>
          </div>

          <div 
            className="relative mt-8 group" 
            onMouseEnter={() => setIsHovered(true)} 
            onMouseLeave={() => setIsHovered(false)}
          >
            
            <button 
              type="button"
              onClick={() => scroll('left')}
              className="absolute left-0 top-0 h-[180px] md:h-[200px] w-16 z-20 flex items-center justify-start bg-gradient-to-r from-[#0f2c23] via-[#0f2c23]/80 to-transparent border-none outline-none cursor-pointer hidden md:flex"
            >
              <ChevronLeft className="text-[#b89565] ml-2 transition-transform hover:scale-125" size={32} />
            </button>

            <div 
              ref={scrollRef}
              onScroll={handleScroll}
              className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] relative z-10"
            >
              {galleryItems.map((item, index) => (
                <div 
                  key={item.id} 
                  onClick={() => openModal(index)}
                  className="relative shrink-0 w-[260px] h-[180px] md:w-[280px] md:h-[200px] rounded-2xl overflow-hidden snap-start cursor-pointer border border-white/5 group-hover:opacity-90 hover:!opacity-100 transition-opacity"
                >
                  <Image src={item.img} alt={item.title} fill className="object-cover transition-transform duration-700 hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f2c23]/90 via-[#0f2c23]/20 to-transparent pointer-events-none"></div>
                  <p className="absolute bottom-4 left-5 text-gray-200 text-sm font-medium tracking-wide pointer-events-none">{item.title}</p>
                </div>
              ))}
            </div>

            <button 
              type="button"
              onClick={() => scroll('right')}
              className="absolute right-0 top-0 h-[180px] md:h-[200px] w-16 z-20 flex items-center justify-end bg-gradient-to-l from-[#0f2c23] via-[#0f2c23]/80 to-transparent border-none outline-none cursor-pointer hidden md:flex"
            >
              <ChevronRight className="text-[#b89565] mr-2 transition-transform hover:scale-125" size={32} />
            </button>
          </div>

          <div className="flex justify-center items-center gap-2 mt-4">
            {galleryItems.slice(0, 4).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  if (scrollRef.current) {
                    const scrollAmount = window.innerWidth < 768 ? 276 : 296;
                    scrollRef.current.scrollTo({ left: i * scrollAmount, behavior: 'smooth' });
                  }
                }}
                className={`rounded-full transition-all duration-300 cursor-pointer ${
                  activeIndex === i ? 'w-2 h-2 bg-[#b89565]' : 'w-1.5 h-1.5 bg-white/20 hover:bg-white/40'
                }`}
              />
            ))}
          </div>

          <div className="w-full h-px bg-white/10 my-16"></div>

          <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-12">
            <div className="w-full lg:w-[45%] h-[280px] md:h-[320px] relative rounded-2xl overflow-hidden shadow-2xl border border-white/5">
              <Image src="/image/modern-house-swimming-pool-21978628.webp" alt="Poolside Dining Experience" fill className="object-cover" />
            </div>
            <div className="w-full lg:w-[30%] flex flex-col justify-center">
              <p className="text-[#b89565] text-[11px] font-bold uppercase tracking-[0.15em] mb-3">POOLSIDE DINING</p>
              <h3 className="text-black text-3xl md:text-4xl font-serif mb-4 tracking-wide">Sip &middot; Dine &middot; Relax</h3>
              <p className="text-gray-400 text-sm md:text-[15px] leading-relaxed mb-8 max-w-sm">Enjoy handcrafted beverages and gourmet meals while relaxing beside the pool.</p>
              <div>
                <button className="bg-[#b89565] hover:bg-[#a38050] text-[#0f2c23] px-8 py-3 rounded text-[11px] font-bold uppercase tracking-widest transition-all duration-300">EXPLORE MENU</button>
              </div>
            </div>
            <div className="w-full lg:w-[25%] flex gap-3 md:gap-4 justify-start lg:justify-end">
              <div className="w-[100px] h-[100px] lg:w-[110px] lg:h-[110px] relative rounded-2xl overflow-hidden border border-white/10">
                <Image src="/image/modern-house-swimming-pool-21978628.webp" alt="Drink" fill className="object-cover" />
              </div>
              <div className="w-[100px] h-[100px] lg:w-[110px] lg:h-[110px] relative rounded-2xl overflow-hidden border border-white/10">
                <Image src="/image/modern-house-swimming-pool-21978628.webp" alt="Food" fill className="object-cover" />
              </div>
              <div className="w-[100px] h-[100px] lg:w-[110px] lg:h-[110px] relative rounded-2xl overflow-hidden border border-white/10">
                <Image src="/image/modern-house-swimming-pool-21978628.webp" alt="Dessert" fill className="object-cover" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {isModalOpen && (
        <div 
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center backdrop-blur-sm"
          onClick={closeModal} // Bahar click karne pe modal close
        >
          {/* Close Button */}
          <button 
            className="absolute top-6 right-6 z-[110] text-white/70 hover:text-white bg-black/50 hover:bg-black/80 rounded-full p-2 transition-all"
            onClick={closeModal}
          >
            <X size={28} />
          </button>

          {/* Prev Button */}
          <button 
            className="absolute left-4 md:left-10 z-[110] text-white/70 hover:text-[#b89565] bg-black/50 hover:bg-black/80 rounded-full p-3 transition-all"
            onClick={modalPrev}
          >
            <ChevronLeft size={36} />
          </button>

          {/* Main Image View */}
          <div 
            className="relative w-[90%] h-[60%] md:w-[80%] md:h-[85%] max-w-5xl rounded-lg overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()} // Image pe click karne se modal band na ho
          >
            <Image 
              src={galleryItems[selectedImageIndex].img} 
              alt={galleryItems[selectedImageIndex].title} 
              fill 
              className="object-contain" // Photo kate na, isliye object-contain
              priority
            />
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-6 text-center">
              <h3 className="text-white text-xl font-serif tracking-wide">{galleryItems[selectedImageIndex].title}</h3>
              <p className="text-[#b89565] text-sm mt-1">{selectedImageIndex + 1} / {galleryItems.length}</p>
            </div>
          </div>

          {/* Next Button */}
          <button 
            className="absolute right-4 md:right-10 z-[110] text-white/70 hover:text-[#b89565] bg-black/50 hover:bg-black/80 rounded-full p-3 transition-all"
            onClick={modalNext}
          >
            <ChevronRight size={36} />
          </button>
        </div>
      )}
    </>
  );
}
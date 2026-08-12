"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

export default function EventGallery() {
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  
  // Naya State database se aane wali images ke liye
  const [galleryImages, setGalleryImages] = useState<any[]>([]);

  const categories = ['ALL', 'WEDDINGS', 'PARTIES', 'CORPORATE'];

  // Masonry Layout ka pattern (taaki dynamic images bhi teri design me set ho jayein)
  const getMasonryClass = (index: number) => {
    const pattern = [
      'lg:col-span-2 lg:row-span-2',
      'lg:col-span-2',
      'lg:col-span-2',
      'lg:col-span-1',
      'lg:col-span-1',
      'lg:col-span-1',
      'lg:col-span-1',
    ];
    return pattern[index % pattern.length];
  };

  // Database se API Call
  useEffect(() => {
    const fetchEventImages = async () => {
      try {
        const res = await fetch('/api/public/gallery');
        if (res.ok) {
          const data = await res.json();
          
          // Database se sirf wo images nikalna jo Events, Parties ya Corporate ki hain
          const eventData = data
            .filter((img: any) => ['WEDDINGS', 'PARTIES', 'CORPORATE'].includes(img.category.toUpperCase()))
            .map((img: any, idx: number) => ({
              id: img.id,
              src: img.src,
              category: img.category.toUpperCase(), // Tabs ke hisaab se uppercase
              alt: img.title,
              colSpan: getMasonryClass(idx) // Dynamic class assign kar rahe hain
            }));
            
          setGalleryImages(eventData);
        }
      } catch (error) {
        console.error("Failed to fetch event images:", error);
      }
    };
    fetchEventImages();
  }, []);

  const filteredImages = activeFilter === 'ALL'
    ? galleryImages
    : galleryImages.filter(img => img.category === activeFilter);

  useEffect(() => {
    if (selectedIndex !== null) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [selectedIndex]);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIndex((prev) => (prev === 0 ? filteredImages.length - 1 : (prev as number) - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIndex((prev) => (prev === filteredImages.length - 1 ? 0 : (prev as number) + 1));
  };

  const closeModal = () => {
    setSelectedIndex(null);
  };

  return (
    <>
      <section className="w-full bg-[#FCFAF5] py-28 relative overflow-hidden font-sans">
        <div className="max-w-7xl mx-auto px-4 md:px-8">

          {/* Editorial Section Header */}
          <div className="flex flex-col items-center text-center mb-16">
            <span className="text-[#b89565] font-semibold tracking-[0.25em] text-xs uppercase block mb-3">
              Visual Chronicles
            </span>
            <h2 className="text-3xl md:text-5xl font-serif text-[#0F2C23] tracking-tight mb-8">
              Wedding & Events Gallery
            </h2>
            
            {/* Minimalist Tab Navigation Structure */}
            <div className="flex items-center justify-center border-b border-[#0F2C23]/10 pb-2 gap-6 md:gap-8 overflow-x-auto max-w-full scrollbar-none">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => {
                    setActiveFilter(category);
                    setSelectedIndex(null);
                  }}
                  className={`pb-2 text-xs font-medium tracking-[0.2em] uppercase transition-all duration-300 relative ${
                    activeFilter === category
                      ? 'text-[#b89565]'
                      : 'text-gray-400 hover:text-[#0F2C23]'
                  }`}
                >
                  {category}
                  {activeFilter === category && (
                    <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-[#b89565] animate-in fade-in slide-in-from-left-2 duration-300" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Adaptive Masonry-Style Mosaic Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 auto-rows-[260px]">
            {filteredImages.map((image, index) => (
              <div
                key={image.id}
                onClick={() => setSelectedIndex(index)}
                className={`relative group rounded-2xl overflow-hidden border border-[#0F2C23]/5 shadow-[0_10px_30px_rgba(0,0,0,0.01)] hover:shadow-[0_20px_40px_rgba(15,44,35,0.08)] transition-all duration-700 cursor-pointer ${
                  activeFilter === 'ALL' ? image.colSpan : 'col-span-1 lg:col-span-1'
                }`}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  className="object-cover transition-transform duration-1000 group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                
                {/* Micro-Vignette Overlay System */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F2C23]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col justify-end p-6" />
                
                {/* Floating Content Controls */}
                <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 backdrop-blur-md border border-white/10 flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500">
                  <Maximize2 size={12} className="text-white" />
                </div>

                <div className="absolute bottom-6 left-6 right-6 opacity-0 group-hover:opacity-100 translate-y-3 group-hover:translate-y-0 transition-all duration-500 delay-75">
                  <span className="text-[10px] text-[#b89565] uppercase tracking-widest font-semibold block mb-1">
                    {image.category}
                  </span>
                  <p className="text-white font-serif text-lg tracking-wide truncate">
                    {image.alt}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {filteredImages.length === 0 && (
            <div className="text-center py-24 text-gray-400 font-serif italic">
              No architectural imagery uploaded to this sector yet.
            </div>
          )}

        </div>
      </section>

      {/* ================= LIGHTBOX SYSTEM MODE ================= */}
      {selectedIndex !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#071410]/95 backdrop-blur-md p-4 transition-all duration-500"
          onClick={closeModal}
        >
          {/* Close Action Element */}
          <button
            onClick={closeModal}
            className="absolute top-6 right-6 md:top-8 md:right-8 w-12 h-12 bg-white/5 hover:bg-[#b89565] text-white rounded-full flex items-center justify-center transition-all duration-300 border border-white/10 z-50 hover:rotate-90"
          >
            <X size={20} />
          </button>

          {/* Left Arrow Controller */}
          <button
            onClick={handlePrev}
            className="absolute left-4 md:left-8 w-12 h-12 bg-white/5 hover:bg-[#b89565] text-white rounded-full flex items-center justify-center transition-all duration-300 border border-white/10 z-50 group"
          >
            <ChevronLeft size={24} className="group-hover:-translate-x-0.5 transition-transform" />
          </button>

          {/* Core Visual Frame Container */}
          <div
            className="relative w-full max-w-6xl h-[70vh] md:h-[80vh] flex flex-col justify-center items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full h-full">
              <Image
                src={filteredImages[selectedIndex].src}
                alt={filteredImages[selectedIndex].alt}
                fill
                className="object-contain select-none transition-all duration-500"
                quality={100}
                priority
              />
            </div>
            
            {/* Minimal Sub-Panel Meta Label */}
            <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-3 whitespace-nowrap">
              <span className="text-[#b89565] text-[10px] tracking-[0.2em] font-semibold uppercase">
                {filteredImages[selectedIndex].category}
              </span>
              <span className="w-1 h-1 rounded-full bg-white/30" />
              <p className="text-gray-300 text-xs tracking-wide font-light">
                {filteredImages[selectedIndex].alt}
              </p>
            </div>
          </div>

          {/* Right Arrow Controller */}
          <button
            onClick={handleNext}
            className="absolute right-4 md:right-8 w-12 h-12 bg-white/5 hover:bg-[#b89565] text-white rounded-full flex items-center justify-center transition-all duration-300 border border-white/10 z-50 group"
          >
            <ChevronRight size={24} className="group-hover:translate-x-0.5 transition-transform" />
          </button>

        </div>
      )}
    </>
  );
}
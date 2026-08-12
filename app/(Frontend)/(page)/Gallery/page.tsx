"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, Maximize2, Filter, ChevronDown } from "lucide-react";

export default function ResortGallery() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [lightbox, setLightbox] = useState({ isOpen: false, index: 0 });
  
  // Database se aane wali images ko store karne ke liye
  const [allImages, setAllImages] = useState<any[]>([]);

  // Tailored specifically to your resort content guidelines
  const categories = ["All", "Rooms", "Poolside Area", "Weddings & Haldi", "Gaming Zone"];

  // Backend categories ko Frontend categories se match karne ke liye Mapper
  const categoryMap: Record<string, string> = {
    rooms: "Rooms",
    pool: "Poolside Area",
    events: "Weddings & Haldi",
    gaming: "Gaming Zone"
  };
  
  // Page load hote hi API call karke saari images layega (Lightbox ke liye sab chahiye)
  useEffect(() => {
    const fetchImages = async () => {
      try {
        // Bina limit ke fetch karo taaki Lightbox me sab available ho
        const res = await fetch('/api/public/gallery');
        if (res.ok) {
          const data = await res.json();
          
          // Database se aayi hui category ko frontend ke hisaab se convert karna
          const formattedData = data.map((img: any) => ({
            ...img,
            category: categoryMap[img.category] || img.category
          }));
          
          setAllImages(formattedData);
        }
      } catch (error) {
        console.error("Failed to fetch gallery images:", error);
      }
    };
    fetchImages();
  }, []);

  // 1. Lightbox Filter (Isme saari images aayengi jo uss category ki hain)
  const allFilteredImages = activeCategory === "All" 
    ? allImages 
    : allImages.filter(img => img.category === activeCategory);

  // 2. Screen Filter (Yahan par hum slice lagayenge taaki UI pe sirf 6 dikhein)
  const displayImages = allFilteredImages.slice(0, 6);

  const openLightbox = (indexInAllFiltered: number) => {
    setLightbox({ isOpen: true, index: indexInAllFiltered });
    document.body.style.overflow = "hidden"; 
  };

  const closeLightbox = () => {
    setLightbox({ isOpen: false, index: 0 });
    document.body.style.overflow = "unset";
  };

  // Navigation handlers operate on allFilteredImages
  const nextImage = (e?: { stopPropagation?: () => void }) => {
    e?.stopPropagation?.();
    setLightbox((prev) => ({ ...prev, index: (prev.index + 1) % allFilteredImages.length }));
  };

  const prevImage = (e?: { stopPropagation?: () => void }) => {
    e?.stopPropagation?.();
    setLightbox((prev) => ({ 
      ...prev, 
      index: (prev.index - 1 + allFilteredImages.length) % allFilteredImages.length 
    }));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!lightbox.isOpen) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") nextImage();
      if (e.key === "ArrowLeft") prevImage();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightbox.isOpen, allFilteredImages.length]);

  return (
    <div className="min-h-screen bg-[#FCFAF5] pb-20 overflow-hidden">
      
      {/* ================= HERO BANNER SECTION ================= */}
      <div className="relative h-[55vh] md:h-[65vh] w-full flex items-center justify-center bg-black">
        <Image
          src="https://images.unsplash.com/photo-1610641818989-c2051b5e2cfd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80"
          alt="Sparsh Canopy Resort Jaipur Gallery Banner"
          fill
          priority
          className="object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-[#FCFAF5]" />
        
        <div className="relative z-10 text-center px-4 max-w-3xl mt-12">
          <span className="text-[#BE9447] font-semibold tracking-[0.2em] uppercase text-xs md:text-sm block mb-3 drop-shadow-sm">
            A Visual Journey
          </span>
          <h1 className="text-4xl md:text-6xl font-serif text-white mb-4 drop-shadow-md">
            Our Resort Gallery
          </h1>
          <p className="text-gray-200 text-sm md:text-base font-light max-w-xl mx-auto leading-relaxed drop-shadow-sm">
            Step inside our private oasis in Jaisinghpura, Jaipur. Explore premium rooms, vibrant pre-wedding function locations, and luxurious poolside areas.
          </p>
          <div className="mt-8 animate-bounce hidden md:flex justify-center">
            <ChevronDown className="text-white/80" size={28} />
          </div>
        </div>
      </div>

      {/* ================= MAIN GALLERY CONTAINER ================= */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-12">
        
        {/* --- MOBILE-PERFECT FILTER BAR SECTION --- */}
        <div className="flex flex-col items-center mb-10 md:mb-16 w-full">
          <div className="flex items-center gap-2 mb-4 md:mb-6 text-[#8A8575]">
            <Filter size={16} strokeWidth={2} className="md:w-4.5 md:h-4.5" />
            <span className="text-xs md:text-sm font-semibold tracking-[0.15em] uppercase">
              Filter by Spaces
            </span>
          </div>
          
          <div className="w-full max-w-3xl mx-auto relative">
            <div className="absolute left-0 top-0 bottom-0 w-4 bg-gradient-to-r from-[#FCFAF5] to-transparent sm:hidden z-10 pointer-events-none"></div>
            <div className="absolute right-0 top-0 bottom-0 w-4 bg-gradient-to-l from-[#FCFAF5] to-transparent sm:hidden z-10 pointer-events-none"></div>
            
            <div className="flex overflow-x-auto sm:flex-wrap justify-start sm:justify-center gap-2 md:gap-3 p-1.5 md:p-2 bg-white/60 backdrop-blur-sm rounded-full sm:rounded-3xl border border-[#E8E2D2] shadow-sm [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] scrollbar-none">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`shrink-0 whitespace-nowrap px-5 py-2 md:px-6 md:py-2.5 rounded-full text-xs md:text-sm font-medium transition-all duration-300 ${
                    activeCategory === category
                      ? "bg-[#0f2c23] text-white shadow-md transform sm:scale-105"
                      : "bg-transparent text-gray-600 hover:bg-[#E8E2D2]/50 hover:text-[#BE9447]"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic Photo Grid (Sirf 6 Images Dikhengi yahan) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {displayImages.length > 0 ? (
            displayImages.map((image, index) => (
              <div 
                key={image.id}
                // Lightbox ko sahi index pass karna zaroori hai (allFilteredImages wala index)
                onClick={() => openLightbox(allFilteredImages.findIndex(img => img.id === image.id))}
                className="group relative aspect-4/3 sm:aspect-square rounded-xl sm:rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500 bg-gray-100"
              >
                <Image
                  src={image.src}
                  alt={image.alt || "Gallery Image"}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                
                {/* Interaction Overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-500 flex items-center justify-center">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                    <Maximize2 className="text-white w-4 h-4 md:w-5 md:h-5" />
                  </div>
                </div>

                {/* Tag Category Badges */}
                <div className="absolute bottom-3 left-3 md:bottom-4 md:left-4 px-2.5 py-1 md:px-3 md:py-1 bg-white/90 backdrop-blur-sm rounded text-[10px] md:text-xs font-semibold tracking-wider text-[#0f2c23] uppercase opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  {image.category}
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-10 text-center text-gray-400 font-sans text-sm">
              No images uploaded yet.
            </div>
          )}
        </div>

      </div>

      {/* ================= RESPONSIVE FULLSCREEN LIGHTBOX MODAL (Yahan Saari Images Hain) ================= */}
      {lightbox.isOpen && allFilteredImages.length > 0 && (
        <div 
          className="fixed inset-0 z-[150] bg-black/95 backdrop-blur-md flex items-center justify-center touch-none"
          onClick={closeLightbox}
        >
          {/* Lightbox Status Context Bar */}
          <div className="absolute top-0 left-0 right-0 p-4 md:p-6 flex justify-between items-center z-50 text-white bg-gradient-to-b from-black/50 to-transparent">
            <span className="font-serif tracking-widest text-xs md:text-sm text-gray-300">
              {lightbox.index + 1} / {allFilteredImages.length}
            </span>
            <button 
              onClick={closeLightbox}
              className="p-2 md:p-2.5 bg-white/10 hover:bg-white/25 rounded-full backdrop-blur-sm transition-colors"
            >
              <X className="w-5 h-5 md:w-6 md:h-6" />
            </button>
          </div>

          {/* Left Arrow Navigation Action Controls */}
          <button 
            onClick={prevImage}
            className="absolute left-2 md:left-8 p-2 md:p-3 bg-black/20 hover:bg-white/20 rounded-full backdrop-blur-sm text-white transition-colors z-50"
          >
            <ChevronLeft className="w-6 h-6 md:w-8 md:h-8" strokeWidth={1.5} />
          </button>

          {/* Main Fullscreen Image Wrapper viewport container layout */}
          <div className="relative w-full h-[70vh] md:h-full max-w-5xl md:max-h-[85vh] px-12 md:px-24">
            <Image
              src={allFilteredImages[lightbox.index].src}
              alt={allFilteredImages[lightbox.index].alt || "Gallery Image"}
              fill
              className="object-contain"
              sizes="100vw"
              priority
            />
          </div>

          {/* Right Arrow Navigation Action Controls */}
          <button 
            onClick={nextImage}
            className="absolute right-2 md:right-8 p-2 md:p-3 bg-black/20 hover:bg-white/20 rounded-full backdrop-blur-sm text-white transition-colors z-50"
          >
            <ChevronRight className="w-6 h-6 md:w-8 md:h-8" strokeWidth={1.5} />
          </button>

          {/* Descriptive Floating Image Caption */}
          <div className="absolute bottom-8 md:bottom-10 left-0 right-0 text-center z-50 px-4">
            <p className="text-white font-serif text-base md:text-xl tracking-wide drop-shadow-md">
              {allFilteredImages[lightbox.index].alt || allFilteredImages[lightbox.index].title}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
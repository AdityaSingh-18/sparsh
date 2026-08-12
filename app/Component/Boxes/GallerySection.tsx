"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

// Frontend Categories (Tabs ke liye)
const categories = [
  { value: "all", label: "All Curations" },
  { value: "pool", label: "The Pool" },
  { value: "rooms", label: "Boutique Stays" },
  { value: "events", label: "Celebrations" },
  { value: "gaming", label: "Gaming Zone" },
];

export default function GallerySection() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  
  // Database se aane wali images ko store karne ke liye
  const [galleryItems, setGalleryItems] = useState<any[]>([]);

  // Page load hote hi API call karke saari images fetch karenge 
  // (Taaki lightbox me sab dikhe, par screen pe sirf 6 filter karenge)
  useEffect(() => {
    const fetchImages = async () => {
      try {
        // Bina limit ke fetch kar rahe hain taaki Lightbox me sab aayen
        const res = await fetch('/api/public/gallery'); 
        if (res.ok) {
          const data = await res.json();
          setGalleryItems(data);
        }
      } catch (error) {
        console.error("Failed to fetch gallery images:", error);
      }
    };
    fetchImages();
  }, []);

  // Filter for Lightbox (Isme saari images aayengi jo active category ki hain)
  const allFilteredItems = galleryItems.filter(
    (item) => activeCategory === "all" || item.category === activeCategory
  );

  // Filter for Screen (Isme sirf starting ki 6 images dikhengi)
  const displayItems = allFilteredItems.slice(0, 6);

  // Lightbox handlers - allFilteredItems pe operate karenge
  const handlePrev = () => {
    if (lightboxIdx === null) return;
    setLightboxIdx((prev) => (prev !== null && prev > 0 ? prev - 1 : allFilteredItems.length - 1));
  };

  const handleNext = () => {
    if (lightboxIdx === null) return;
    setLightboxIdx((prev) => (prev !== null && prev < allFilteredItems.length - 1 ? prev + 1 : 0));
  };

  // Keyboard controls for Lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIdx === null) return;
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };

    if (lightboxIdx !== null) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxIdx]);

  return (
    <section className="relative w-full bg-[#FCFAF5] py-20 md:py-28 px-4 sm:px-6 lg:px-8 border-b border-[#f2e5c8]/20 select-none overflow-hidden">
      <div className="w-full max-w-7xl mx-auto flex flex-col gap-12 md:gap-16">
        
        {/* Simple & Clean Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <span className="text-[10px] font-sans font-bold tracking-[0.3em] uppercase text-[#b89565]">
            Visual Sanctuary
          </span>
          <h2 className="text-3xl md:text-4xl font-serif font-light text-[#0f2c23] tracking-wide leading-tight">
            The Resort <span className="italic font-serif">Experience</span> Gallery
          </h2>
          <p className="text-gray-400 font-sans font-light text-xs md:text-sm max-w-md leading-relaxed">
            Explore our beautiful boutique rooms, sparkling pool, elegant event setups, and fun-filled gaming zone.
          </p>
        </div>

        {/* Minimalist Filter Navigation */}
        <div className="flex flex-wrap justify-center items-center gap-x-8 gap-y-2 border-b border-[#f2e5c8]/30 pb-3 w-full max-w-2xl mx-auto">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => {
                setActiveCategory(cat.value);
                setLightboxIdx(null);
              }}
              className={`pb-2.5 text-[11px] font-sans font-bold tracking-widest uppercase transition-colors duration-300 relative ${
                activeCategory === cat.value
                  ? "text-[#0f2c23]"
                  : "text-gray-400 hover:text-[#0f2c23]"
              }`}
            >
              <span>{cat.label}</span>
              {activeCategory === cat.value && (
                <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#b89565] animate-in fade-in duration-300" />
              )}
            </button>
          ))}
        </div>

        {/* Simple, Ultra-Clean Symmetry Grid (Sirf 6 Items Dikhengi) */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayItems.length > 0 ? (
            displayItems.map((item, idx) => (
              <div
                key={item.id}
                // Lightbox ko wahi index pas karein jo total list me hai
                onClick={() => setLightboxIdx(allFilteredItems.findIndex(x => x.id === item.id))}
                className="group flex flex-col space-y-4 cursor-pointer animate-in fade-in zoom-in-95 duration-500"
              >
                {/* Image Container with simple, modern aspect ratio */}
                <div className="relative w-full aspect-square overflow-hidden rounded-[1.5rem] bg-[#f3efe6]">
                  <Image
                    src={item.src}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-[1.2s] cubic-bezier(0.16, 1, 0.3, 1) group-hover:scale-[1.03]"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    priority={idx < 3}
                  />
                </div>

                {/* Minimal Text Details Below Card */}
                <div className="flex flex-col items-start space-y-0.5 px-1.5">
                  <span className="text-[9px] font-sans font-bold tracking-widest uppercase text-[#b89565]">
                    {categories.find(c => c.value === item.category)?.label || item.category}
                  </span>
                  <h4 className="text-base font-serif font-light text-[#0f2c23] tracking-wide transition-colors duration-300 group-hover:text-[#b89565]">
                    {item.title}
                  </h4>
                  <p className="text-xs font-sans font-light text-gray-400">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-10 text-center text-gray-400 font-sans text-sm">
              No images found in this category.
            </div>
          )}
        </div>

        {/* Simple Minimalist Call-To-Action */}
        <div className="flex justify-center pt-4">
          <Link
            href="/Contact"
            className="group inline-flex items-center gap-2 border-b border-[#0f2c23]/30 hover:border-[#b89565] text-[#0f2c23] hover:text-[#b89565] pb-1 text-[11px] font-sans font-bold uppercase tracking-widest transition-all duration-300"
          >
            <span>Book Your Experience</span>
            <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
          </Link>
        </div>

      </div>

      {/* --- MINIMALIST LIGHTBOX VIEWER (Isme Saari Images Aayengi) --- */}
      {lightboxIdx !== null && allFilteredItems[lightboxIdx] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/95 backdrop-blur-md animate-in fade-in duration-300">
          
          <div className="absolute inset-0" onClick={() => setLightboxIdx(null)} />

          {/* Minimal Close Button */}
          <button
            onClick={() => setLightboxIdx(null)}
            className="absolute top-8 right-8 z-50 p-2 text-[#0f2c23] hover:text-[#b89565] transition-colors"
            aria-label="Close lightbox"
          >
            <X size={20} strokeWidth={1.5} />
          </button>

          {/* Left Navigation */}
          <button
            onClick={handlePrev}
            className="absolute left-6 z-50 p-3 text-[#0f2c23] hover:text-[#b89565] transition-colors"
            aria-label="Previous image"
          >
            <ChevronLeft size={24} strokeWidth={1.5} />
          </button>

          {/* Right Navigation */}
          <button
            onClick={handleNext}
            className="absolute right-6 z-50 p-3 text-[#0f2c23] hover:text-[#b89565] transition-colors"
            aria-label="Next image"
          >
            <ChevronRight size={24} strokeWidth={1.5} />
          </button>

          {/* Lightbox Canvas Area */}
          <div className="relative w-[90%] md:w-[70%] max-w-4xl flex flex-col gap-4 z-40 select-none">
            <div className="relative w-full aspect-[4/5] sm:aspect-video overflow-hidden rounded-[1.5rem] bg-[#f3efe6]">
              <Image
                src={allFilteredItems[lightboxIdx].src}
                alt={allFilteredItems[lightboxIdx].title}
                fill
                className="object-cover animate-in zoom-in-95 duration-500"
                sizes="80vw"
                priority
              />
            </div>
            
            {/* Caption Bar underneath the active image */}
            <div className="flex justify-between items-end px-1 text-[#0f2c23]">
              <div className="flex flex-col">
                <span className="text-[9px] font-sans font-bold tracking-[0.25em] uppercase text-[#b89565]">
                  {categories.find(c => c.value === allFilteredItems[lightboxIdx].category)?.label || allFilteredItems[lightboxIdx].category}
                </span>
                <h3 className="text-lg font-serif font-light tracking-wide mt-0.5">
                  {allFilteredItems[lightboxIdx].title}
                </h3>
                <p className="text-xs font-sans font-light text-gray-400 mt-0.5">
                  {allFilteredItems[lightboxIdx].subtitle}
                </p>
              </div>

              <div className="text-[10px] font-sans font-semibold tracking-widest text-gray-400">
                <span>{String(lightboxIdx + 1).padStart(2, "0")}</span>
                <span className="mx-1 text-[#f2e5c8]">•</span>
                <span>{String(allFilteredItems.length).padStart(2, "0")}</span>
              </div>
            </div>
          </div>

        </div>
      )}
    </section>
  );
}
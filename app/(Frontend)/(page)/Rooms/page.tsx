"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Filter, X, Maximize, Users, ChevronDown, Loader2 } from "lucide-react";
import Link from "next/link";

export default function RoomsPage() {
  // --- STATE MANAGEMENT ---
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [priceRange, setPriceRange] = useState(25000);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(["All"]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  
  // 🔥 API DATA STATES 🔥
  const [rooms, setRooms] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- RESORT CONTENT DATA ---
  // Ye categories DB options ke hisaab se update kar di hain
  const roomTypes = ["All", "Deluxe Room", "Premium Room", "Suite", "Cottage"];
  const amenitiesList = [
    "Air Conditioning",
    "High-Speed Wi-Fi",
    "Electric Kettle",
    "Pool Access",
    "Private Balcony",
    "Room Service",
    "Smart Home",
    "Flat Screen TV",
    "Safe Locker",
  ];

  useEffect(() => {
    const fetchRooms = async () => {
      setIsLoading(true);
      try {
        const res = await fetch("/api/public/rooms", {cache: "no-store"});
        const data = await res.json();

        if (!res.ok || !data.success || !Array.isArray(data.rooms)) {
          throw new Error(data.error || "Failed to fetch rooms.");
        }

        const visibleRooms =
          data.rooms.filter((room: any) => String(room.status || "")
            .trim()
            .toLowerCase() !== "inactive",
          );

        setRooms(visibleRooms);
      } catch (error) {
        console.error("Failed to fetch rooms:", error);
        setRooms([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRooms();
  }, []);

  // --- FILTER LOGIC ---
  const handleTypeToggle = (type: string) => {
    if (type === "All") {
      setSelectedTypes(["All"]);
      return;
    }
    let newTypes = selectedTypes.filter((t) => t !== "All");
    if (newTypes.includes(type)) {
      newTypes = newTypes.filter((t) => t !== type);
    } else {
      newTypes.push(type);
    }
    if (newTypes.length === 0) newTypes = ["All"];
    setSelectedTypes(newTypes);
  };

  const handleAmenityToggle = (amenity: string) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(selectedAmenities.filter((a) => a !== amenity));
    } else {
      setSelectedAmenities([...selectedAmenities, amenity]);
    }
  };

  const filteredRooms = rooms.filter((room) => {
    // Comma hata kar number mein convert karega
    const safePrice = Number(String(room.price).replace(/,/g, ''));
    const matchesPrice = safePrice <= priceRange;
    
    const matchesType = selectedTypes.includes("All") || selectedTypes.includes(room.room_type);
    const roomAmenities = room.amenities || []; 
    const matchesAmenities = selectedAmenities.length === 0 || selectedAmenities.every((a) => roomAmenities.includes(a));
    
    return matchesPrice && matchesType && matchesAmenities;
  });

  const getPlainText = (html?: string) =>
    String(html || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  // --- REUSABLE FILTER PANEL ---
  const FilterContent = () => (
    <div className="space-y-8">
      {/* Price Range */}
      {/* <div>
        <h3 className="font-serif text-[#0f2c23] font-semibold mb-4 text-lg">Price Per Night</h3>
        <input
          type="range"
          min="4000"
          max="25000"
          step="500"
          value={priceRange}
          onChange={(e) => setPriceRange(Number(e.target.value))}
          className="w-full accent-[#BE9447] h-1.5 bg-[#E8E2D2] rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-2 font-medium">
          <span>₹4,000</span>
          <span>₹{priceRange.toLocaleString("en-IN")}</span>
        </div>
      </div>
      <hr className="border-[#E8E2D2]" /> */}

      {/* Room Category */}
      <div>
        <h3 className="font-serif text-[#0f2c23] font-semibold mb-4 text-lg">Accommodation Type</h3>
        <div className="space-y-3">
          {roomTypes.map((type) => (
            <label key={type} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedTypes.includes(type)}
                onChange={() => handleTypeToggle(type)}
                className="w-4 h-4 rounded border-gray-300 text-[#BE9447] focus:ring-[#BE9447] accent-[#BE9447] cursor-pointer"
              />
              <span className="text-sm text-gray-700 group-hover:text-[#BE9447] transition-colors">
                {type}
              </span>
            </label>
          ))}
        </div>
      </div>

      <hr className="border-[#E8E2D2]" />

      {/* Amenities */}
      <div>
        <h3 className="font-serif text-[#0f2c23] font-semibold mb-4 text-lg">Room Features</h3>
        <div className="space-y-3">
          {amenitiesList.map((amenity) => (
            <label key={amenity} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedAmenities.includes(amenity)}
                onChange={() => handleAmenityToggle(amenity)}
                className="w-4 h-4 rounded border-gray-300 text-[#BE9447] focus:ring-[#BE9447] accent-[#BE9447] cursor-pointer"
              />
              <span className="text-sm text-gray-700 group-hover:text-[#BE9447] transition-colors">
                {amenity}
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FCFAF5] pb-20">
      {/* ================= HERO BANNER SECTION ================= */}
      <div className="relative h-[55vh] md:h-[65vh] w-full flex items-center justify-center bg-black">
        <Image
          src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80"
          alt="Sparsh Canopy Resort Rooms Banner"
          fill
          priority
          className="object-cover opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-[#FCFAF5]" />
        
        <div className="relative z-10 text-center px-4 max-w-3xl mt-12">
          <span className="text-[#BE9447] font-semibold tracking-[0.2em] uppercase text-xs md:text-sm block mb-3 drop-shadow-sm">
            Welcome to Luxury & Comfort
          </span>
          <h1 className="text-4xl md:text-6xl font-serif text-white mb-4 drop-shadow-md">
            Stays & Accommodation
          </h1>
          <p className="text-gray-200 text-sm md:text-base font-light max-w-xl mx-auto leading-relaxed drop-shadow-sm">
            Premium accommodations featuring 15 rooms and group stay capacities of 50+ guests. Ideal for family retreats, wedding groups, and friend groups.
          </p>
          <div className="mt-8 animate-bounce hidden md:flex justify-center">
            <ChevronDown className="text-white/80" size={28} />
          </div>
        </div>
      </div>

      {/* ================= MAIN CONTENT SECTION ================= */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 border-b border-[#E8E2D2] pb-6 gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-serif text-[#0f2c23]">Explore Our Spaces</h2>
            <p className="text-gray-600 mt-1 text-sm">
              Relax, Recharge, and Rejoice Together in Jaisinghpura, Jaipur.
            </p>
          </div>
          
          <button 
            onClick={() => setIsMobileFilterOpen(true)}
            className="lg:hidden flex items-center gap-2 px-6 py-2.5 bg-white border border-[#E8E2D2] rounded-full text-sm font-semibold text-[#0f2c23] shadow-sm hover:border-[#BE9447] transition-colors"
          >
            <Filter size={16} className="text-[#BE9447]" />
            Filters
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          {/* --- DESKTOP SIDEBAR --- */}
          <aside className="hidden lg:block w-64 shrink-0 sticky top-28 h-fit bg-white p-6 rounded-xl border border-[#E8E2D2]/60 shadow-sm">
            <h2 className="text-xl font-serif text-[#0f2c23] mb-6 border-b border-[#E8E2D2] pb-4 font-bold">
              Filter Options
            </h2>
            <FilterContent />
          </aside>

          {/* --- MOBILE FILTER DRAWER --- */}
          {isMobileFilterOpen && (
            <div className="fixed inset-0 z-[110] lg:hidden">
              <div 
                className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
                onClick={() => setIsMobileFilterOpen(false)}
              />
              <div className="absolute inset-y-0 right-0 w-full max-w-xs bg-[#FCFAF5] shadow-2xl overflow-y-auto transform transition-transform z-50">
                <div className="p-6">
                  <div className="flex justify-between items-center mb-8 border-b border-[#E8E2D2] pb-4">
                    <h2 className="text-xl font-serif text-[#0f2c23] font-bold">Filter Options</h2>
                    <button 
                      onClick={() => setIsMobileFilterOpen(false)}
                      className="p-2 text-gray-500 hover:text-[#0f2c23] hover:bg-gray-100 rounded-full transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>
                  <FilterContent />
                  <div className="mt-8 pt-6 border-t border-[#E8E2D2] sticky bottom-0 bg-[#FCFAF5]">
                    <button 
                      onClick={() => setIsMobileFilterOpen(false)}
                      className="w-full py-3 bg-[#0f2c23] text-white rounded-md font-semibold tracking-wider text-sm hover:bg-[#1a4a3b] transition-colors"
                    >
                      SHOW {filteredRooms.length} OPTIONS
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* --- ROOM LISTINGS --- */}
          <main className="flex-1 space-y-8">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-32 text-gray-400">
                <Loader2 size={40} className="animate-spin mb-4 text-[#BE9447]" />
                <p>Loading luxury spaces...</p>
              </div>
            ) : filteredRooms.length === 0 ? (
              <div className="text-center py-20 bg-white/50 rounded-xl border border-[#E8E2D2]">
                <h3 className="text-xl font-serif text-[#0f2c23] mb-2">No layouts match your filter</h3>
                <p className="text-gray-500 text-sm">Try resetting filters to explore all configurations.</p>
                <button 
                  onClick={() => {
                    setPriceRange(25000);
                    setSelectedTypes(["All"]);
                    setSelectedAmenities([]);
                  }}
                  className="mt-4 px-6 py-2 border border-[#BE9447] text-[#BE9447] rounded-full text-xs font-bold uppercase tracking-wider hover:bg-[#BE9447] hover:text-white transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              filteredRooms.map((room) => (
                <div 
                  key={room.id}
                  className="flex flex-col md:flex-row bg-[#fdfdf9] border border-[#f0ecdf] rounded-xl overflow-hidden hover:shadow-xl transition-all duration-300 group"
                >
                  {/* Image Container */}
                  <div className="relative w-full md:w-[320px] lg:w-[380px] h-64 md:h-auto shrink-0 overflow-hidden bg-gray-100">
                    <Image
                      src={room.cover_image || "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80"}
                      alt={room.room_name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 768px) 100vw, 400px"
                    />
                  </div>

                  {/* Content Container */}
                  <div className="flex-1 min-w-0 p-6 md:p-8 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <h2 className="text-2xl font-serif text-[#0f2c23] group-hover:text-[#BE9447] transition-colors">
                          {room.room_name}
                        </h2>
                      </div>

                      {/* Meta Information Badges */}
                      <div className="flex flex-wrap items-center gap-4 text-xs text-[#8A8575] mb-4">
                        <div className="flex items-center gap-1.5 bg-[#E8E2D2]/40 px-2.5 py-1 rounded">
                          <Maximize size={14} className="text-[#BE9447]" />
                          <span>{room.sqft || "N/A Sqft"}</span>
                        </div>
                        <div className="flex items-center gap-1.5 bg-[#E8E2D2]/40 px-2.5 py-1 rounded">
                          <Users size={14} className="text-[#BE9447]" />
                          <span>Up to {room.max_adults || 2} Adults</span>
                        </div>
                        <div className="flex items-center gap-1.5 bg-[#E8E2D2]/40 px-2.5 py-1 rounded font-semibold text-[#0f2c23]">
                          <span>{room.room_type}</span>
                        </div>
                      </div>

                      {/* Clean Text Preview (Strips HTML tags from Quill Editor output) */}
                      <p className="mb-6 w-full text-sm leading-relaxed text-gray-600 line-clamp-3">
                        {getPlainText(room.description) || "No description available."}
                      </p>
                    </div>

                    {/* Pricing Actions Component Layout */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#f0ecdf] mt-auto">
                      <div>
                        <span className="text-2xl font-serif text-[#0f2c23] font-bold">
                          ₹{Number(room.price).toLocaleString("en-IN")}
                        </span>
                        <span className="text-xs text-gray-500 font-medium ml-1">/ night onwards</span>
                      </div>
                      <Link 
                        href={`/Rooms/${room.slug}`} 
                        className="px-6 py-2.5 bg-[#0f2c23] text-white text-center text-xs font-bold tracking-[0.1em] uppercase hover:bg-[#BE9447] transition-all duration-300 rounded"
                      >
                        View Details & Inventory
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}

            {/* In-House Buyout Fast Marketing Banner */}
            <div className="bg-[#0f2c23] text-white p-8 rounded-xl flex flex-col md:flex-row items-center justify-between gap-6 mt-12">
              <div>
                <h3 className="text-xl md:text-2xl font-serif mb-2 text-[#E8E2D2]">Planning a Group Stay or Pre-Wedding Event?</h3>
                <p className="text-gray-300 text-sm max-w-xl">
                  Book out the full resort buyouts option ensuring complete privacy across all 15 luxury rooms for your 50+ guests. **Outside catering is warmly welcomed!**
                </p>
              </div>
              <Link 
                href="/Contact" 
                className="whitespace-nowrap px-6 py-3 bg-[#BE9447] text-white font-bold text-xs tracking-wider uppercase rounded hover:bg-white hover:text-[#0f2c23] transition-colors"
              >
                Request Group Quote
              </Link>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  X, 
  CalendarDays, 
  Plus, 
  Minus, 
  Phone, 
  Mail,
  Clock,
  MapPin,
  ArrowRight,
  BedDouble,
  Waves,
  Sparkles,
  Users,
  Gamepad2,
  ChevronDown
} from "lucide-react";
import Image from "next/image";

const FacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={props.className} {...props}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={props.className} {...props}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false); 
  const [hoveredIdx, setHoveredIdx] = useState<number>(0);
  const [resortTime, setResortTime] = useState("");

  // Advanced Booking Type States
  const [bookingType, setBookingType] = useState<"stay" | "pool" | "wedding" | "corporate">("stay");

  // 1. Stays inputs
  const [checkIn, setCheckIn] = useState("2026-06-25");
  const [checkOut, setCheckOut] = useState("2026-06-28");
  const [rooms, setRooms] = useState(1);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);

  // 2. Pool party inputs
  const [poolDate, setPoolDate] = useState("2026-06-25");
  const [poolGuests, setPoolGuests] = useState(15);
  const [poolSlot, setPoolSlot] = useState<"morning" | "evening" | "full">("evening");

  // 3. Wedding / Celebrations inputs
  const [weddingDate, setWeddingDate] = useState("2026-06-25");
  const [weddingGuests, setWeddingGuests] = useState(100);
  const [weddingType, setWeddingType] = useState("Haldi-Mehendi");
  const [withOvernightStay, setWithOvernightStay] = useState(true);

  // 4. Corporate inputs
  const [corpDate, setCorpDate] = useState("2026-06-25");
  const [corpGuests, setCorpGuests] = useState(40);
  const [banquetNeeded, setBanquetNeeded] = useState(true);
  const [corpRooms, setCorpRooms] = useState(10);

  const pathname = usePathname();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const mobileBookingRef = useRef<HTMLDivElement>(null);

  const navLinks = [
    { name: "Home", href: "/", tagline: "Your Private Jaipur Sanctuary", image: "https://images.unsplash.com/photo-1610641818989-c2051b5e2cfd?auto=format&fit=crop&w=1200&q=80" },
    { name: "Rooms", href: "/Rooms", tagline: "15 Premium Rooms (50+ Stay)", image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" },
    { name: "Gallery", href: "/Gallery", tagline: "Oasis Pool & Stunning lawns", image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80" },
    { name: "Wedding & Events", href: "/EventsWedding", tagline: "Dream Pre-Wedding & Celebrations", image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80" },
    { name: "Gaming Zone", href: "/games", tagline: "Unwind with Active Indoor Play", image: "https://images.unsplash.com/photo-1611195974226-a6a9be9dd763?auto=format&fit=crop&w=1200&q=80" },
    { name: "Contact Us", href: "/Contact", tagline: "Get customized packages", image: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80" },
    { name: "About Us", href: "/About", tagline: "The Story Behind Your Sanctuary", image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80" },
  ];

  const eliteEase = "cubic-bezier(0.16, 1, 0.3, 1)";

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setResortTime(now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;

      const clickedInsideDesktop =
        dropdownRef.current?.contains(target);

      const clickedInsideMobile =
        mobileBookingRef.current?.contains(target);

      if (
        !clickedInsideDesktop &&
        !clickedInsideMobile
      ) {
        setIsBookingOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside,
      );
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen || (isBookingOpen && window.innerWidth < 1024) ? "hidden" : "unset";
  }, [isMenuOpen, isBookingOpen]);

 const isHideHeader = pathname === "/login" || pathname.startsWith("/dashboard") || pathname.startsWith("/housekeeping") || pathname.startsWith("/kitchen");
  
  if (isHideHeader) {
    return null;
  }

  // Formats selection details and opens WhatsApp with prefilled message
  const handleBookingSubmit = () => {
    const phoneNumber = "918955981214";
    let message = "";

    if (bookingType === "stay") {
      message = `Hello Sparsh Canopy Resort! I would like to book a luxury group stay.

📅 Check-in: ${checkIn}
📅 Check-out: ${checkOut}
🏨 Rooms Needed: ${rooms}
👥 Guests Count: ${adults} Adults, ${children} Children`;
    } else if (bookingType === "pool") {
      const slotLabel = poolSlot === "morning" ? "Morning Slot (7 AM - 1 PM)" : poolSlot === "evening" ? "Evening Slot (2 PM - 8 PM)" : "Full Day (7 AM - 8 PM)";
      message = `Hello Sparsh Canopy Resort! I would like to inquire about booking a Pool Party.

📅 Event Date: ${poolDate}
👥 Guest Count: ${poolGuests} Guests
⏰ Timing Slot: ${slotLabel}`;
    } else if (bookingType === "wedding") {
      message = `Hello Sparsh Canopy Resort! I would like to plan an event / celebration.

📅 Event Date: ${weddingDate}
✨ Event Type: ${weddingType}
👥 Guest Count: ${weddingGuests} Attendees
🏨 Overnight Stay Rooms Needed: ${withOvernightStay ? "Yes (50+ Stay Buyout)" : "No (Day-use Lawn & Banquet only)"}`;
    } else if (bookingType === "corporate") {
      message = `Hello Sparsh Canopy Resort! I would like to plan a Corporate Meeting / Retreat.

📅 Event Date: ${corpDate}
👥 Guest Count: ${corpGuests} Team Members
🏛️ Banquet Hall Required: ${banquetNeeded ? "Yes" : "No"}
🏨 Rooms Required: ${corpRooms} Rooms`;
    }

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, "_blank");
    setIsBookingOpen(false);
  };

  const renderBookingWidgetContent = () => {
    return (
      <div className="w-full text-[#0F2C23]">
        <h3 className="text-lg font-serif font-light mb-4 text-center tracking-wide">Customize Your Experience</h3>
        
        {/* Booking Tabs */}
        <div className="grid grid-cols-4 gap-1.5 mb-5 border-b border-gray-100 pb-3">
          {[
            { id: "stay", label: "Stay", icon: BedDouble },
            { id: "pool", label: "Pool", icon: Waves },
            { id: "wedding", label: "Events", icon: Sparkles },
            { id: "corporate", label: "Corp.", icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = bookingType === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setBookingType(tab.id as any)}
                className={`flex flex-col items-center gap-1 py-2 rounded-lg transition-all duration-300 ${
                  isSelected 
                    ? "bg-[#0F2C23] text-white shadow-sm" 
                    : "bg-gray-50 text-gray-400 hover:text-[#0F2C23] hover:bg-gray-100"
                }`}
              >
                <Icon size={16} />
                <span className="text-[10px] font-sans font-bold tracking-wider">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Fields Based on Tabs */}
        <div className="min-h-[220px]">
          {/* 1. LUXURY STAY FIELDS */}
          {bookingType === "stay" && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="w-full sm:w-1/2">
                  <label className="block text-gray-400 text-[9px] mb-1 font-bold uppercase tracking-widest">Check-in</label>
                  <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="w-full bg-gray-50 border border-gray-200 focus:border-[#b89565] text-xs rounded-lg py-2 px-2.5 outline-none font-semibold" />
                </div>
                <div className="w-full sm:w-1/2">
                  <label className="block text-gray-400 text-[9px] mb-1 font-bold uppercase tracking-widest">Check-out</label>
                  <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="w-full bg-gray-50 border border-gray-200 focus:border-[#b89565] text-xs rounded-lg py-2 px-2.5 outline-none font-semibold" />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider block">Rooms</span>
                  <span className="text-gray-400 text-[9px]">(15 suites available)</span>
                </div>
                <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg p-1 border border-gray-200">
                  <button onClick={() => setRooms(Math.max(1, rooms - 1))} className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-100 shadow-sm hover:text-[#b89565] transition-all"><Minus size={11} strokeWidth={3} /></button>
                  <span className="font-bold w-4 text-center text-xs">{rooms}</span>
                  <button onClick={() => setRooms(Math.min(15, rooms + 1))} className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-100 shadow-sm hover:text-[#b89565] transition-all"><Plus size={11} strokeWidth={3} /></button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider block">Adults</span>
                  <span className="text-gray-400 text-[9px]">12+ Years</span>
                </div>
                <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg p-1 border border-gray-200">
                  <button onClick={() => setAdults(Math.max(1, adults - 1))} className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-100 shadow-sm hover:text-[#b89565] transition-all"><Minus size={11} strokeWidth={3} /></button>
                  <span className="font-bold w-4 text-center text-xs">{adults}</span>
                  <button onClick={() => setAdults(adults + 1)} className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-100 shadow-sm hover:text-[#b89565] transition-all"><Plus size={11} strokeWidth={3} /></button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider block">Children</span>
                  <span className="text-gray-400 text-[9px]">Under 12 Years</span>
                </div>
                <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg p-1 border border-gray-200">
                  <button onClick={() => setChildren(Math.max(0, children - 1))} className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-100 shadow-sm hover:text-[#b89565] transition-all"><Minus size={11} strokeWidth={3} /></button>
                  <span className="font-bold w-4 text-center text-xs">{children}</span>
                  <button onClick={() => setChildren(children + 1)} className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-100 shadow-sm hover:text-[#b89565] transition-all"><Plus size={11} strokeWidth={3} /></button>
                </div>
              </div>
            </div>
          )}

          {/* 2. POOL PARTY FIELDS */}
          {bookingType === "pool" && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <div>
                <label className="block text-gray-400 text-[9px] mb-1 font-bold uppercase tracking-widest">Event Date</label>
                <input type="date" value={poolDate} onChange={(e) => setPoolDate(e.target.value)} className="w-full bg-gray-50 border border-gray-200 focus:border-[#b89565] text-xs rounded-lg py-2 px-2.5 outline-none font-semibold" />
              </div>

              <div>
                <label className="block text-gray-400 text-[9px] mb-1 font-bold uppercase tracking-widest">Timing Slot</label>
                <div className="grid grid-cols-3 gap-1.5 mt-1">
                  {[
                    { id: "morning", label: "Morning (7am-1pm)" },
                    { id: "evening", label: "Evening (2pm-8pm)" },
                    { id: "full", label: "Full Day" },
                  ].map((slot) => (
                    <button
                      key={slot.id}
                      onClick={() => setPoolSlot(slot.id as any)}
                      className={`py-2 px-1 rounded-lg text-[9px] font-bold uppercase tracking-wider border transition-all duration-300 ${
                        poolSlot === slot.id
                          ? "bg-[#0f2c23] text-white border-[#0f2c23]"
                          : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      {slot.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider block">Expected Guests</span>
                  <span className="text-gray-400 text-[9px]">(Capacity up to 200+)</span>
                </div>
                <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg p-1 border border-gray-200">
                  <button onClick={() => setPoolGuests(Math.max(5, poolGuests - 5))} className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-100 shadow-sm hover:text-[#b89565] transition-all"><Minus size={11} strokeWidth={3} /></button>
                  <span className="font-bold w-6 text-center text-xs">{poolGuests}</span>
                  <button onClick={() => setPoolGuests(poolGuests + 5)} className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-100 shadow-sm hover:text-[#b89565] transition-all"><Plus size={11} strokeWidth={3} /></button>
                </div>
              </div>
            </div>
          )}

          {/* 3. WEDDING & EVENTS FIELDS */}
          {bookingType === "wedding" && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="w-full sm:w-1/2">
                  <label className="block text-gray-400 text-[9px] mb-1 font-bold uppercase tracking-widest">Event Date</label>
                  <input type="date" value={weddingDate} onChange={(e) => setWeddingDate(e.target.value)} className="w-full bg-gray-50 border border-gray-200 focus:border-[#b89565] text-xs rounded-lg py-2 px-2.5 outline-none font-semibold" />
                </div>
                <div className="w-full sm:w-1/2">
                  <label className="block text-gray-400 text-[9px] mb-1 font-bold uppercase tracking-widest">Event Type</label>
                  <select value={weddingType} onChange={(e) => setWeddingType(e.target.value)} className="w-full bg-gray-50 border border-gray-200 focus:border-[#b89565] text-xs rounded-lg py-2 px-2.5 outline-none font-semibold cursor-pointer">
                    <option value="Haldi-Mehendi">Haldi & Mehendi</option>
                    <option value="Sangeet">Sangeet Ceremony</option>
                    <option value="Small Wedding">Boutique Wedding</option>
                    <option value="Birthday Party">Birthday Party</option>
                    <option value="Other Function">Other Event</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider block">Estimated Attendees</span>
                  <span className="text-gray-400 text-[9px]">(Max 200+ capacity)</span>
                </div>
                <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg p-1 border border-gray-200">
                  <button onClick={() => setWeddingGuests(Math.max(20, weddingGuests - 10))} className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-100 shadow-sm hover:text-[#b89565] transition-all"><Minus size={11} strokeWidth={3} /></button>
                  <span className="font-bold w-8 text-center text-xs">{weddingGuests}</span>
                  <button onClick={() => setWeddingGuests(weddingGuests + 10)} className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-100 shadow-sm hover:text-[#b89565] transition-all"><Plus size={11} strokeWidth={3} /></button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider block">Include Overnight Stays?</span>
                  <span className="text-gray-400 text-[9px]">(15 luxury rooms for 50+ sleep)</span>
                </div>
                <button
                  onClick={() => setWithOvernightStay(!withOvernightStay)}
                  className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 focus:outline-none ${
                    withOvernightStay ? "bg-[#0F2C23]" : "bg-gray-200"
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-300 ${withOvernightStay ? "translate-x-6" : "translate-x-0"}`} />
                </button>
              </div>
            </div>
          )}

          {/* 4. CORPORATE RETREAT FIELDS */}
          {bookingType === "corporate" && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <div>
                <label className="block text-gray-400 text-[9px] mb-1 font-bold uppercase tracking-widest">Retreat Date</label>
                <input type="date" value={corpDate} onChange={(e) => setCorpDate(e.target.value)} className="w-full bg-gray-50 border border-gray-200 focus:border-[#b89565] text-xs rounded-lg py-2 px-2.5 outline-none font-semibold" />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider block">Team Size</span>
                  <span className="text-gray-400 text-[9px]">(Corporate delegation)</span>
                </div>
                <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg p-1 border border-gray-200">
                  <button onClick={() => setCorpGuests(Math.max(10, corpGuests - 5))} className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-100 shadow-sm hover:text-[#b89565] transition-all"><Minus size={11} strokeWidth={3} /></button>
                  <span className="font-bold w-6 text-center text-xs">{corpGuests}</span>
                  <button onClick={() => setCorpGuests(corpGuests + 5)} className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-100 shadow-sm hover:text-[#b89565] transition-all"><Plus size={11} strokeWidth={3} /></button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider block">Ac Banquet Hall Needed?</span>
                  <span className="text-gray-400 text-[9px]">(Meeting / Presentation setups)</span>
                </div>
                <button
                  onClick={() => setBanquetNeeded(!banquetNeeded)}
                  className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 focus:outline-none ${
                    banquetNeeded ? "bg-[#0F2C23]" : "bg-gray-200"
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-300 ${banquetNeeded ? "translate-x-6" : "translate-x-0"}`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider block">Overnight Rooms Needed</span>
                  <span className="text-gray-400 text-[9px]">(Max 15 rooms setup)</span>
                </div>
                <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg p-1 border border-gray-200">
                  <button onClick={() => setCorpRooms(Math.max(0, corpRooms - 1))} className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-100 shadow-sm hover:text-[#b89565] transition-all"><Minus size={11} strokeWidth={3} /></button>
                  <span className="font-bold w-4 text-center text-xs">{corpRooms}</span>
                  <button onClick={() => setCorpRooms(Math.min(15, corpRooms + 1))} className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-100 shadow-sm hover:text-[#b89565] transition-all"><Plus size={11} strokeWidth={3} /></button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        <button 
          onClick={handleBookingSubmit}
          className="w-full bg-[#0F2C23] hover:bg-[#b89565] text-white py-3.5 rounded-xl text-[10px] font-sans font-bold tracking-widest transition-all duration-500 shadow-md hover:-translate-y-0.5 flex items-center justify-center gap-2 mt-4"
        >
          <Phone size={13} fill="currentColor" /> BOOK VIA WHATSAPP INQUIRY
        </button>
      </div>
    );
  };

  return (
    <>
      <header style={{ transitionTimingFunction: eliteEase }} className={`fixed top-0 left-0 right-0 z-40 transition-all duration-700 ${scrolled ? "bg-white/95 py-3 shadow-[0_4px_30px_rgba(15,44,35,0.03)]" : "bg-transparent py-5"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative flex items-center justify-between h-16">
            <div className="flex-1 flex items-center justify-start">
              <button onClick={() => setIsMenuOpen(true)} className="flex items-center gap-3 group focus:outline-none" aria-label="Open Navigation Drawer">
                <div className="flex flex-col gap-1.5 justify-center items-center w-6 h-5 relative">
                  <span className={`block h-0.5 w-6 rounded-full transition-all duration-500 group-hover:scale-x-75 origin-left ${scrolled ? "bg-[#0F2C23]" : "bg-white"}`} />
                  <span className={`block h-0.5 w-6 rounded-full transition-all duration-500 ${scrolled ? "bg-[#0F2C23]" : "bg-white"}`} />
                  <span className={`block h-0.5 w-4 rounded-full transition-all duration-500 origin-left self-start group-hover:w-6 ${scrolled ? "bg-[#0F2C23]" : "bg-white"}`} />
                </div>
                <span className={`hidden sm:inline-block text-xs font-bold uppercase tracking-[0.25em] transition-colors duration-500 ${scrolled ? "text-[#0F2C23] group-hover:text-[#b89565]" : "text-white group-hover:text-white/80"}`}>Menu</span>
              </button>
            </div>
            
            <div className="flex-none z-10">
              <Link href="/" className="flex items-center group">
                <div className="relative w-14 h-14 sm:w-16 sm:h-16 lg:w-45 lg:h-40 transition-transform duration-500 group-hover:scale-105">
                  <Image src="/image/final-spars.svg" alt="Brand Logo" fill className={`object-contain ${scrolled ? "filter invert" : "text-white"} `} priority />
                </div>
              </Link>
            </div>

            <div className="flex-1 flex items-center justify-end" ref={dropdownRef}>
              <div className="relative">
                <button onClick={() => setIsBookingOpen(!isBookingOpen)} className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all duration-500 active:scale-95 shadow-md ${scrolled ? "bg-[#0F2C23] text-white hover:bg-[#b89565]" : "bg-white/10 hover:bg-white/25 text-white border border-white/20 backdrop-blur-sm"}`}>
                  <CalendarDays size={14} strokeWidth={2} />
                  <span className="hidden sm:inline">Book Experience</span>
                  <span className="inline sm:hidden">Book</span>
                </button>
                
                {/* Desktop Booking Dropdown */}
                <div style={{ transitionTimingFunction: eliteEase }} className={`hidden lg:block absolute top-[calc(100%+16px)] right-0 w-[380px] bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.12)] border border-gray-100 p-6 z-50 origin-top-right ${isBookingOpen ? "opacity-100 translate-y-0 scale-100 pointer-events-auto" : "opacity-0 -translate-y-4 scale-95 pointer-events-none"}`}>
                  {renderBookingWidgetContent()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* BACKDROP */}
      <div className={`fixed inset-0 bg-black/60 backdrop-blur-[6px] z-50 transition-all duration-700 ease-in-out ${isMenuOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"}`} onClick={() => setIsMenuOpen(false)} />

      {/* MENU DRAWER CONTAINER */}
      <div style={{ transitionTimingFunction: eliteEase }} className={`fixed top-0 left-0 h-full overflow-y-auto w-full lg:w-[1000px] bg-[#FAF8F6] shadow-2xl z-50 transition-all duration-700 flex select-none overflow-hidden ${isMenuOpen ? "translate-x-0 opacity-100" : "-translate-x-full opacity-90"}`}>
        
        {/* LEFT PANEL: Nav links */}
        <div className="w-full lg:w-[520px] shrink-0 h-full flex flex-col p-8 sm:p-12 relative z-10 bg-[#FAF8F6]">
          <div className="flex items-center justify-between pb-6 border-b border-[#f2e5c8]/30 mb-8">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 rounded-full flex items-center justify-center p-1.5 border border-[#f2e5c8]/15">
                <Image src="/image/logo.png" alt="Brand Logo" fill className="object-contain filter brightness-110" />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-sm tracking-[0.15em] uppercase text-[#0f2c23]">Sparsh Canopy</span>
                <span className="text-[8px] font-sans font-bold tracking-[0.25em] uppercase text-[#b89565]">Exquisite Escape</span>
              </div>
            </div>
            <button onClick={() => setIsMenuOpen(false)} className="group p-2.5 rounded-full border border-[#f2e5c8]/60 hover:border-[#b89565]/40 hover:bg-white transition-all duration-500 hover:rotate-90 text-[#0F2C23] hover:text-[#b89565]" aria-label="Close menu">
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <nav className="flex flex-col space-y-1 my-auto">
            {navLinks.map((link, index) => {
              const isActive = pathname === link.href;
              const isHovered = hoveredIdx === index;
              return (
                <Link key={link.name} href={link.href} onClick={() => setIsMenuOpen(false)} onMouseEnter={() => setHoveredIdx(index)} style={{ transitionDelay: isMenuOpen ? `${100 + index * 45}ms` : "0ms", transitionTimingFunction: eliteEase }} className={`group flex items-center gap-5 py-3 ${isMenuOpen ? "translate-x-0 opacity-100" : "-translate-x-8 opacity-0"}`}>
                  <div className="flex flex-col items-center shrink-0">
                    <span className={`text-[10px] font-sans font-bold tracking-wider transition-colors ${isHovered ? "text-[#b89565]" : "text-[#0f2c23]/30"}`}>{String(index + 1).padStart(2, "0")}</span>
                    <span className={`h-[1px] bg-[#b89565] transition-all ${isHovered ? "w-4 mt-0.5 opacity-100" : "w-0 opacity-0"}`} />
                  </div>
                  <div className="flex flex-col">
                    <span className={`font-serif text-xl sm:text-2xl font-light tracking-wide transition-all group-hover:translate-x-2 ${isActive ? "text-[#b89565] font-normal" : "text-[#0F2C23] group-hover:text-[#b89565]"}`}>{link.name}</span>
                    <span className={`text-[9px] font-sans tracking-widest uppercase text-gray-400 mt-1 pl-0.5 transition-all block ${isHovered ? "opacity-100 translate-x-2 text-[#b89565]/80" : "opacity-0"}`}>{link.tagline}</span>
                  </div>
                </Link>
              );
            })}
          </nav>

          <div style={{ transitionDelay: isMenuOpen ? "400ms" : "0ms", transitionTimingFunction: eliteEase }} className={`mt-auto pt-8 border-t border-[#f2e5c8]/30 space-y-5 transition-all duration-700 ${isMenuOpen ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}>
            <div className="space-y-2.5 text-[#0F2C23] text-xs font-sans font-light">
              <a href="tel:+918955981214" className="flex items-center gap-3 hover:text-[#b89565] group">
                <Phone size={13} className="text-[#b89565]" />
                <span>+91 89559 81214</span>
              </a>
              <a href="mailto:sparshcanopyresort@gmail.com" className="flex items-center gap-3 hover:text-[#b89565] group">
                <Mail size={13} className="text-[#b89565]" />
                <span>sparshcanopyresort@gmail.com</span>
              </a>
            </div>
            <div className="flex items-center gap-2.5 pt-2">
              <a href="https://www.instagram.com/sparshcanopyresort/" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full border border-[#f2e5c8]/60 flex items-center justify-center hover:bg-[#b89565] hover:text-white transition-all text-gray-500"><InstagramIcon className="w-3.5 h-3.5" /></a>
              <a href="https://www.google.com/maps/place/Sparsh+Canopy+Resort+Jaipur/@26.8359517,75.706479,777m/data=!3m2!1e3!4b1!4m9!3m8!1s0x396c4b673ce041a9:0x14bfbfb6ba974ea9!5m2!4m1!1i2!8m2!3d26.8359517!4d75.706479" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full border border-[#f2e5c8]/60 flex items-center justify-center hover:bg-[#b89565] hover:text-white transition-all text-gray-500"><FacebookIcon className="w-3.5 h-3.5" /></a>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Dynamic images */}
        <div className="hidden lg:flex lg:w-[480px] shrink-0 h-full relative overflow-hidden bg-black/10 border-l border-[#f2e5c8]/20 items-center justify-center">
          {navLinks.map((link, index) => {
            const isHovered = hoveredIdx === index;
            return (
              <div key={index} className={`absolute inset-0 w-full h-full transition-all duration-[1200ms] ease-out ${isHovered ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-105 pointer-events-none"}`}>
                <Image src={link.image} alt={link.name} fill className="object-cover" sizes="35vw" priority />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071310]/90 via-[#071310]/10 to-transparent pointer-events-none" />
              </div>
            );
          })}
          <div className="absolute bottom-12 left-10 right-10 flex flex-col space-y-4 p-6 bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl text-white">
            <div className="space-y-1.5 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-[#b89565]">
                <MapPin size={13} strokeWidth={2} />
                <span className="text-[9px] font-sans font-bold tracking-[0.2em] uppercase">Coordinates</span>
              </div>
              <p className="text-sm font-sans tracking-widest font-light text-gray-200">26° 50' 09" N • 75° 42' 23" E</p>
            </div>
            <div className="flex justify-between items-center pt-1">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[#b89565]">
                  <Clock size={13} strokeWidth={2} />
                  <span className="text-[9px] font-sans font-bold tracking-[0.2em] uppercase">Resort Time</span>
                </div>
                <p className="text-lg font-mono font-medium text-white tracking-widest">{resortTime || "12:07:14 AM"}</p>
              </div>
              <div className="px-3.5 py-1.5 rounded-full bg-[#183c31]/90 border border-[#b89565]/30 text-[8px] font-sans font-extrabold tracking-widest text-[#b89565] uppercase">Active Escape</div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE BOOKING SHEETS */}
      <div className={`fixed inset-0 bg-black/60 backdrop-blur-[3px] z-50 lg:hidden transition-all duration-500 ease-in-out ${isBookingOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"}`} onClick={() => setIsBookingOpen(false)} />
      <div
        ref={mobileBookingRef}
        style={{ transitionTimingFunction: eliteEase }}
        className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-[2.5rem] p-6 pb-10 z-50 transition-all duration-600 lg:hidden overflow-y-auto max-h-[85vh] ${
          isBookingOpen
            ? "translate-y-0 opacity-100"
            : "translate-y-full opacity-0"
        }`}
      >
        <div className="w-12 h-1 bg-gray-200 rounded-full mx-auto mb-6" />
        <div className="relative">
          <button onClick={() => setIsBookingOpen(false)} className="absolute -top-1.5 right-0 p-2 rounded-full bg-gray-100 text-gray-500"><X className="w-4 h-4" /></button>
          {renderBookingWidgetContent()}
        </div>
      </div>
    </>
  );
}
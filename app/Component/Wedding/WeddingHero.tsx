import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CalendarDays } from 'lucide-react';

export default function EventsHero() {
  return (
    <section className="relative w-full min-h-screen lg:h-[90vh] flex items-center bg-[#0F2C23] overflow-hidden">
      {/* Background Media Engine */}
      <div className="absolute inset-0 w-full h-full">
        <Image
          src="/image/image.png" 
          alt="Luxury Wedding Venue Setup"
          fill
          priority
          className="object-cover object-center scale-105 animate-subtle-zoom"
        />
        
        {/* Modern Layered Shading System */}
        {/* Top-down crisp vignette specifically to host your fixed transparent header layout safely */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/20 to-[#000]/40 z-10" />
        {/* Left radial drop shadow layer ensuring unmatched typographical legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#000]/90 via-[#000]/50 to-transparent z-10" />
      </div>

      {/* Main Structural Layout Grid */}
      <div className="relative z-20 max-w-7xl mx-auto px-6 lg:px-12 w-full pt-32 pb-20 lg:pt-24 lg:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* LEFT COLUMN: Clean Minimalist Typography */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 rounded-full text-white">
              <CalendarDays size={14} className="text-[#b89565]" />
              <span className="text-[11px] font-medium tracking-[0.2em] uppercase">
                An Elegant Venue in Jaipur
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl xl:text-[72px] font-serif text-white font-normal leading-[1.08] tracking-tight">
              Crafting Unforgettable <br className="hidden sm:inline"/>
              <span className="font-italic text-[#b89565] italic font-light">Celebrations</span>
            </h1>
            
            <p className="text-base sm:text-lg text-gray-300 max-w-xl font-light leading-relaxed">
              Luxury weddings, pool parties, and corporate galas custom tailored down to the absolute finest detail.
            </p>
          </div>

          {/* RIGHT COLUMN: Modern Floating Glass Conversion Card */}
          <div className="lg:col-span-5 xl:col-span-4 w-full">
            <div className="bg-[#0F2C23]/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 sm:p-8 text-white shadow-2xl space-y-6">
              <div>
                <h3 className="text-xl font-serif text-white mb-2">Plan Your Grand Affair</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Host stunning group bookings of up to 50+ guests across our luxurious estate. 
                </p>
              </div>

              <div className="space-y-3.5 pt-2">
                {/* Clean Filled Primary Action Button */}
                <Link 
                  href="/book-event" 
                  className="group flex items-center justify-between w-full bg-[#b89565] hover:bg-white text-white hover:text-[#0F2C23] px-6 py-4 rounded-xl text-xs font-bold uppercase tracking-[0.15em] transition-all duration-300"
                >
                  <span>Book An Event</span>
                  <ArrowRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
                </Link>
                
                {/* Ghost Secondary Action Button */}
                <Link 
                  href="/packages" 
                  className="flex items-center justify-center w-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white px-6 py-4 rounded-xl text-xs font-bold uppercase tracking-[0.15em] transition-all duration-300 text-center"
                >
                  Explore Event Packages
                </Link>
              </div>

              {/* Quick Footer Meta Inside Card */}
              <div className="pt-4 border-t border-white/5 text-[11px] text-gray-400 text-center flex items-center justify-center gap-4">
                <span>✓ Outside Catering Welcomed</span>
                <span className="text-white/20">|</span>
                <span>✓ Complete Privacy</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
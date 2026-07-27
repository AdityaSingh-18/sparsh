"use client";

import Image from "next/image";

export default function AboutSection() {
  return (
    <section className="relative w-full bg-[#FCFAF5] py-24 md:py-32 px-4 sm:px-6 lg:px-8 border-b border-[#f2e5c8]/20 select-none overflow-hidden flex flex-col items-center justify-center text-center">
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center space-y-3 md:space-y-4 animate-in fade-in duration-1000">
        
        {/* 1. Small, Elegant Centered Logo */}
        <div className="">
          <Image
            src="/image/surya-se-energy.svg"
            alt="Sparsh Canopy Logo"
            width={80}
            height={80}
            className="object-contain filter brightness-110"
            priority
          />
        </div>

        {/* 2. Micro Location Tag */}
        <span className="text-[10px] font-sans font-bold tracking-[0.4em] uppercase text-[#b89565]">
          Jaipur • Jaisinghpura
        </span>

        {/* 3. High-End Editorial Heading */}
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-light text-[#0f2c23] tracking-wide leading-tight max-w-3xl">
          Bespoke Celebrations & Stays <br className="hidden sm:block" />
          <span className="italic font-serif">In Your Own Private Sanctuary</span>
        </h2>

        {/* 4. Fine gold line spacer */}
        <div className="w-12 h-[1px] bg-[#b89565]/30" />

        {/* 5. Precise Paragraph containing all key specifications */}
        <p className="text-[#3a4440] font-sans font-light text-sm md:text-base leading-relaxed max-w-3xl px-4 md:px-0">
          Perfect for small weddings, vibrant Haldi-Mehendi functions, family celebrations, and corporate events. 
          With 15 premium rooms hosting <b>50+ overnight guests</b>, a stunning pool, an elegant banquet hall, 
          and a lively gaming zone, we comfortably accommodate <b>200+ event attendees</b>. Enjoy complete culinary 
          freedom with outside catering allowed and custom menu planning tailored just for you.
        </p>

      </div>
    </section>
  );
}
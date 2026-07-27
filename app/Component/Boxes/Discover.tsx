"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { BedDouble, Utensils, Sparkles, Waves, Gamepad2, Users, ArrowUpRight } from "lucide-react";

// Custom premium feature data for Sparsh Canopy Resort Jaipur
const features = [
  {
    name: "Premium Stay",
    icon: BedDouble,
    subtitle: "Rooms & Group Getaways",
    description: "Featuring 15 thoughtfully designed rooms that comfortably sleep 50+ overnight guests. Ideal for large family staycations, wedding groups, and reunions.",
    image: "/image/stay-rooms.jpeg",
    href: "/Rooms",
  },
  {
    name: "catering freedom",
    icon: Utensils,
    subtitle: "Custom Menus Allowed",
    description: "Enjoy the absolute freedom to bring your own preferred outside chefs, or collaborate with our culinary experts to design customized multi-cuisine buffet layouts.",
    image: "/image/dining.webp",
    href: "/Contact",
  },
  {
    name: "Small Weddings",
    icon: Sparkles,
    subtitle: "Intimate Celebrations",
    description: "Transform your Haldi, Mehendi, Roka, or Sangeet functions into a fairy tale. Host up to 200+ guests in our indoor banquet hall and open-air lawns.",
    image: "/image/small-weddings.jpeg",
    href: "/Contact",
  },
  {
    name: "Poolside Party Area",
    icon: Waves,
    subtitle: "Main & Private Pool",
    description: "Our glittering swimming pool and open-air poolside deck form the ultimate tropical setting for high-energy pool parties, birthdays, and evening cocktails.",
    image: "/image/pool-side-party.webp",
    href: "/Contact",
  },
  {
    name: "Active Gaming Zone",
    icon: Gamepad2,
    subtitle: "Entertainment Arena",
    description: "Keep your friends, family, and kids thrilled throughout your stay. Engage in a dedicated arena filled with exciting indoor and outdoor activities.",
    image: "/image/active-gaming.webp",
    href: "/Contact",
  },
  {
    name: "Meetings & Retreats",
    icon: Users,
    subtitle: "Productive Getaways",
    description: "Combine work and leisure. Host brainstorming sessions in our quiet banquet hall, paired with outdoor team-building activities and poolside dinners.",
    image: "/image/meeting-retreats.webp",
    href: "/Contact",
  },
];

export default function Discover() {
  const [activeIdx, setActiveIdx] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  // Advanced IntersectionObserver to track scroll triggers
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.getAttribute("data-index"));
            setActiveIdx(index);
          }
        });
      },
      {
        rootMargin: "-40% 0px -40% 0px",
        threshold: 0.1,
      }
    );

    refs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section className="relative w-full bg-[#FCFAF5] py-20 lg:py-32 px-4 sm:px-6 lg:px-8 border-b border-[#f2e5c8]/20 select-none">
      <div className="w-full max-w-7xl mx-auto">
        
        {/* Interactive Sticky Scroll Layout Grid */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 items-start">
          
          {/* Left Column: Natural Scrolling Content (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col">
            
            {/* Intro Panel: Welcomes user and introduces scroll mechanic */}
            <div className="min-h-[40vh] lg:min-h-[50vh] flex flex-col justify-center space-y-4 pb-12">
              <span className="text-[10px] font-sans font-bold tracking-[0.35em] uppercase text-[#b89565]">
                The Resort Experience
              </span>
              <h2 className="text-4xl md:text-5xl font-serif font-light text-[#0f2c23] leading-tight tracking-wide">
                Discover <span className="italic font-serif">Sparsh Canopy</span>
              </h2>
              <p className="text-gray-500 font-sans font-light leading-relaxed text-sm md:text-base max-w-md">
                Scroll down to explore our bespoke offerings, where privacy, celebration, and curated comfort converge in Jaipur.
              </p>
              
              {/* Animated Scroll Prompt Indicator */}
              <div className="hidden lg:flex items-center gap-3 pt-6 text-[10px] font-sans font-bold tracking-widest text-[#b89565] uppercase animate-pulse">
                <span>Scroll to explore</span>
                <span className="animate-bounce">↓</span>
              </div>
            </div>

            {/* Scrolling experience elements */}
            <div className="flex flex-col space-y-16 lg:space-y-0">
              {features.map((feature, idx) => {
                const Icon = feature.icon;
                const isActive = activeIdx === idx;
                
                return (
                  <div
                    key={idx}
                    ref={(el) => {
                      refs.current[idx] = el;
                    }}
                    data-index={idx}
                    className={`min-h-[50vh] lg:min-h-[70vh] flex flex-col justify-center transition-all duration-700 py-10 lg:py-0 ${
                      isActive ? "opacity-100 translate-x-0" : "opacity-30 lg:opacity-20"
                    }`}
                  >
                    {/* Inline mobile view image (Hidden on desktop) */}
                    <div className="lg:hidden relative w-full aspect-[16/10] rounded-2xl overflow-hidden mb-6 shadow-md bg-[#f3efe6]">
                      <Image
                        src={feature.image}
                        alt={feature.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 100vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                      <div className="absolute bottom-4 left-4 text-white">
                        <span className="text-[9px] font-sans font-bold tracking-[0.2em] uppercase text-[#b89565] block mb-0.5">
                          {feature.subtitle}
                        </span>
                        <h4 className="text-lg font-serif">{feature.name}</h4>
                      </div>
                    </div>

                    {/* Meta & Icon */}
                    <div className="flex items-center gap-4 mb-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-500 ${
                        isActive ? "bg-[#0f2c23] border-[#0f2c23] text-white" : "bg-white border-[#f2e5c8]/60 text-[#0f2c23]/60"
                      }`}>
                        <Icon size={18} strokeWidth={1.2} />
                      </div>
                      <span className="text-[10px] font-sans font-bold tracking-[0.25em] uppercase text-[#b89565]">
                        {feature.subtitle}
                      </span>
                    </div>

                    {/* Heading */}
                    <h3 className="text-2xl md:text-3xl font-serif font-light text-[#0f2c23] mb-4">
                      {feature.name}
                    </h3>

                    {/* Description */}
                    <p className="text-gray-500 font-sans font-light leading-relaxed text-sm md:text-base max-w-sm mb-6">
                      {feature.description}
                    </p>

                    {/* Action Button */}
                    <Link
                      href={feature.href}
                      className="group inline-flex items-center gap-2 text-xs font-sans font-bold tracking-wider uppercase text-[#b89565] hover:text-[#0f2c23] transition-colors duration-300"
                    >
                      <span>Explore Experience</span>
                      <ArrowUpRight size={14} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-[#b89565]" />
                    </Link>
                  </div>
                );
              })}
            </div>

          </div>

          {/* Right Column: Dynamic Sticky Showcase Image Frame (7 Cols) (Desktop Only) */}
          <div className="hidden lg:block lg:col-span-7 sticky top-[15vh] h-[70vh] rounded-[2rem] overflow-hidden shadow-[0_20px_50px_rgba(15,44,35,0.06)] bg-[#f3efe6]">
            
            {/* Dynamic Hardware-Accelerated Sliding Stack */}
            {features.map((feature, idx) => {
              const isActive = activeIdx === idx;
              return (
                <div
                  key={idx}
                  className={`absolute inset-0 w-full h-full transition-all duration-[1200ms] ease-out ${
                    isActive 
                      ? "opacity-100 scale-100 pointer-events-auto" 
                      : "opacity-0 scale-105 pointer-events-none"
                  }`}
                >
                  <Image
                    src={feature.image}
                    alt={feature.name}
                    fill
                    className="object-cover"
                    sizes="55vw"
                    priority={idx === 0}
                  />
                  
                  {/* Subtle luxurious ambient bottom shading */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

                  {/* Clean text caption overlay */}
                  <div className={`absolute bottom-10 left-10 text-white transition-all duration-700 delay-100 transform ${
                    isActive ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
                  }`}>
                    <span className="text-[10px] font-sans font-bold tracking-[0.2em] uppercase text-[#b89565] block mb-1.5">
                      {feature.subtitle}
                    </span>
                    <h4 className="text-3xl font-serif font-light tracking-wide text-white">
                      {feature.name}
                    </h4>
                  </div>
                </div>
              );
            })}

          </div>

        </div>

      </div>
    </section>
  );
}
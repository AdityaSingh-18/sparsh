"use client";

import React from 'react';
import { Target, Trophy, Sparkles, Users, CalendarCheck2, ArrowRight } from 'lucide-react';

export default function RecreationZonePage() {
  
  const mainSports = [
    {
      title: "Pool & Pocket Billiards",
      subtitle: "Classic Parlor Game",
      description: "Our premium slate-bed pool tables are perfect for winding down after dinner or starting a casual evening tournament among friends. Open to all skill levels.",
      tag: "Skill & Strategy"
    },
    {
      title: "Badminton Court",
      subtitle: "Active Family Fun",
      description: "Grab a racquet for high-energy rallies. Our indoor court offers clean boundaries and gear ready for both lighthearted family matches and spirited singles play.",
      tag: "All-Ages Fitness"
    },
    {
      title: "Volleyball Arena",
      subtitle: "Group & Team Play",
      description: "A soft-surface courtyard set up for high-flying fun. Perfect for children to burn off energy or for full-family matchups where everyone gets involved.",
      tag: "Team Bonding"
    }
  ];

  const tabletopClassics = [
    { title: "Carrom Board Lounge", desc: "The ultimate traditional Indian tabletop game. Gather around for smooth flicking actions and deep tactical fun with family." },
    { title: "Grandmaster Chess Corner", desc: "A quiet, dedicated nook featuring beautiful wooden boards for casual players and deep-thinking tactical minds." }
  ];

  return (
    <main className="w-full bg-[#FCFAF5] min-h-screen font-sans select-none">
      
      {/* ================= HERO SECTOR ================= */}
      <section className="relative h-[60vh] w-full flex items-end overflow-hidden bg-[#0F2C23]">
        {/* Subtle geometric structural ambient styling */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#b89565_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071410] via-transparent to-transparent" />
        
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 md:px-8 pb-16 md:pb-20">
          <span className="text-[#b89565] font-semibold tracking-[0.3em] text-xs uppercase block mb-4">
            Resort Recreation & Fitness
          </span>
          <h1 className="text-4xl md:text-6xl font-serif text-white tracking-tight max-w-3xl mb-6">
            The Family <span className="italic font-normal text-[#b89565]">Sports & Fun Zone</span>
          </h1>
          <p className="text-gray-300 font-light text-sm md:text-base max-w-xl leading-relaxed">
            A relaxed sanctuary built completely around timeless, accessible sports and tabletop pastimes. Tailored perfectly for kids, men, and women to unwind together.
          </p>
        </div>
      </section>

      {/* ================= CORE ACTIVE SPORTS SHOWCASE ================= */}
      <section className="py-24 max-w-7xl mx-auto px-4 md:px-8">
        <div className="mb-16">
          <span className="text-[#b89565] font-semibold tracking-[0.25em] text-xs uppercase block mb-3">
            Active Play areas
          </span>
          <h2 className="text-3xl md:text-4xl font-serif text-[#0F2C23] tracking-tight">
            Court & Table Action For Everyone
          </h2>
          <div className="w-12 h-[1px] bg-[#b89565]/30 mt-4" />
        </div>

        {/* Minimal Clean Grid for Primary Sports */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
          {mainSports.map((sport, idx) => (
            <div 
              key={idx}
              className="bg-white p-8 rounded-2xl border border-[#0F2C23]/5 shadow-[0_10px_30px_rgba(15,44,35,0.01)] hover:shadow-[0_20px_40px_rgba(15,44,35,0.05)] transition-all duration-500 flex flex-col justify-between group"
            >
              <div>
                <span className="text-[#b89565] text-[10px] font-bold tracking-widest uppercase block mb-4 bg-[#FCFAF5] px-3 py-1 rounded-md w-fit border border-[#0F2C23]/5">
                  {sport.tag}
                </span>
                <h3 className="text-xl md:text-2xl font-serif text-[#0F2C23] mb-3 tracking-wide group-hover:text-[#b89565] transition-colors">
                  {sport.title}
                </h3>
                <span className="text-xs text-gray-400 font-medium tracking-wide uppercase block mb-4">
                  {sport.subtitle}
                </span>
                <p className="text-gray-600 font-light text-sm leading-relaxed mb-6">
                  {sport.description}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-4 border-t border-[#0F2C23]/5 text-xs text-gray-400 font-medium">
                <Users size={14} className="text-[#b89565]" />
                <span>Perfect for kids & adults alike</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= TABLETOP CLASSICS SECTOR ================= */}
      <section className="bg-white border-y border-[#0F2C23]/5 py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex flex-col items-center text-center mb-16">
            <span className="text-[#b89565] font-semibold tracking-[0.25em] text-xs uppercase block mb-3">
              Indoor Club Lounge
            </span>
            <h2 className="text-3xl md:text-4xl font-serif text-[#0F2C23] tracking-tight">
              Traditional Carrom & Chess Nooks
            </h2>
            <div className="w-12 h-[1px] bg-[#b89565]/30 mt-6" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {tabletopClassics.map((classic, idx) => (
              <div 
                key={idx} 
                className="p-8 rounded-2xl bg-[#FCFAF5] border border-[#0F2C23]/5 flex gap-5 items-start transition-all duration-300 hover:border-[#b89565]/30 group"
              >
                <div className="w-10 h-10 shrink-0 rounded-xl bg-white text-[#b89565] flex items-center justify-center shadow-sm group-hover:bg-[#0F2C23] group-hover:text-white transition-colors duration-300">
                  {idx === 0 ? <Target size={18} /> : <Trophy size={18} />}
                </div>
                <div>
                  <h4 className="text-[#0F2C23] font-serif text-lg tracking-wide mb-2">
                    {classic.title}
                  </h4>
                  <p className="text-gray-500 text-sm font-light leading-relaxed">
                    {classic.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= HOSPITALITY BOOKING BANNER ================= */}
      <section className="py-24 max-w-5xl mx-auto px-4 text-center">
        <div className="bg-[#0F2C23] text-white rounded-[2rem] p-8 md:p-14 relative overflow-hidden shadow-[0_20px_50px_rgba(15,44,35,0.12)]">
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-white/10 text-[#b89565] mb-5 flex items-center justify-center backdrop-blur-md">
              <CalendarCheck2 size={18} />
            </div>
            
            <h3 className="text-2xl md:text-3xl font-serif mb-3 tracking-tight max-w-2xl">
              Ready for a Friendly Match?
            </h3>
            <p className="text-gray-300 font-light text-xs md:text-sm max-w-lg mb-8 leading-relaxed">
              All play areas, boards, nets, and premium quality gear are complementary and freely accessible for all in-house resort guests.
            </p>
            
            <button className="bg-[#b89565] hover:bg-[#a38050] text-white px-7 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all duration-300 shadow-xl flex items-center gap-3 group">
              <span>View Resort Availability</span>
              <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

    </main>
  );
}
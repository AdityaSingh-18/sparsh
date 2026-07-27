"use client";

import React from 'react';
import { 
  Coffee, 
  BookOpenText, 
  Flower2, 
  CalendarCheck2, 
  Music4,
  CalendarDays,
  Castle,
  Star,
  Award
} from 'lucide-react';

export default function EventPlanningProcess() {
  
  const processSteps = [
    {
      id: "01",
      title: "Consultation",
      description: "We dive deep into your aesthetic vision, preferences, and baseline logistical requirements.",
      icon: <Coffee size={22} strokeWidth={1.5} />
    },
    {
      id: "02",
      title: "Bespoke Planning",
      description: "Our core specialists design every single operational moment into an integrated blueprint.",
      icon: <BookOpenText size={22} strokeWidth={1.5} />
    },
    {
      id: "03",
      title: "Artistic Decoration",
      description: "Immersive structural floral arrangements and custom set designs tailored to your event story.",
      icon: <Flower2 size={22} strokeWidth={1.5} />
    },
    {
      id: "04",
      title: "Event Day Execution",
      description: "Complete hands-on site management, orchestrating premium vendors flawlessly background.",
      icon: <CalendarCheck2 size={22} strokeWidth={1.5} />
    },
    {
      id: "05",
      title: "The Celebration",
      description: "Step directly into your tailored luxury universe while our team curates the perfect flow.",
      icon: <Music4 size={22} strokeWidth={1.5} />
    }
  ];

  const stats = [
    { value: "500+", label: "Events Hosted", icon: <CalendarDays size={24} strokeWidth={1.25} /> },
    { value: "50+", label: "Luxury Venues", icon: <Castle size={24} strokeWidth={1.25} /> },
    { value: "4.9", isRating: true, label: "Guest Rating", icon: <Star size={24} strokeWidth={1.25} /> },
    { value: "10+", label: "Years Experience", icon: <Award size={24} strokeWidth={1.25} /> }
  ];

  return (
    <section className="w-full bg-[#FCFAF5] py-28 relative overflow-hidden font-sans">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        
        {/* ================= STEP 1: PROCESS SECTION ================= */}
        <div className="mb-32">
          
          <div className="flex flex-col items-center text-center mb-20">
            <span className="text-[#b89565] font-semibold tracking-[0.25em] text-xs uppercase block mb-3">
              The Blueprint
            </span>
            <h2 className="text-3xl md:text-5xl font-serif text-[#0F2C23] tracking-tight">
              Our Event Planning Process
            </h2>
            <div className="w-16 h-[1px] bg-[#b89565]/30 mt-6" />
          </div>

          <div className="relative">
            {/* Architectural Connecting Guide Line */}
            <div className="hidden lg:block absolute top-1/2 left-[5%] right-[5%] h-[1px] bg-gradient-to-r from-transparent via-[#b89565]/30 to-transparent z-0" />

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8 relative z-10">
              {processSteps.map((step, index) => (
                <div 
                  key={index} 
                  className="bg-white border border-[#0F2C23]/5 rounded-2xl p-8 flex flex-col justify-between items-start text-left shadow-[0_10px_30px_rgba(15,44,35,0.01)] hover:shadow-[0_15px_40px_rgba(184,149,101,0.06)] hover:border-[#b89565]/30 transition-all duration-500 group relative"
                >
                  {/* Card Header Elements */}
                  <div className="flex w-full justify-between items-center mb-8">
                    <div className="w-12 h-12 rounded-xl bg-[#FCFAF5] text-[#b89565] flex items-center justify-center transition-colors duration-300 group-hover:bg-[#0F2C23] group-hover:text-white">
                      {step.icon}
                    </div>
                    <span className="text-2xl font-serif text-[#0F2C23]/10 font-bold group-hover:text-[#b89565]/30 transition-colors duration-300">
                      {step.id}
                    </span>
                  </div>

                  {/* Core Body */}
                  <div>
                    <h3 className="text-[#0F2C23] text-xl font-serif mb-3 tracking-tight group-hover:text-[#b89565] transition-colors">
                      {step.title}
                    </h3>
                    <p className="text-gray-500 text-xs leading-relaxed font-light">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ================= STEP 2: STATS SECTION ================= */}
        <div>
          
          <div className="flex flex-col items-center text-center mb-16">
            <span className="text-[#b89565] font-semibold tracking-[0.25em] text-xs uppercase block mb-3">
              Our Legacy
            </span>
            <h2 className="text-3xl md:text-5xl font-serif text-[#0F2C23] tracking-tight">
              Why Choose Luxury Canopy Resort?
            </h2>
            <div className="w-16 h-[1px] bg-[#b89565]/30 mt-6" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <div 
                key={index} 
                className="bg-white border border-[#0F2C23]/5 shadow-[0_10px_30px_rgba(0,0,0,0.01)] rounded-2xl p-8 flex flex-col items-center justify-center text-center hover:border-[#b89565]/40 hover:shadow-[0_15px_40px_rgba(184,149,101,0.08)] transition-all duration-500 group"
              >
                <div className="w-14 h-14 rounded-full bg-[#FCFAF5] text-[#b89565] mb-5 flex items-center justify-center transition-transform duration-500 group-hover:scale-110">
                  {stat.icon}
                </div>
                
                <div className="flex items-baseline justify-center gap-1 mb-2">
                  <span className="text-4xl lg:text-5xl font-serif font-bold text-[#0F2C23] tracking-tight">
                    {stat.value}
                  </span>
                  {stat.isRating && (
                    <Star size={18} fill="#b89565" className="text-[#b89565] self-center ml-0.5" />
                  )}
                </div>
                
                <p className="text-gray-400 text-[10px] tracking-[0.15em] font-medium uppercase mt-2">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
}
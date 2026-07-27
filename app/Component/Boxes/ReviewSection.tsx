"use client";

import { Star, Quote } from "lucide-react";

export default function ReviewSection() {
  const reviews = [
    {
      id: 1,
      name: "Aditi Sharma",
      location: "Jaipur, Rajasthan",
      rating: 5,
      date: "February 2026",
      text: "We booked the entire resort for my sister's Haldi and Mehendi functions. The poolside party area is absolutely gorgeous at night. Having 15 rooms meant all our close relatives could stay together comfortably. The staff was incredibly helpful!",
      initials: "AS"
    },
    {
      id: 2,
      name: "Rajesh Verma",
      location: "Gurugram, Haryana",
      rating: 5,
      date: "April 2026",
      text: "Best private pool resort in Jaipur! We had a corporate weekend retreat here. The combination of quiet meeting spaces, the active gaming zone, and the beautiful pool made it highly engaging for our entire team. Highly recommended.",
      initials: "RV"
    },
    {
      id: 3,
      name: "Priyanka Mehta",
      location: "New Delhi",
      rating: 5,
      date: "March 2026",
      text: "Hosted my dad's 60th birthday pool party here. The highlight was being allowed to bring our own traditional chef (outside catering allowed!) which made the celebration so personal. The kids had an absolute blast in the gaming zone.",
      initials: "PM"
    }
  ];

  return (
    <section className="w-full bg-[#FCFAF5] py-28 relative overflow-hidden font-sans select-none">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        
        {/* Editorial Header Section */}
        <div className="flex flex-col items-center text-center mb-20">
          <span className="text-[#b89565] font-semibold tracking-[0.25em] text-xs uppercase block mb-3">
            Guest Testimonials
          </span>
          <h2 className="text-3xl md:text-5xl font-serif text-[#0F2C23] tracking-tight">
            Words From Our <span className="italic font-serif font-normal text-[#b89565]">Guests</span>
          </h2>
          <div className="w-16 h-[1px] bg-[#b89565]/30 mt-6" />
        </div>

        {/* Testimonials Layout Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
          {reviews.map((review) => (
            <div 
              key={review.id}
              className="relative bg-white p-8 md:p-10 rounded-2xl border border-[#0F2C23]/5 shadow-[0_10px_30px_rgba(15,44,35,0.01)] hover:shadow-[0_20px_50px_rgba(15,44,35,0.06)] hover:-translate-y-1 transition-all duration-500 group flex flex-col justify-between"
            >
              {/* Decorative Subtle Quote Layer */}
              <div className="absolute top-8 right-8 text-[#b89565]/5 group-hover:text-[#b89565]/10 group-hover:scale-105 transition-all duration-500">
                <Quote size={64} strokeWidth={1} className="fill-current" />
              </div>

              <div>
                {/* Modernized Star Display Array */}
                <div className="flex gap-1 mb-8 relative z-10">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star 
                      key={i} 
                      size={13} 
                      className="fill-[#b89565] text-[#b89565]" 
                    />
                  ))}
                </div>

                {/* Review Body Blockquote */}
                <blockquote className="text-[#3a4440] font-sans font-light leading-relaxed text-sm md:text-[15px] mb-8 relative z-10">
                  &ldquo;{review.text}&rdquo;
                </blockquote>
              </div>

              {/* Guest Profile Meta Alignment */}
              <div className="flex items-center gap-4 relative z-10 pt-6 border-t border-[#0F2C23]/5">
                {/* Modernized Architectural Geometric Identity Tag */}
                <div className="w-10 h-10 rounded-xl bg-[#FCFAF5] border border-[#0F2C23]/5 flex items-center justify-center text-[#b89565] font-serif text-sm transition-colors duration-500 group-hover:bg-[#0f2c23] group-hover:text-white">
                  {review.initials}
                </div>
                
                <div className="flex flex-col">
                  <span className="text-[#0f2c23] font-serif text-base tracking-wide group-hover:text-[#b89565] transition-colors">
                    {review.name}
                  </span>
                  <div className="flex items-center gap-1.5 text-[9px] font-medium tracking-[0.12em] text-gray-400 uppercase mt-1">
                    <span>{review.location}</span>
                    <span className="w-1 h-1 rounded-full bg-[#b89565]/30"></span>
                    <span>{review.date}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
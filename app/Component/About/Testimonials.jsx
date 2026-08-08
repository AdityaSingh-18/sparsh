"use client"; // Next.js me hooks use karne ke liye zaruri hai
import React, { useState } from 'react';

// Testimonials ka data. Aap yahan aur reviews add kar sakte ho.
const testimonialsData = [
  {
    id: 1,
    text: "Our stay at Sparsh Canopy Resort was nothing short of amazing. The hospitality, ambiance, and attention to detail made our experience truly unforgettable.",
    name: "Rohit Sharma",
    role: "Guest",
    avatar: "/image/rohit.jpg",
  },
  {
    id: 2,
    text: "A perfect weekend getaway! The private pool and exquisite dining options exceeded all our expectations. Will definitely visit again.",
    name: "Priya Singh",
    role: "Guest",
    avatar: "/image/priya.webp",
  },
  {
    id: 3,
    text: "The best resort experience we've had in years. The staff is incredibly polite and the 24/7 service is just phenomenal.",
    name: "Amit Patel",
    role: "Guest",
    avatar: "/image/amit.jpg",
  }
];

const Testimonials = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Next slide par jane ka function
  const nextSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === testimonialsData.length - 1 ? 0 : prevIndex + 1
    );
  };

  // Previous slide par jane ka function
  const prevSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? testimonialsData.length - 1 : prevIndex - 1
    );
  };

  return (
    <section className="relative w-full py-24 border-b-[12px] border-[#0C1C17] flex items-center justify-center overflow-hidden">
      
      {/* Background Image with Light Overlay */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/resort-bg-light.jpg')" }} // Yahan background image ka path de dena
      >
        <div className="absolute inset-0 bg-[#FAF9F6]/90"></div> {/* Halka cream overlay taaki text clear dikhe */}
      </div>

      <div className="relative z-10 w-full max-w-5xl px-6 md:px-12 flex items-center justify-between">
        
        {/* Left Arrow */}
        <button 
          onClick={prevSlide}
          className="hidden md:flex flex-shrink-0 w-10 h-10 rounded-full bg-[#0C1C17] text-white items-center justify-center hover:bg-[#C49B62] transition-colors shadow-md z-20"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Content Wrapper */}
        <div className="flex-1 flex flex-col items-center text-center px-4 md:px-12">
          
          {/* Quote Icon */}
          <div className="text-gray-400 mb-6">
            <svg className="w-12 h-12 md:w-16 md:h-16 opacity-50" fill="currentColor" viewBox="0 0 24 24">
              <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
            </svg>
          </div>

          {/* Review Text */}
          <p className="text-lg md:text-xl font-serif text-[#1A2522] leading-relaxed mb-8 min-h-[80px]">
            {testimonialsData[currentIndex].text}
          </p>

          {/* User Profile */}
          <div className="flex items-center gap-4 mb-8">
            <img 
              src={testimonialsData[currentIndex].avatar} 
              alt={testimonialsData[currentIndex].name} 
              className="w-14 h-14 rounded-full object-cover border-2 border-[#E5D5BA]"
            />
            <div className="text-left">
              <h4 className="text-sm font-bold text-[#1A2522]">
                {testimonialsData[currentIndex].name}
              </h4>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">
                {testimonialsData[currentIndex].role}
              </p>
            </div>
          </div>

          {/* Pagination Dots */}
          <div className="flex items-center gap-2">
            {testimonialsData.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  currentIndex === index 
                    ? "bg-[#C49B62] w-2.5 h-2.5" 
                    : "bg-gray-300 hover:bg-gray-400"
                }`}
              />
            ))}
          </div>

        </div>

        {/* Right Arrow */}
        <button 
          onClick={nextSlide}
          className="hidden md:flex flex-shrink-0 w-10 h-10 rounded-full bg-[#0C1C17] text-white items-center justify-center hover:bg-[#C49B62] transition-colors shadow-md z-20"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>

      </div>
      
      {/* Mobile Arrows (Visible only on small screens) */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 md:hidden">
         <button onClick={prevSlide} className="w-8 h-8 rounded-full bg-[#0C1C17]/80 text-white flex items-center justify-center">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
         </button>
      </div>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 md:hidden">
         <button onClick={nextSlide} className="w-8 h-8 rounded-full bg-[#0C1C17]/80 text-white flex items-center justify-center">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
         </button>
      </div>

    </section>
  );
};

export default Testimonials;
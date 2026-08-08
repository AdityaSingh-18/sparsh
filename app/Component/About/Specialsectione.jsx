import React from 'react';

const OurValues = () => {
  return (
    <section className="flex flex-col lg:flex-row w-full min-h-[600px]">
      
      {/* Left Side: Dark Background with Content */}
      <div className="w-full lg:w-1/2 bg-[#0C1C17] text-white py-16 px-8 lg:px-20 flex flex-col justify-center">
        
        {/* Subtitle with Arrow/Line */}
        <div className="flex items-center gap-3 mb-4">
          <span className="text-[#C49B62] text-xs font-bold tracking-[0.2em] uppercase">
            OUR VALUES
          </span>
          <div className="h-[1px] w-8 bg-[#C49B62] relative">
            <div className="absolute right-0 -top-[3px] w-0 h-0 border-t-[3px] border-t-transparent border-b-[3px] border-b-transparent border-l-[4px] border-l-[#C49B62]"></div>
          </div>
        </div>

        {/* Title */}
        <h2 className="text-4xl md:text-5xl font-serif mb-6 leading-tight text-[#FAF9F6]">
          Committed to Excellence
        </h2>

        {/* Description */}
        <p className="text-gray-300 text-sm md:text-base font-light mb-12 max-w-md leading-relaxed">
          We strive to deliver unparalleled hospitality by focusing on what matters most.
        </p>

        {/* Values List */}
        <div className="space-y-8">
          
          {/* Item 1: Guest Satisfaction */}
          <div className="flex gap-5 items-start">
            <div className="flex-shrink-0 w-12 h-12 rounded-full border border-[#C49B62] flex items-center justify-center text-[#C49B62]">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-serif font-semibold text-white mb-1.5">Guest Satisfaction</h3>
              <p className="text-gray-400 text-sm font-light leading-relaxed">
                Our guests are at the heart of everything we do.
              </p>
            </div>
          </div>

          {/* Item 2: Quality & Comfort */}
          <div className="flex gap-5 items-start">
            <div className="flex-shrink-0 w-12 h-12 rounded-full border border-[#C49B62] flex items-center justify-center text-[#C49B62]">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-serif font-semibold text-white mb-1.5">Quality & Comfort</h3>
              <p className="text-gray-400 text-sm font-light leading-relaxed">
                We maintain the highest standards in quality and comfort.
              </p>
            </div>
          </div>

          {/* Item 3: Sustainability */}
          <div className="flex gap-5 items-start">
            <div className="flex-shrink-0 w-12 h-12 rounded-full border border-[#C49B62] flex items-center justify-center text-[#C49B62]">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-serif font-semibold text-white mb-1.5">Sustainability</h3>
              <p className="text-gray-400 text-sm font-light leading-relaxed">
                We care for nature and are committed to sustainable practices.
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Right Side: Clean Background with Just the Image */}
      <div className="w-full lg:w-1/2 bg-[#FAF9F6] p-6 lg:p-16 flex items-center justify-center">
         <div className="w-full h-full max-h-[600px] rounded-3xl overflow-hidden shadow-2xl relative group">
           <img 
             src="/image/ourAbout.jpeg" // Yahan wahi pool wali image ka path laga dena
             alt="Resort Pool at Night" 
             className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-in-out"
           />
         </div>
      </div>
      
    </section>
  );
};

export default OurValues;
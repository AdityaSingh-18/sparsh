import React from 'react';

const OurStory = () => {
  return (
    <section className="bg-[#FAF9F6] py-16 px-6 lg:px-24">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-12 items-center">
        
        {/* Left Column: Text Content */}
        <div className="order-2 lg:order-1">
          {/* Subtitle & Golden Line */}
          <div className="mb-6">
            <span className="text-[#C49B62] text-xs md:text-sm font-bold tracking-[0.2em] uppercase">
              OUR STORY
            </span>
            <div className="flex items-center mt-2">
              <div className="h-[1px] w-12 bg-[#C49B62]"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-[#C49B62] ml-1"></div>
            </div>
          </div>

          {/* Main Heading */}
          <h2 className="text-4xl md:text-5xl font-serif text-[#1A2522] leading-[1.2] mb-6">
            A Retreat That<br />Feels Like Home
          </h2>

          {/* Paragraphs */}
          <div className="text-gray-600 text-sm md:text-base leading-relaxed space-y-4 mb-8">
            <p>
              Sparsh Canopy Resort was born out of a passion for hospitality and a dream to create a peaceful haven where comfort, nature, and luxury come together.
            </p>
            <p>
              Surrounded by greenery and designed for relaxation, our resort is the perfect escape from the hustle and bustle of daily life. Whether you're here for leisure, celebration, or business, we ensure a memorable stay.
            </p>
          </div>

          {/* Button */}
          <button className="bg-[#1A2522] text-white text-sm px-8 py-3.5 flex items-center gap-3 hover:bg-[#C49B62] transition-colors duration-300 group">
            Discover Our Resort
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              className="h-4 w-4 text-[#C49B62] group-hover:text-white transition-colors" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <div className="order-1 lg:order-2 relative pb-12 lg:pb-0 mt-8 lg:mt-0">
        
          <img 
            src="/image/ourAbout.jpeg"
            alt="Sparsh Canopy Resort" 
            className="w-full h-auto object-cover rounded-[1.5rem] shadow-lg"
          />
          <div className="absolute -bottom-8 lg:-bottom-10 left-1/2 -translate-x-1/2 w-[90%] bg-[#1A2522] rounded-xl px-4 py-6 shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x divide-[#C49B62]/30">
              
              <div className="flex items-center gap-4 px-4 justify-center md:justify-start">
                <div className="text-[#C49B62]">
                 
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-white text-lg font-bold">10+</h4>
                  <p className="text-gray-400 text-xs">Years of Hospitality</p>
                </div>
              </div>
              <div className="flex items-center gap-4 px-4 justify-center md:justify-center">
                <div className="text-[#C49B62]">
                 
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-white text-lg font-bold">5000+</h4>
                  <p className="text-gray-400 text-xs">Happy Guests</p>
                </div>
              </div>

              <div className="flex items-center gap-4 px-4 justify-center md:justify-end">
                <div className="text-[#C49B62]">
               
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-white text-lg font-bold">24/7</h4>
                  <p className="text-gray-400 text-xs">Guest Support</p>
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default OurStory;
import React from 'react';

const PrivacyHero = () => {
  return (
    <section className="relative w-full h-[50vh] min-h-[100vh] flex items-center justify-center text-center px-4 pt-30">
      
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ 
          
          backgroundImage: "url('/image/ourAbout.jpeg')" 
        }}
      >
       
        <div className="absolute inset-0 bg-black/75"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center">
        
        <p className="text-[#C49B62] text-xs md:text-sm font-bold tracking-[0.2em] uppercase mb-3 drop-shadow-sm">
          Your Privacy, Our Priority
        </p>

        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="h-[1.5px] w-12 md:w-20 bg-gradient-to-l from-[#C49B62] to-transparent"></div>
          <div className="w-2 h-2 rotate-45 bg-[#C49B62]"></div>
          <div className="h-[1.5px] w-12 md:w-20 bg-gradient-to-r from-[#C49B62] to-transparent"></div>
        </div>

        <h1 className="text-5xl md:text-7xl font-serif text-white mb-2 tracking-wide drop-shadow-lg">
          Privacy Policy
        </h1>

        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="h-[1.5px] w-12 md:w-20 bg-gradient-to-l from-[#C49B62] to-transparent"></div>
          <div className="w-2 h-2 rotate-45 bg-[#C49B62]"></div>
          <div className="h-[1.5px] w-12 md:w-20 bg-gradient-to-r from-[#C49B62] to-transparent"></div>
        </div>

        {/* Description Paragraph */}
        <p className="text-gray-200 text-sm md:text-base max-w-2xl mx-auto font-light leading-relaxed drop-shadow-md">
          At Sparsh Canopy Resort, we value your trust and are committed <br className="hidden md:block" />
          to protecting your personal information and privacy.
        </p>
        
      </div>
    </section>
  );
};

export default PrivacyHero;
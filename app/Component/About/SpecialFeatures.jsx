import React from 'react';

// Data array for cleaner code and easy mapping
const featuresData = [
  {
    icon: (
      <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        {/* Crown Icon */}
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 2L15 8H21L16 12L18 18L12 15L6 18L8 12L3 8H9L12 2Z" />
      </svg>
    ),
    title: "Premium Accommodations",
    description: "Elegant rooms and suites designed for ultimate comfort and relaxation."
  },
  {
    icon: (
      <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        {/* Cloche/Food Dish Icon */}
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 5C8.13401 5 5 8.13401 5 12H19C19 8.13401 15.866 5 12 5Z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 21C16.9706 21 21 16.9706 21 12H3C3 16.9706 7.02944 21 12 21Z" />
        <circle cx="12" cy="3" r="1" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1"/>
      </svg>
    ),
    title: "Exquisite Dining",
    description: "A culinary journey with multi-cuisine options made from the finest ingredients."
  },
  {
    icon: (
      <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        {/* Pool Ladder/Steps Icon */}
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M17.5 7.5L16.5 12L12.5 12L11.5 7.5M17.5 7.5H11.5M17.5 7.5V11.5M11.5 7.5V11.5M7 16H17M7 16C7 17.6569 8.34315 19 10 19H14C15.6569 19 17 17.6569 17 16M7 16V14M17 14V16" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M3 21H21" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M6 14L8 12L10 14L12 12L14 14L16 12L18 14M6 16L8 14L10 16L12 14L14 16L16 14L18 16" />
      </svg>
    ),
    title: "Private Pool",
    description: "Enjoy a refreshing dip in our sparkling private pool, perfect for relaxation."
  },
  {
    icon: (
      <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        {/* Balloons Icon */}
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M11 6C11 8.20914 9.20914 10 7 10C4.79086 10 3 8.20914 3 6C3 3.79086 4.79086 2 7 2C9.20914 2 11 3.79086 11 6Z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 18H7V10" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M21 11C21 13.2091 19.2091 15 17 15C14.7909 15 13 13.2091 13 11C13 8.79086 14.7909 7 17 7C19.2091 7 21 8.79086 21 11Z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 18H17V15" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 18V22" />
      </svg>
    ),
    title: "Events & Celebrations",
    description: "From intimate gatherings to grand celebrations, we make every moment special."
  },
  {
    icon: (
      <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        {/* Butler Bell Icon */}
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M17 18.25C17.9665 18.25 18.75 17.4665 18.75 16.5C18.75 15.5335 17.9665 14.75 17 14.75C16.0335 14.75 15.25 15.5335 15.25 16.5C15.25 17.4665 16.0335 18.25 17 18.25Z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M17 14.75V11C17 9.89543 16.1046 9 15 9H12M12 9V11.5M12 9L11 9.5M10.25 12C10.25 10.6193 9.13071 9.5 7.75 9.5C6.36929 9.5 5.25 10.6193 5.25 12M10.25 12V21M5.25 12V21M10.25 21H5.25" />
        <circle cx="17" cy="6" r="1.5" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1"/>
      </svg>
    ),
    title: "24/7 Hospitality",
    description: "Our dedicated team is always here to provide you with exceptional service."
  },
];

const SpecialFeatures = () => {
  return (
    <section className="bg-[#FAF9F6] py-16 px-6 md:px-12 lg:px-24">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="text-center mb-16">
          <p className="text-[#C49B62] text-xs md:text-sm font-bold tracking-[0.2em] uppercase mb-4">
            WHAT MAKES US SPECIAL
          </p>
          
          {/* Decorative Divider with Center Element */}
          <div className="relative flex items-center justify-center mb-6">
            <div className="flex-grow h-[1px] bg-[#E5D5BA] max-w-lg"></div>
            <div className="flex items-center mx-1">
                <div className="h-[1px] w-4 bg-[#E5D5BA]"></div>
                <div className="w-2.5 h-2.5 rounded-full border border-[#E5D5BA] bg-[#FAF9F6] flex items-center justify-center mx-1">
                    <div className="w-1 h-1 rounded-full bg-[#E5D5BA]"></div>
                </div>
                <div className="h-[1px] w-4 bg-[#E5D5BA]"></div>
            </div>
            <div className="flex-grow h-[1px] bg-[#E5D5BA] max-w-lg"></div>
          </div>

          <h2 className="text-4xl md:text-5xl font-serif text-[#1A2522] leading-[1.2]">
            Luxury, Comfort & Unmatched Service
          </h2>
        </div>

        {/* Feature Cards Grid (5 cols on lg, adjusting for smaller) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-6 items-start">
          {featuresData.map((feature, index) => (
            <div 
              key={index} 
              className="border border-[#E5E7EB] rounded-lg p-6 lg:p-8 text-center flex flex-col items-center bg-white shadow-sm hover:border-[#C49B62] transition-colors duration-300"
            >
              {/* Icon Container with Gold Color */}
              <div className="text-[#C49B62] mb-6 flex justify-center w-full">
                {feature.icon}
              </div>

              {/* Title with Serif Font */}
              <h3 className="text-lg font-serif font-semibold text-[#1A2522] mb-3 px-1 leading-tight">
                {feature.title}
              </h3>

              {/* Description with Lighter Color */}
              <p className="text-gray-600 text-xs md:text-sm font-light leading-relaxed mt-auto max-w-xs">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default SpecialFeatures;
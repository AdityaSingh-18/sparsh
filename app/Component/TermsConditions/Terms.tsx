import React from 'react';

// Terms & Conditions Data
const termsData = [
  {
    id: 1,
    title: "Booking & Reservations",
    desc: "All bookings are subject to availability. A valid government-issued ID and an advance deposit are required to confirm your reservation at Sparsh Canopy Resort. Minimum age for booking is 18 years.",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5M12 12.75h.008v.008H12v-.008zM12 15h.008v.008H12V15zm0 2.25h.008v.008H12v-.008zM9.75 15h.008v.008H9.75V15zm0 2.25h.008v.008H9.75v-.008zM7.5 15h.008v.008H7.5V15zm0 2.25h.008v.008H7.5v-.008zm6.75-4.5h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V15zm0 2.25h.008v.008h-.008v-.008zm2.25-4.5h.008v.008H16.5v-.008zm0 2.25h.008v.008H16.5V15z" />
  },
  {
    id: 2,
    title: "Check-In & Check-Out",
    desc: "Standard check-in time is 2:00 PM, and check-out time is 11:00 AM. Early check-in or late check-out is subject to room availability and may incur additional charges.",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
  },
  {
    id: 3,
    title: "Payment & Cancellation Policy",
    desc: "Full payment is required prior to or upon arrival. Cancellations made 48 hours before the check-in date are eligible for a full refund. Late cancellations or no-shows will result in a one-night retention charge.",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
  },
  {
    id: 4,
    title: "Guest Conduct",
    desc: "We strive to provide a peaceful environment for all. Guests are expected to behave respectfully. Loud music, disruptive behavior, and illegal activities are strictly prohibited and may result in immediate eviction without refund.",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
  },
  {
    id: 5,
    title: "Pool & Amenities Usage",
    desc: "The private pool and active play areas are for registered guests only. There is no lifeguard on duty; guests swim at their own risk. Children must be supervised by an adult at all times.",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17.5 7.5L16.5 12L12.5 12L11.5 7.5M17.5 7.5H11.5M17.5 7.5V11.5M11.5 7.5V11.5M7 16H17M7 16C7 17.6569 8.34315 19 10 19H14C15.6569 19 17 17.6569 17 16M7 16V14M17 14V16M3 21H21M6 14L8 12L10 14L12 12L14 14L16 12L18 14M6 16L8 14L10 16L12 14L14 16L16 14L18 16" />
  },
  {
    id: 6,
    title: "Damage to Property",
    desc: "Guests are responsible for any damage caused to the resort property, rooms, furnishings, or amenities during their stay. The cost of repairs or replacements will be charged directly to the guest.",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  },
  {
    id: 7,
    title: "Liability",
    desc: "Sparsh Canopy Resort is not responsible for any loss, theft, or damage to guests' personal belongings or vehicles. We recommend keeping your valuables secure at all times.",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
  },
  {
    id: 8,
    title: "Changes to Terms",
    desc: "We reserve the right to modify these Terms & Conditions at any time without prior notice. Continued use of our services following any changes constitutes acceptance of the new terms.",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
  }
];

const TermsContent = () => {
  return (
    <section className="bg-white py-16 px-4 md:px-8">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12 lg:gap-16">
        
        {/* Left Side: Main Content */}
        <div className="w-full lg:w-2/3">
          
          {/* Intro Section */}
          <div className="flex items-start gap-6 mb-12">
            <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-[#FFF9F0] border border-[#F2E5D0] flex items-center justify-center text-[#C49B62]">
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-800 mb-2">Last Updated: <span className="font-normal text-gray-600">20 May 2026</span></p>
              <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                These Terms and Conditions outline the rules and regulations for the use of Sparsh Canopy Resort's website, bookings, and on-premises services. By making a reservation, you agree to comply with these terms.
              </p>
            </div>
          </div>

          {/* Map through the Terms Items */}
          <div className="space-y-0">
            {termsData.map((item, index) => (
              <React.Fragment key={item.id}>
                <div className="flex items-start gap-6 py-8" id={`section-${item.id}`}>
                  <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-[#FFF9F0] border border-[#F2E5D0] flex items-center justify-center text-[#C49B62]">
                    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      {item.icon}
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg md:text-xl font-serif font-bold text-[#1A2522] mb-3">
                      {item.id}. {item.title}
                    </h3>
                    <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
                {/* Divider Line (hide on last item) */}
                {index !== termsData.length - 1 && (
                  <div className="w-full h-[1px] bg-gray-100 ml-20"></div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Right Side: Sidebar */}
        <div className="w-full lg:w-1/3 space-y-8 lg:sticky lg:top-8 h-fit">
          
          {/* Quick Index Box */}
          <div className="rounded-xl overflow-hidden shadow-sm border border-gray-100">
            <div className="bg-[#0C1C17] py-4 px-6">
              <h4 className="text-[#C49B62] text-xs font-bold tracking-[0.2em] uppercase">Quick Index</h4>
            </div>
            <div className="bg-[#FAF9F6] px-6 py-2">
              <ul className="flex flex-col">
                {termsData.map((item, index) => (
                  <li key={item.id} className={`${index !== termsData.length - 1 ? 'border-b border-gray-200' : ''}`}>
                    <a href={`#section-${item.id}`} className="flex items-center justify-between py-4 group">
                      <span className="text-sm text-gray-700 group-hover:text-[#C49B62] transition-colors">
                        {item.id}. {item.title}
                      </span>
                      <svg className="w-4 h-4 text-gray-400 group-hover:text-[#C49B62] transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                      </svg>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Have Questions Box */}
          <div className="bg-[#FFF9F0] rounded-xl p-8 border border-[#F2E5D0]">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-full border border-[#C49B62] flex items-center justify-center text-[#1A2522]">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                </svg>
              </div>
              <div>
                <h4 className="text-lg font-serif font-bold text-[#1A2522]">Have Questions?</h4>
                <p className="text-xs text-gray-600 mt-1">We're here to help you with any terms related concerns.</p>
              </div>
            </div>

            <div className="space-y-5">
              <div className="flex items-start gap-4">
                <svg className="w-5 h-5 text-gray-700 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-2.896-1.596-5.48-4.18-7.076-7.076l1.293-.97c.362-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                </svg>
                <p className="text-sm text-gray-800 font-medium">+91 8955981214</p>
              </div>
              <div className="flex items-start gap-4">
                <svg className="w-5 h-5 text-gray-700 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                </svg>
                <p className="text-sm text-gray-800 font-medium">sparshcanopyresort@gmail.com</p>
              </div>
              <div className="flex items-start gap-4">
                <svg className="w-5 h-5 text-gray-700 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                </svg>
                <p className="text-sm text-gray-800 leading-relaxed font-medium">
                  Sparsh Canopy Resort,<br />
                  Hari Nikunj, Jaisinghpura, Bhankrota<br />
                  Jaipur, Rajasthan, 302026
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default TermsContent;
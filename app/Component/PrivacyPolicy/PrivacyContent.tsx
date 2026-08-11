import React from 'react';

// Privacy Policy Data
const policyData = [
  {
    id: 1,
    title: "Information We Collect",
    desc: "We collect personal information that you provide to us, such as your name, email address, phone number, mailing address, booking details, payment information, and any other information you choose to provide.",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5zm6-10.125a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0zm1.294 6.336a6.721 6.721 0 01-3.17.789 6.721 6.721 0 01-3.168-.789 3.376 3.376 0 016.338 0z" />
  },
  {
    id: 2,
    title: "How We Use Your Information",
    desc: "We use your information to process bookings, provide services, communicate with you, improve our offerings, personalize your experience, and comply with legal obligations.",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
  },
  {
    id: 3,
    title: "Sharing Your Information",
    desc: "We do not sell or rent your personal information. We may share your data with trusted service providers who assist in operating our website, servicing you, or conducting our business, provided they agree to keep this information confidential.",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
  },
  {
    id: 4,
    title: "Data Security",
    desc: "We implement appropriate technical and organizational measures to protect your personal information from unauthorized access, alteration, disclosure, or destruction.",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
  },
  {
    id: 5,
    title: "Your Rights",
    desc: "You have the right to access, update, or delete your personal information. You can also object to or restrict certain data processing activities. To exercise these rights, please contact us using the details provided below.",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
  },
  {
    id: 6,
    title: "Cookies & Tracking Technologies",
    desc: "We use cookies and similar technologies to enhance your browsing experience, analyze website traffic, and understand user preferences. You can manage your cookie settings through your browser.",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.974 0-5.699-1.088-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
  },
  {
    id: 7,
    title: "Third-Party Links",
    desc: "Our website may contain links to third-party websites. We are not responsible for the privacy practices or content of such sites.",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
  },
  {
    id: 8,
    title: "Children's Privacy",
    desc: "Our services are not directed to children under the age of 13. We do not knowingly collect personal information from children under 13.",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
  },
  {
    id: 9,
    title: "Changes to This Policy",
    desc: "We may update this Privacy Policy from time to time. Any changes will be posted on this page with an updated effective date.",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
  },
  {
    id: 10,
    title: "Contact Us",
    desc: "If you have any questions or concerns about this Privacy Policy or our practices, please contact us using the details provided.",
    icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
  }
];

const PrivacyContent = () => {
  return (
    <section className="bg-white py-16 px-4 md:px-8">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12 lg:gap-16">
        
        {/* Left Side: Main Content */}
        <div className="w-full lg:w-2/3">
          
          {/* Intro Section */}
          <div className="flex items-start gap-6 mb-12">
            <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-[#FFF9F0] border border-[#F2E5D0] flex items-center justify-center text-[#C49B62]">
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-800 mb-2">Last Updated: <span className="font-normal text-gray-600">20 May 2026</span></p>
              <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                This Privacy Policy explains how Sparsh Canopy Resort collects, uses, discloses, and protects your information when you visit our website, make a booking, or use our services.
              </p>
            </div>
          </div>

          {/* Map through the Policy Items */}
          <div className="space-y-0">
            {policyData.map((item, index) => (
              <React.Fragment key={item.id}>
                <div className="flex items-start gap-6 py-8">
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
                {index !== policyData.length - 1 && (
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
                {policyData.map((item, index) => (
                  <li key={item.id} className={`${index !== policyData.length - 1 ? 'border-b border-gray-200' : ''}`}>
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
                <p className="text-xs text-gray-600 mt-1">We're here to help you with any privacy related concerns.</p>
              </div>
            </div>

            <div className="space-y-5">
              <div className="flex items-start gap-4">
                <svg className="w-5 h-5 text-gray-700 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-2.896-1.596-5.48-4.18-7.076-7.076l1.293-.97c.362-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                </svg>
                <p className="text-sm text-gray-800 font-medium">+91 9829558441</p>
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

export default PrivacyContent;
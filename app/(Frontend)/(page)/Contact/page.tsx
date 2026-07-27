"use client";

import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from 'lucide-react';

export default function ContactUsPage() {
  const [formSubmitted, setFormSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Add logic for handling submissions here
    setFormSubmitted(true);
  };

  const contactDetails = [
    {
      icon: <MapPin size={20} strokeWidth={1.5} />,
      title: "The Estate Address",
      lines: ["Hari Nikunj, opp. Royal Aangan Road, Jaisinghpura, Bhankrota, Rajasthan 302026"]
    },
    {
      icon: <Phone size={20} strokeWidth={1.5} />,
      title: "Reservations & Concierge",
      lines: ["+91-89559-81214"]
    },
    {
      icon: <Mail size={20} strokeWidth={1.5} />,
      title: "Digital Inquiries",
      lines: ["sparshcanopyresort@gmail.com"]
    },
    {
      icon: <Clock size={20} strokeWidth={1.5} />,
      title: "Operating Hours",
      lines: ["Front Desk: 24/7 Accessible", "Event Consultation: 09:00 AM – 08:00 PM"]
    }
  ];

  return (
    <main className="w-full bg-[#FCFAF5] min-h-screen font-sans select-none">
      
      {/* ================= HERO HEADER ================= */}
      <section className="relative bg-[#0F2C23] py-24 md:py-32 text-center overflow-hidden">
        {/* Subtle Luxury Pattern Background Overlay */}
        <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#b89565_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071410] via-transparent to-transparent" />
        
        <div className="relative z-10 max-w-4xl mx-auto px-4">
          <span className="text-[#b89565] font-semibold tracking-[0.3em] text-xs uppercase block mb-3">
            Get In Touch
          </span>
          <h1 className="text-4xl md:text-6xl font-serif text-white tracking-tight mb-4">
            Connect With <span className="italic font-normal text-[#b89565]">Our Estate</span>
          </h1>
          <div className="w-12 h-[1px] bg-[#b89565]/40 mx-auto mt-6" />
        </div>
      </section>

      {/* ================= CORE ARCHITECTURAL SPLIT GRID ================= */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          
          {/* LEFT PANEL: CONCIERGE INFORMATION CARDS */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <span className="text-[#b89565] font-semibold tracking-[0.2em] text-xs uppercase block mb-2">
                Property Concierge
              </span>
              <h2 className="text-2xl md:text-3xl font-serif text-[#0F2C23] tracking-tight">
                We Await Your Presence
              </h2>
              <p className="text-gray-500 font-light text-sm mt-3 leading-relaxed">
                Whether organizing a majestic grand wedding layout or coordinating a weekend getaway, our dedicated desk ensures continuous hospitality curation.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6 pt-4">
              {contactDetails.map((item, idx) => (
                <div 
                  key={idx}
                  className="bg-white border border-[#0F2C23]/5 p-6 rounded-2xl flex gap-4 items-start shadow-[0_10px_30px_rgba(15,44,35,0.01)] hover:border-[#b89565]/30 transition-all duration-300 group"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#FCFAF5] text-[#b89565] flex items-center justify-center shrink-0 transition-colors duration-300 group-hover:bg-[#0F2C23] group-hover:text-white">
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="text-[#0F2C23] font-serif text-base tracking-wide mb-1.5 group-hover:text-[#b89565] transition-colors">
                      {item.title}
                    </h4>
                    {item.lines.map((line, lIdx) => (
                      <p key={lIdx} className="text-gray-400 text-xs font-light leading-relaxed">
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT PANEL: ECOSYSTEM INQUIRY FORM */}
          <div className="lg:col-span-7 bg-white border border-[#0F2C23]/5 rounded-[2rem] p-8 md:p-12 shadow-[0_20px_50px_rgba(15,44,35,0.02)] relative">
            
            {!formSubmitted ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="border-b border-[#0F2C23]/5 pb-4 mb-2">
                  <h3 className="text-xl md:text-2xl font-serif text-[#0F2C23] tracking-wide">
                    Send An Editorial Request
                  </h3>
                  <p className="text-xs text-gray-400 font-light mt-1">
                    Fill out the fields below, and our bespoke team will connect within 24 business hours.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="flex flex-col">
                    <label className="text-[10px] uppercase font-semibold text-[#0F2C23] tracking-widest mb-2">Full Name</label>
                    <input 
                      type="text" 
                      required 
                      className="w-full bg-[#FCFAF5] border border-[#0F2C23]/5 rounded-xl px-4 py-3.5 text-sm text-[#0F2C23] focus:outline-none focus:border-[#b89565] focus:bg-white transition-all font-light"
                      placeholder="e.g., Kabir Malhotra"
                    />
                  </div>
                  <div className="flex flex-col">
                    <label className="text-[10px] uppercase font-semibold text-[#0F2C23] tracking-widest mb-2">Email Address</label>
                    <input 
                      type="email" 
                      required 
                      className="w-full bg-[#FCFAF5] border border-[#0F2C23]/5 rounded-xl px-4 py-3.5 text-sm text-[#0F2C23] focus:outline-none focus:border-[#b89565] focus:bg-white transition-all font-light"
                      placeholder="e.g., kabir@example.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="flex flex-col">
                    <label className="text-[10px] uppercase font-semibold text-[#0F2C23] tracking-widest mb-2">Phone Number</label>
                    <input 
                      type="tel" 
                      required 
                      className="w-full bg-[#FCFAF5] border border-[#0F2C23]/5 rounded-xl px-4 py-3.5 text-sm text-[#0F2C23] focus:outline-none focus:border-[#b89565] focus:bg-white transition-all font-light"
                      placeholder="e.g., +91 98765 XXXXX"
                    />
                  </div>
                  <div className="flex flex-col">
                    <label className="text-[10px] uppercase font-semibold text-[#0F2C23] tracking-widest mb-2">Inquiry Type</label>
                    <select 
                      className="w-full bg-[#FCFAF5] border border-[#0F2C23]/5 rounded-xl px-4 py-3.5 text-sm text-[#0F2C23] focus:outline-none focus:border-[#b89565] focus:bg-white transition-all font-light appearance-none cursor-pointer"
                    >
                      <option>Resort Stay & Room Bookings</option>
                      <option>Wedding & Haldi Ceremonies</option>
                      <option>Corporate Retreats / Private Parties</option>
                      <option>General Concierge Query</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="text-[10px] uppercase font-semibold text-[#0F2C23] tracking-widest mb-2">Your Vision / Message</label>
                  <textarea 
                    rows={4} 
                    required 
                    className="w-full bg-[#FCFAF5] border border-[#0F2C23]/5 rounded-xl p-4 text-sm text-[#0F2C23] focus:outline-none focus:border-[#b89565] focus:bg-white transition-all font-light resize-none"
                    placeholder="Tell us about your event timeline, specific requirements, or room count needs..."
                  />
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-[#0F2C23] hover:bg-[#163d31] text-white py-4 rounded-xl text-xs font-bold uppercase tracking-[0.2em] transition-all duration-300 shadow-xl flex items-center justify-center gap-3 group mt-4"
                >
                  <span>Transmit Digital Inquiry</span>
                  <Send size={13} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </button>
              </form>
            ) : (
              /* DYNAMIC SUCCESS CONFIRMATION ARCHITECTURE */
              <div className="py-20 flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-500">
                <div className="w-16 h-16 rounded-full bg-[#FCFAF5] border border-[#b89565]/20 flex items-center justify-center text-[#b89565] mb-6 shadow-sm">
                  <CheckCircle2 size={32} strokeWidth={1.5} />
                </div>
                <h3 className="text-2xl font-serif text-[#0F2C23] mb-3 tracking-wide">
                  Transmission Successful
                </h3>
                <p className="text-gray-500 font-light text-sm max-w-sm leading-relaxed mb-8">
                  Your spatial logistics parameters have been carefully received. A luxury curator will coordinate a call shortly.
                </p>
                <button 
                  onClick={() => setFormSubmitted(false)}
                  className="text-xs font-bold uppercase tracking-widest text-[#b89565] hover:text-[#0F2C23] border-b border-[#b89565] pb-1 transition-all"
                >
                  Send Another Message
                </button>
              </div>
            )}

          </div>

        </div>
      </section>

      {/* ================= GEOGRAPHIC GOOGLE MAP BLOCK INTEGRATION ================= */}
      <section className="w-full h-[450px] bg-gray-200 border-t border-[#0F2C23]/5 relative grayscale hover:grayscale-0 transition-all duration-700">
       <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3383.9737162437564!2d75.70390407522154!3d26.835951676692964!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x396c4b673ce041a9%3A0x14bfbfb6ba974ea9!2sSparsh%20Canopy%20Resort%20Jaipur!5e1!3m2!1sen!2sin!4v1782217230072!5m2!1sen!2sin" width="100%" height="450" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"></iframe>
      </section>

    </main>
  );
}
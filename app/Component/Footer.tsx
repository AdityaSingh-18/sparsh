"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation"; // 1. Added import
import { ArrowRight, MapPin, Phone, Mail, Clock } from "lucide-react";

export default function Footer() {
  const pathname = usePathname(); // 2. Call hook

  const isHideFooter = pathname === "/login" || pathname.startsWith("/dashboard") || pathname.startsWith("/housekeeping") || pathname.startsWith("/kitchen");

  // 3. Return null if we are on an admin route
  if (isHideFooter) {
    return null;
  }

  const escapeLinks = [
    { name: "Boutique Stays", href: "/Rooms" },
    { name: "The Swimming Pool", href: "/Contact" },
    { name: "Active Gaming Zone", href: "/Contact" },
    { name: "Lush Open Lawns", href: "/Contact" },
  ];

  const celebrationLinks = [
    { name: "Small Weddings", href: "/Contact" },
    { name: "Haldi & Mehendi", href: "/Contact" },
    { name: "Poolside Parties", href: "/Contact" },
    { name: "Corporate Retreats", href: "/Contact" },
  ];

  const socialLinks = [
    { name: "Instagram", href: "https://www.instagram.com/sparshcanopyresort/" },
    { name: "WhatsApp", href: "https://wa.me/918955981214" },
    { name: "Google Maps", href: "https://www.google.com/maps/place/Sparsh+Canopy+Resort+Jaipur/@26.8359517,75.706479,777m/data=!3m2!1e3!4b1!4m9!3m8!1s0x396c4b673ce041a9:0x14bfbfb6ba974ea9!5m2!4m1!1i2!8m2!3d26.8359517!4d75.706479!16s%2Fg%2F11s2yngcpr?entry=ttu" },
  ];

  return (
    <footer className="w-full bg-[#0f2c23] text-[#FCFAF5]/90 pt-24 pb-12 px-4 sm:px-6 lg:px-8 border-t border-[#f2e5c8]/10 select-none">
      <div className="max-w-7xl mx-auto flex flex-col gap-16 md:gap-24">
        
        {/* Top Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          
          {/* Column 1: Brand Typography & Timings (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col space-y-8 lg:pr-12">
            <div className="flex items-center gap-4">
              <div className="relative w-22 h-22 bg-[#183c31] rounded-full flex items-center justify-center p-2 border border-[#f2e5c8]/10">
                <Image
                  src="/image/logo.png"
                  alt="Sparsh Canopy"
                  width={70}
                  height={70}
                  className="object-contain filter brightness-110"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-xl tracking-[0.2em] uppercase text-white font-light">
                  Sparsh Canopy
                </span>
                <span className="text-[9px] font-sans font-bold tracking-[0.3em] uppercase text-[#b89565]">
                  Stays, Parties & Ceremonies
                </span>
              </div>
            </div>

            <p className="text-[#FCFAF5]/60 font-sans font-light text-sm leading-relaxed max-w-sm">
              A premium private pool resort in Jaisinghpura, Jaipur, designed for beautiful stays, stunning poolside party lawns, and bespoke catering freedom for your dream celebrations.
            </p>

            {/* Crucial Pool & Front Desk Operating Hours */}
            <div className="pt-4 border-t border-[#f2e5c8]/10 flex flex-col space-y-3 max-w-sm">
              <div className="flex items-center gap-2 text-[#b89565]">
                <Clock size={14} strokeWidth={1.5} />
                <span className="text-[10px] font-sans font-bold tracking-widest uppercase">Operating Hours</span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-xs font-sans font-light text-[#FCFAF5]/70">
                <div>
                  <span className="block font-bold text-[#FCFAF5]/90 mb-0.5">Swimming Pool</span>
                  <span>07:00 AM — 07:00 PM</span>
                </div>
                <div>
                  <span className="block font-bold text-[#FCFAF5]/90 mb-0.5">Front Desk</span>
                  <span>24 Hours Open</span>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Minimalist Navigation (4 Cols) */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-8">
            
            {/* The Escape */}
            <div className="flex flex-col space-y-6">
              <h4 className="text-white font-serif text-sm tracking-[0.15em] uppercase font-light border-b border-[#f2e5c8]/10 pb-2">
                The Escape
              </h4>
              <ul className="flex flex-col space-y-3">
                {escapeLinks.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-[#FCFAF5]/60 text-xs font-sans font-light hover:text-[#b89565] transition-colors duration-300 flex items-center gap-1.5 group"
                    >
                      <span className="h-px w-0 bg-[#b89565] transition-all duration-300 group-hover:w-2" />
                      <span>{link.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Celebrations */}
            <div className="flex flex-col space-y-6">
              <h4 className="text-white font-serif text-sm tracking-[0.15em] uppercase font-light border-b border-[#f2e5c8]/10 pb-2">
                Celebrations
              </h4>
              <ul className="flex flex-col space-y-3">
                {celebrationLinks.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-[#FCFAF5]/60 text-xs font-sans font-light hover:text-[#b89565] transition-colors duration-300 flex items-center gap-1.5 group"
                    >
                      <span className="h-px w-0 bg-[#b89565] transition-all duration-300 group-hover:w-2" />
                      <span>{link.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Column 3: Contacts & Newsletter (3 Cols) */}
          <div className="lg:col-span-3 flex flex-col space-y-8">
            
            {/* Underline Modern Newsletter Form */}
            <div className="flex flex-col space-y-4">
              <h4 className="text-white font-serif text-sm tracking-[0.15em] uppercase font-light">
                Stay Updated
              </h4>
              <p className="text-[#FCFAF5]/60 text-xs font-sans font-light leading-relaxed">
                Subscribe to receive customized celebration offers, stay packages, and resort updates.
              </p>
              <form className="relative border-b border-[#f2e5c8]/20 pb-1 mt-2 flex items-center" onSubmit={(e) => e.preventDefault()}>
                <input
                  type="email"
                  placeholder="Your Email Address"
                  className="w-full bg-transparent text-white placeholder-gray-500 text-xs font-sans font-light py-2 outline-none"
                  required
                />
                <button
                  type="submit"
                  className="p-1.5 text-[#b89565] hover:text-white transition-colors duration-300"
                  aria-label="Subscribe"
                >
                  <ArrowRight size={14} />
                </button>
              </form>
            </div>

            {/* Quick Micro-Contacts with Real Resort Info */}
            <div className="flex flex-col space-y-3.5 pt-2">
              <div className="flex items-start gap-3 text-xs font-sans font-light text-[#FCFAF5]/60">
                <MapPin size={14} className="text-[#b89565] shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>Hari Nikunj, Opp. Royal Aangan Rd, Jaisinghpura, Bhankrota, Jaipur, Rajasthan 302026</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-sans font-light text-[#FCFAF5]/60">
                <Phone size={14} className="text-[#b89565] shrink-0" strokeWidth={1.5} />
                <span>+91 89559 81214</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-sans font-light text-[#FCFAF5]/60">
                <Mail size={14} className="text-[#b89565] shrink-0" strokeWidth={1.5} />
                <span>sparshcanopyresort@gmail.com</span>
              </div>
            </div>

          </div>

        </div>

        {/* Bottom Bar: Copyright, Terms & Coordinates */}
        <div className="pt-8 border-t border-[#f2e5c8]/10 flex flex-col sm:flex-row justify-between items-center gap-6">
          <p className="text-[10px] font-sans tracking-wider uppercase text-[#FCFAF5]/40 text-center sm:text-left">
            © {new Date().getFullYear()} Sparsh Canopy Resort. All Rights Reserved.
          </p>

          {/* Social Coordinates */}
          <div className="flex items-center gap-6">
            {socialLinks.map((social) => (
              <Link
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10px] font-sans font-bold tracking-widest uppercase text-[#FCFAF5]/40 hover:text-[#b89565] transition-colors duration-300"
              >
                {social.name}
              </Link>
            ))}
          </div>

          {/* Guidelines Links */}
          <div className="flex gap-4 text-[10px] font-sans tracking-widest uppercase text-[#FCFAF5]/40">
            <Link href="/privacy-policy" className="hover:text-[#b89565] transition-colors">Privacy</Link>
            <span className="text-[#FCFAF5]/10">•</span>
            <Link href="/terms-conditions" className="hover:text-[#b89565] transition-colors">Terms</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
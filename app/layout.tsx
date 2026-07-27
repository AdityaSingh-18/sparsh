import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "./Component/Header";
import Footer from "./Component/Footer";
import { ToastProvider } from "../app/Component/ui/Toast";
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// ================= METADATA & SEO CONFIGURATION =================
export const metadata: Metadata = {
  title: "Sparsh Canopy Resort | Luxury Pool Villas & Suites",
  description: "Experience absolute indulgence and unmatched seclusion at Sparsh Canopy Resort. Discover elegant, architectural estate villas featuring private pools, high-end smart-home amenities, and signature world-class hospitality tailored around elite relaxation.",
  keywords: ["Luxury Resort", "Private Pool Villa", "Premium Accommodations", "Boutique Luxury Stay", "5 Star Escape"],
  
  // OpenGraph metrics for rich previews on WhatsApp, Slack, LinkedIn, etc.
  openGraph: {
    title: "Sparsh Canopy Resort | Luxury Pool Villas",
    description: "Experience absolute indulgence and unmatched seclusion at Sparsh Canopy Resort. Discover elegant estate villas featuring private pools and world-class organic hospitality.",
    type: "website",
  },

  // Favicon Mapping Configuration
  icons: {
    icon: [
      { url: "/icon.png", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "32x32" }
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#ebece2]">
        <Header />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
        <ToastProvider />
      </body>
    </html>
  );
}
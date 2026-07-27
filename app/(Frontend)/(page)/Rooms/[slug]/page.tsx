"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import { Star, Users, BedDouble, Maximize, Waves, Wifi, Bath, Coffee, Tv, Wind, Briefcase, Shield, Home, CalendarCheck2, Loader2, X, ChevronLeft, ChevronRight, QrCode, MessageCircle } from "lucide-react";

export default function RoomDetail() {
  const params = useParams();
  const roomSlugFromUrl = params?.slug || params?.id;

  const [activeTab, setActiveTab] = useState("Overview");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [roomData, setRoomData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalImageIndex, setModalImageIndex] = useState(0);

  // Booking Flow States
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState(1);
  const [generatedBookingId, setGeneratedBookingId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 🔥 Room Availability States
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [isRoomAvailable, setIsRoomAvailable] = useState<boolean | null>(null);

  const [bookingForm, setBookingForm] = useState({
    guestName: "",
    email: "",
    phoneNumber: "",
    checkInDate: "",
    checkOutDate: "",
  });

  const adminWhatsAppNumber = "918432550503";

  // 1. Fetch Room Details
  useEffect(() => {
    if (!roomSlugFromUrl) return;

    const fetchRoomDetail = async () => {
      try {
        const res = await fetch(`/api/rooms/${roomSlugFromUrl}`, { cache: "no-store" });
        const data = await res.json();
        if (data.success && data.room) {
          setRoomData(data.room);
        } else {
          setRoomData(null);
        }
      } catch (error) {
        console.error("Failed to fetch room details:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRoomDetail();
  }, [roomSlugFromUrl]);

 // RoomDetail.tsx mein ye wala useEffect use kar
useEffect(() => {
  const checkAvailability = async () => {
    if (!bookingForm.checkInDate || !bookingForm.checkOutDate || !roomData) {
      setIsRoomAvailable(null);
      return;
    }

    setIsCheckingAvailability(true); // Loading start
    try {
      const url = `/api/rooms/availability?in=${bookingForm.checkInDate}&out=${bookingForm.checkOutDate}`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.success && data.rooms) {
        const currentRoom = data.rooms.find((r: any) => String(r.id) === String(roomData.id));
        setIsRoomAvailable(currentRoom ? !currentRoom.isBooked : true);
      } else {
        setIsRoomAvailable(true); // Error aaye toh default available
      }
    } catch (error) {
      console.error("Error:", error);
      setIsRoomAvailable(true);
    } finally {
      setIsCheckingAvailability(false); // Loading stop
    }
  };

  checkAvailability();
}, [bookingForm.checkInDate, bookingForm.checkOutDate, roomData]);

  // 3. AMOUNT CALCULATION
  const calculateCosts = () => {
    if (!bookingForm.checkInDate || !bookingForm.checkOutDate || !roomData || isRoomAvailable === false) {
      return { nights: 0, grandTotal: 0, taxDetails: { percent: 0, cgst: 0, sgst: 0, totalTax: 0 }, baseAmount: 0 };
    }

    const inDate = new Date(bookingForm.checkInDate);
    const outDate = new Date(bookingForm.checkOutDate);
    inDate.setHours(0, 0, 0, 0);
    outDate.setHours(0, 0, 0, 0);

    const diff = outDate.getTime() - inDate.getTime();

    let nights = 0;
    if (diff === 0) nights = 1;
    else if (diff > 0) nights = Math.round(diff / (1000 * 3600 * 24));

    if (nights <= 0) return { nights: 0, grandTotal: 0, taxDetails: { percent: 0, cgst: 0, sgst: 0, totalTax: 0 }, baseAmount: 0 };

    const safePrice = Number(String(roomData.price).replace(/,/g, '')) || 0;
    const baseAmount = safePrice * nights;

    const taxPercent = baseAmount > 5500 ? 12 : 5;
    const totalTax = (baseAmount * taxPercent) / 100;
    const halfTax = totalTax / 2;
    const grandTotal = baseAmount + totalTax;

    return { nights, grandTotal, taxDetails: { percent: taxPercent, cgst: halfTax, sgst: halfTax, totalTax }, baseAmount };
  };

  const { nights, grandTotal, taxDetails, baseAmount } = calculateCosts();

  // 4. SUBMIT BOOKING
 // 4. SUBMIT BOOKING (Is function ko replace kar)
  const handleBookNow = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 1. FINAL CHECK: Booking create karne se pehle phir se confirm karo
    setIsSubmitting(true);
    try {
      const checkRes = await fetch(`/api/rooms/availability?in=${bookingForm.checkInDate}&out=${bookingForm.checkOutDate}`);
      const checkData = await checkRes.json();
      
      const currentRoom = checkData.rooms?.find((r: any) => String(r.id) === String(roomData.id));
      
      // Agar room ab "isBooked: true" hai, toh booking mat karne do
      if (currentRoom && currentRoom.isBooked) {
        toast.error("Sorry! This room has been booked by someone else");
        setIsSubmitting(false);
        return; 
      }
    } catch (err) {
      toast.error("Error checking availability. Try again.");
      setIsSubmitting(false);
      return;
    }

    // 2. Agar available hai, tabhi aage ka process (Payment/Submit)
    const datePart = new Date().toLocaleDateString('en-GB').replace(/\//g, '').slice(0, 4);
    const newBookingId = `BK-${datePart}-${Math.floor(1000 + Math.random() * 9000)}`;
    const billNumber = `BILL-${datePart}-${Math.floor(10000 + Math.random() * 90000)}`;

    const payload = {
      bookingId: newBookingId,
      billNumber: billNumber,
      guestName: bookingForm.guestName,
      email: bookingForm.email,
      phoneCode: "+91",
      phoneNumber: bookingForm.phoneNumber,
      bookingType: "Room Booking",
      checkInDate: bookingForm.checkInDate,
      checkOutDate: bookingForm.checkOutDate,
      needRoom: true,
      roomsCount: 1,
      adultsCount: roomData.max_adults || 2,
      childrenCount: roomData.max_children || 0,
      roomType: roomData.room_type,
      roomIds: [roomData.id],
      taxPercentage: taxDetails.percent,
      cgstAmount: taxDetails.cgst,
      sgstAmount: taxDetails.sgst,
      totalTaxAmount: taxDetails.totalTax,
      totalAmount: grandTotal,
      paymentMethod: "Manual (WhatsApp)",
      paymentStatus: "Pending",
      transactionId: ""
    };

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to book room.");

      toast.success("Request Submitted! Please complete the payment.", { duration: 3000 });
      setGeneratedBookingId(newBookingId);
      setBookingStep(2);
    } catch (error: any) {
      toast.error(error.message || "Room is already booked on these dates.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const openModal = (index: number) => { setModalImageIndex(index); setIsModalOpen(true); };
  const closeModal = () => setIsModalOpen(false);
  const nextImage = (e: React.MouseEvent) => { e.stopPropagation(); setModalImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1)); };
  const prevImage = (e: React.MouseEvent) => { e.stopPropagation(); setModalImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1)); };

  if (isLoading) return <div className="min-h-screen flex flex-col items-center justify-center bg-[#FCFAF5]"><Loader2 size={48} className="animate-spin text-[#b89565] mb-4" /><p className="text-[#0F2C23] font-serif text-lg">Loading Sanctuary...</p></div>;
  if (!roomData) return <div className="min-h-screen flex items-center justify-center bg-[#FCFAF5]"><p className="text-xl font-serif text-red-500">Room Not Found!</p></div>;

  const images = [roomData.cover_image || "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1920&q=80", ...(roomData.gallery || [])];
  const highlights = [{ icon: Users, label: `Up to ${roomData.max_adults || 2} Adults` }, { icon: Maximize, label: roomData.sqft || "N/A Sqft" }, { icon: Home, label: roomData.floor || "N/A Floor" }, { icon: BedDouble, label: roomData.room_type || "Luxury" }];
  const getAmenityIcon = (name: string) => { const n = name.toLowerCase(); if (n.includes("pool")) return Waves; if (n.includes("wi-fi") || n.includes("wifi")) return Wifi; if (n.includes("kettle") || n.includes("coffee") || n.includes("tea")) return Coffee; if (n.includes("tv")) return Tv; if (n.includes("air") || n.includes("ac")) return Wind; if (n.includes("balcony")) return Maximize; if (n.includes("service")) return Briefcase; return Home; };
  const dynamicAmenities = (roomData.amenities || []).map((amenity: string) => ({ icon: getAmenityIcon(amenity), label: amenity }));
  const dynamicPolicies = roomData.policies ? roomData.policies.split('\n').filter((p: string) => p.trim() !== '') : ["Standard check-in execution is cataloged from 2:00 PM.", "Standard check-out parameters must conclude by 11:00 AM."];
  const reviewStats = [{ stars: 5, percentage: 85 }, { stars: 4, percentage: 10 }, { stars: 3, percentage: 3 }, { stars: 2, percentage: 1 }, { stars: 1, percentage: 1 }];
  const tabs = ["Overview", "Amenities", "Gallery", "Reviews", "Policies"];

  return (
    <div className="min-h-screen bg-[#FCFAF5] font-sans select-none pb-20">
      <Toaster />
      <div className="relative w-full h-[55vh] md:h-[65vh] min-h-[400px] bg-[#0F2C23] overflow-hidden">
        <Image src={images[0]} alt={roomData.room_name} fill priority className="object-cover opacity-60 scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#FCFAF5] via-[#0F2C23]/40 to-[#0F2C23]/80" />
        <div className="absolute inset-0 flex flex-col justify-end max-w-7xl mx-auto px-4 md:px-8 pb-12 z-10">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border text-xs font-semibold tracking-[0.2em] text-[#b89565] uppercase">✨ Sanctuary Activated</span>
            <h2 className="text-4xl md:text-6xl font-serif text-white tracking-tight">{roomData.room_name}</h2>
          </div>
        </div>
      </div>

      <div className="py-12 md:py-20 max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-end mb-10 gap-6 border-b border-[#0F2C23]/5 pb-8">
          <div>
            <span className="text-[#b89565] font-semibold tracking-[0.25em] text-xs uppercase block mb-3">{roomData.room_type}</span>
            <h1 className="text-3xl md:text-5xl font-serif text-[#0F2C23] mb-4">{roomData.room_name}</h1>
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-2xl md:text-3xl font-serif text-[#0F2C23] font-bold">₹{Number(roomData.price).toLocaleString("en-IN")}</span>
              <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">/ night</span>
            </div>
          </div>
          <button
            onClick={() => {
              setBookingStep(1);
              setIsBookingModalOpen(true);
              setIsRoomAvailable(null); // Modal khulne par reset kardo
            }}
            className="px-8 py-4 bg-[#0F2C23] text-white text-xs font-bold tracking-[0.2em] uppercase rounded-xl shadow-xl flex items-center gap-3 hover:bg-[#b89565] transition-colors"
          >
            <CalendarCheck2 size={14} className="text-[#b89565]" /><span>Book Accommodations</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          <div className="lg:col-span-9 space-y-4">
            <div className="relative w-full aspect-video lg:h-[500px] rounded-2xl overflow-hidden border border-[#0F2C23]/5">
              <Image src={images[activeImageIndex]} alt="Showcase" fill className="object-cover transition-all duration-700" />
            </div>
            <div className="grid grid-cols-4 gap-3">
              {images.map((img: string, idx: number) => (
                <div key={idx} onClick={() => setActiveImageIndex(idx)} className={`relative aspect-[4/3] rounded-xl overflow-hidden cursor-pointer border ${activeImageIndex === idx ? "border-[#b89565]" : "opacity-50"}`}>
                  <Image src={img} alt="Thumb" fill className="object-cover" />
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-3 bg-white border rounded-2xl p-6 flex flex-col justify-center shadow-sm">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest block border-b pb-4 mb-6">Spatial Specification</span>
            <div className="space-y-6">
              {highlights.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#FCFAF5] flex items-center justify-center text-[#b89565]"><Icon size={16} /></div>
                    <span className="text-xs font-semibold text-[#0F2C23]">{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="border-b mb-10 sticky top-0 bg-[#FCFAF5]/90 backdrop-blur-md z-40 flex overflow-x-auto">
          {tabs.map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`py-4 px-6 text-xs font-semibold tracking-[0.2em] uppercase relative ${activeTab === tab ? "text-[#b89565]" : "text-gray-400"}`}>
              {tab}{activeTab === tab && <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-[#b89565]" />}
            </button>
          ))}
        </div>

        <div className="min-h-[250px] max-w-4xl">
          {activeTab === "Overview" && (
            <section><h2 className="text-2xl font-serif text-[#0F2C23] mb-4">The Architectural Vision</h2><div className="text-gray-600 font-light leading-relaxed text-sm md:text-base prose max-w-none" dangerouslySetInnerHTML={{ __html: roomData.description || "No description provided." }} /></section>
          )}
          {activeTab === "Amenities" && (
            <section><h2 className="text-2xl font-serif text-[#0F2C23] mb-6">Included In-Villa Comforts</h2><div className="grid grid-cols-2 md:grid-cols-3 gap-6">{dynamicAmenities.map((item: any, idx: number) => { const Icon = item.icon; return (<div key={idx} className="flex items-center gap-3 text-[#3a4440]"><Icon size={16} className="text-[#b89565]" /><span>{item.label}</span></div>); })}</div></section>
          )}
          {activeTab === "Gallery" && (
            <section><h2 className="text-2xl font-serif text-[#0F2C23] mb-6">Full Spatial Portfolio</h2><div className="grid grid-cols-1 sm:grid-cols-2 gap-6">{images.map((img: string, idx: number) => (<div key={idx} onClick={() => openModal(idx)} className="relative aspect-video rounded-xl overflow-hidden border cursor-pointer hover:opacity-90 transition-opacity shadow-sm"><Image src={img} alt="Gallery" fill className="object-cover" /></div>))}</div></section>
          )}
          {activeTab === "Reviews" && (
            <section><h2 className="text-2xl font-serif text-[#0F2C23] mb-6">Guest Experience Metrics</h2><div className="flex flex-col md:flex-row items-center gap-8 bg-white border rounded-2xl p-6 md:p-10 shadow-sm"><div className="text-center"><span className="text-6xl font-serif text-[#0F2C23] font-bold">4.9</span><div className="flex text-[#b89565] my-3 gap-0.5">{[...Array(5)].map((_, i) => <Star key={i} size={15} fill="currentColor" />)}</div></div><div className="flex-1 w-full space-y-3.5">{reviewStats.map((stat) => (<div key={stat.stars} className="flex items-center gap-4 text-xs text-gray-500"><span className="w-8 font-semibold">{stat.stars} Stars</span><div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-[#0F2C23]" style={{ width: `${stat.percentage}%` }} /></div><span className="w-8 text-right">{stat.percentage}%</span></div>))}</div></div></section>
          )}
          {activeTab === "Policies" && (
            <section><h2 className="text-2xl font-serif text-[#0F2C23] mb-6">Estate House Guidelines</h2><div className="bg-white border rounded-2xl p-6 md:p-8 space-y-4 shadow-sm">{dynamicPolicies.map((policy: string, idx: number) => (<div key={idx} className="flex items-start gap-3 text-sm text-gray-600"><span className="w-1.5 h-1.5 rounded-full bg-[#b89565] mt-2 shrink-0" /><p>{policy}</p></div>))}</div></section>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-sm" onClick={closeModal}>
          <button onClick={closeModal} className="absolute top-6 right-6 text-white hover:text-[#b89565] transition-colors z-50 p-2"><X size={36} /></button>
          <button onClick={prevImage} className="absolute left-4 md:left-10 text-white hover:text-[#b89565] bg-white/10 hover:bg-white/20 p-3 rounded-full transition-all z-50"><ChevronLeft size={32} /></button>
          <div className="relative w-full max-w-5xl md:max-w-6xl aspect-video mx-4 md:mx-20" onClick={(e) => e.stopPropagation()}>
            <Image src={images[modalImageIndex]} alt="Expanded Gallery View" fill className="object-contain" />
          </div>
          <button onClick={nextImage} className="absolute right-4 md:right-10 text-white hover:text-[#b89565] bg-white/10 hover:bg-white/20 p-3 rounded-full transition-all z-50"><ChevronRight size={32} /></button>
        </div>
      )}

      {isBookingModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">

            <div className="bg-[#0F2C23] px-6 py-4 flex justify-between items-center">
              <div>
                <h3 className="text-white font-serif text-xl">{bookingStep === 1 ? "Reserve Your Stay" : "Complete Payment"}</h3>
                <p className="text-[#b89565] text-xs uppercase tracking-wider">{roomData.room_name}</p>
              </div>
              <button onClick={() => setIsBookingModalOpen(false)} className="text-white hover:text-red-400"><X size={24} /></button>
            </div>

            {bookingStep === 1 ? (
              <form onSubmit={handleBookNow} className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-600 uppercase tracking-wider">Check-in</label>
                    <input
                      type="date" required min={new Date().toISOString().split("T")[0]}
                      value={bookingForm.checkInDate}
                      onChange={(e) => setBookingForm({ ...bookingForm, checkInDate: e.target.value })}
                      className="w-full border rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-[#b89565] outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-600 uppercase tracking-wider">Check-out</label>
                    <input
                      type="date" required
                      min={bookingForm.checkInDate || new Date().toISOString().split("T")[0]}
                      value={bookingForm.checkOutDate}
                      onChange={(e) => setBookingForm({ ...bookingForm, checkOutDate: e.target.value })}
                      className="w-full border rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-[#b89565] outline-none"
                    />
                  </div>
                </div>

                {/* 🔥 LIVE AVAILABILITY WARNING UI */}
                {bookingForm.checkInDate && bookingForm.checkOutDate && (
                  <div className="w-full">
                    {isCheckingAvailability ? (
                      <p className="text-sm text-gray-500 flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> Checking availability...</p>
                    ) : isRoomAvailable === false ? (
                      <p className="text-xs text-red-600 font-bold bg-red-50 p-2.5 rounded-lg border border-red-200">
                        Sorry, this room is already booked for these dates!
                      </p>
                    ) : isRoomAvailable === true ? (
                      <p className="text-xs text-green-700 font-bold bg-green-50 p-2.5 rounded-lg border border-green-200">
                         Room is available!
                      </p>
                    ) : null}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wider">Full Name</label>
                  <input
                    type="text" required placeholder="John Doe"
                    value={bookingForm.guestName}
                    onChange={(e) => setBookingForm({ ...bookingForm, guestName: e.target.value })}
                    className="w-full border rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-[#b89565] outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-600 uppercase tracking-wider">Email</label>
                    <input
                      type="email" required placeholder="john@example.com"
                      value={bookingForm.email}
                      onChange={(e) => setBookingForm({ ...bookingForm, email: e.target.value })}
                      className="w-full border rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-[#b89565] outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-600 uppercase tracking-wider">Phone Number</label>
                    <input
                      type="tel" required placeholder="9876543210" maxLength={10}
                      value={bookingForm.phoneNumber}
                      onChange={(e) => setBookingForm({ ...bookingForm, phoneNumber: e.target.value })}
                      className="w-full border rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-[#b89565] outline-none"
                    />
                  </div>
                </div>

                {nights > 0 && isRoomAvailable !== false && (
                  <div className="bg-[#FCFAF5] border border-[#E8E2D2] p-4 rounded-xl mt-4">
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>₹{baseAmount.toLocaleString("en-IN")} × {nights} nights</span>
                      <span>₹{baseAmount.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                      <span>Taxes & Fees ({taxDetails.percent}%)</span>
                      <span>₹{taxDetails.totalTax.toFixed(0)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-[#0F2C23] text-lg border-t border-[#E8E2D2] pt-2 mt-2">
                      <span>Total Amount</span>
                      <span>₹{grandTotal.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                )}

                {/* 🔥 Button block ho jayega agar room booked hai */}
                <button
                  type="submit" disabled={isSubmitting || nights <= 0 || isRoomAvailable === false || isCheckingAvailability}
                  className="w-full py-4 mt-2 bg-[#0F2C23] text-white font-bold tracking-[0.1em] uppercase rounded-lg hover:bg-[#b89565] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : "Proceed"}
                </button>
              </form>
            ) : (
              <div className="p-8 flex flex-col items-center text-center space-y-6">
                <div className="bg-[#FCFAF5] border-2 border-dashed border-[#b89565] p-6 rounded-2xl flex flex-col items-center">
                  <QrCode size={100} className="text-[#0F2C23] mb-4 opacity-70" />
                  <p className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-1">Scan to Pay</p>
                  <h4 className="text-3xl font-serif text-[#0F2C23] font-bold">₹{grandTotal.toLocaleString("en-IN")}</h4>
                </div>
                <div className="space-y-2">
                  <p className="text-gray-600 text-sm">Your booking request is saved as <strong className="text-[#0F2C23]">{generatedBookingId}</strong></p>
                  <p className="text-gray-500 text-xs px-4">Please scan the QR code to make the payment. After payment, send us the screenshot with your Transaction ID to confirm your room.</p>
                </div>
                <a
                  href={`https://wa.me/${adminWhatsAppNumber}?text=Hello%20Admin,%20I%20have%20made%20the%20payment%20for%20Booking%20ID:%20${generatedBookingId}.%20Here%20is%20my%20screenshot%20and%20Transaction%20ID:`}
                  target="_blank" rel="noopener noreferrer"
                  className="w-full py-4 bg-[#25D366] text-white font-bold uppercase tracking-wider rounded-lg hover:bg-[#128C7E] transition-colors flex justify-center items-center gap-2 shadow-lg"
                >
                  <MessageCircle size={20} /> Send Payment Screenshot
                </a>
                <button onClick={() => setIsBookingModalOpen(false)} className="text-xs text-gray-400 font-semibold hover:text-[#0F2C23] underline underline-offset-4">I will do it later</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
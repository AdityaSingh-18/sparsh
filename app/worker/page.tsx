"use client";

import React from "react";
import { CalendarDays, BedDouble, ClipboardList, CheckCircle } from "lucide-react";

export default function WorkerDashboard() {
  return (
    <div className="space-y-6">
      
      {/* 🟢 Hero Banner (Seedhe yahan se shuru — bilkul admin jaisa) */}
      <div className="relative w-full h-64 rounded-2xl overflow-hidden shadow-md flex items-center p-10 bg-[#0F2C23]">
        <div className="absolute inset-0 bg-cover bg-center opacity-50" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1920&q=80')" }}></div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F2C23] via-[#0F2C23]/80 to-transparent"></div>
        <div className="relative z-10 text-white max-w-lg">
          <p className="text-[#b89565] font-semibold text-sm mb-2">Sparsh Canopy Resort</p>
          <h2 className="text-4xl font-serif mb-3 leading-tight">Delivering Excellence Every Day</h2>
          <p className="text-gray-300 text-sm">Your work makes our guests' stay unforgettable.</p>
        </div>
      </div>

      {/* 📊 Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { title: "Rooms to Clean", value: "14", trend: "Urgent", icon: BedDouble },
          { title: "Today's Check-ins", value: "8", trend: "Pending", icon: CalendarDays },
          { title: "Service Requests", value: "5", trend: "Active", icon: ClipboardList },
          { title: "Completed Tasks", value: "12", trend: "Done", icon: CheckCircle },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-[#0F2C23] flex items-center justify-center text-[#b89565] shrink-0">
                <stat.icon size={20} strokeWidth={2} />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-semibold mb-1">{stat.title}</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-2xl font-bold text-[#0F2C23]">{stat.value}</h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    stat.trend === 'Urgent' ? 'bg-red-50 text-red-600' :
                    stat.trend === 'Done' ? 'bg-green-50 text-green-600' : 'bg-[#b89565]/10 text-[#b89565]'
                  }`}>
                    {stat.trend}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 📋 Task Lists Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Cleaning Queue */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-[#0F2C23]">Cleaning Queue</h3>
            <button className="text-xs font-semibold text-[#b89565] border border-[#b89565]/30 px-3 py-1 rounded-md hover:bg-[#b89565]/5 transition-colors">View All</button>
          </div>
          <div className="space-y-4">
            {[
              { room: "Room 101", type: "Deluxe Suite", status: "Checkout Clean", time: "10:30 AM" },
              { room: "Room 205", type: "Standard", status: "Routine Clean", time: "11:00 AM" },
              { room: "Room 104", type: "Poolside", status: "Checkout Clean", time: "12:15 PM" },
            ].map((task, i) => (
              <div key={i} className="flex items-center justify-between pb-3 border-b border-gray-50 last:border-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-orange-600">
                    <BedDouble size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0F2C23]">{task.room}</p>
                    <p className="text-xs text-gray-500">{task.type}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500 mb-1">{task.time}</p>
                  <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-orange-100 text-orange-700">
                    {task.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Room Service / Requests */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-[#0F2C23]">Active Service Requests</h3>
            <button className="text-xs font-semibold text-[#b89565] border border-[#b89565]/30 px-3 py-1 rounded-md hover:bg-[#b89565]/5 transition-colors">Refresh</button>
          </div>
          <div className="space-y-4">
            {[
              { room: "Room 302", req: "Extra Towels & Water", time: "Just Now", urgent: false },
              { room: "Room 105", req: "AC not cooling properly", time: "10 mins ago", urgent: true },
              { room: "Room 210", req: "Luggage Pickup", time: "25 mins ago", urgent: false },
            ].map((task, i) => (
              <div key={i} className="flex items-center justify-between pb-3 border-b border-gray-50 last:border-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${task.urgent ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                    <ClipboardList size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0F2C23]">{task.room}</p>
                    <p className="text-xs text-gray-500 truncate w-32">{task.req}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500 mb-1">{task.time}</p>
                  <button className="text-[10px] font-bold px-3 py-1 rounded-md bg-[#0F2C23] text-white hover:bg-[#1a4034] transition-colors">
                    Mark Done
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
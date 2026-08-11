"use client";

import React, { useEffect, useRef, useState } from "react";

import {
  BedDouble,
  Bell,
  CalendarDays,
  CarFront,
  Check,
  CircleCheckBig,
  Download,
  FileText,
  GlassWater,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";

import { Cormorant_Garamond, Great_Vibes, Montserrat } from "next/font/google";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

type BookingConfirmationModalProps = {
  bookingDbId: number;
  onClose: () => void;
};

type BookingConfirmationCardProps = {
  guestName?: string;
  numberOfGuests?: number | string;

  checkInDate?: string;
  checkOutDate?: string;

  roomName?: string;
  roomNo?: string | number;
  numberOfNights?: number | string;

  roomAmount?: number | string;
  welcomeDrinkAmount?: number | string;
  breakfastAmount?: number | string;

  totalAmount?: number | string;

  roomImage?: string;
};

type BookingConfirmationData = {
  bookingId: string;
  guestName: string;
  numberOfGuests: number;
  checkInDate: string;
  checkOutDate: string;
  roomName: string;
  roomNo?: string | number;
  numberOfNights: number;
  roomAmount: number;
  welcomeDrinkAmount: number;
  breakfastAmount: number;
  totalAmount: number;
  contactNumber: string;
  address: string;
  roomImage: string;
};

type BookingConfirmationResponse = {
  success: boolean;
  data?: BookingConfirmationData;
  error?: string;
};

const formatStayDate = (value: string) => {
  if (!value) return "";

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) return value;

  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const GOLD = "#a36b05";
const GOLD_DARK = "#875600";
const GOLD_LIGHT = "#d8b36a";
const CREAM = "#fffaf1";
const TEXT = "#111111";

const money = (amount?: number | string) => {
  if (amount === undefined || amount === null || amount === "") {
    return "";
  }

  const numeric = Number(amount);

  if (Number.isNaN(numeric)) return String(amount);

  return numeric.toLocaleString("en-IN");
};

function GoldSeparator() {
  return (
    <div className="h-[82px] px-[41px]">
      <div
        className="relative flex h-[60px] items-center justify-center"
        style={{
          background:
            "linear-gradient(90deg,#966000 0%,#b77b09 48%,#986100 100%)",
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,.55), 0 1px 2px rgba(100,60,0,.1)",
        }}
      >
        {/* LEFT RIBBON */}
        <div
          className="absolute -left-[13px] top-0 h-[60px] w-[40px]"
          style={{
            background: "#9a6200",
            clipPath: "polygon(0 0,100% 0,75% 50%,100% 100%,0 100%,25% 50%)",
          }}
        />

        {/* RIGHT RIBBON */}
        <div
          className="absolute -right-[13px] top-0 h-[60px] w-[40px]"
          style={{
            background: "#9a6200",
            clipPath: "polygon(0 0,100% 0,75% 50%,100% 100%,0 100%,25% 50%)",
          }}
        />

        <div
          className="absolute left-0 right-0 top-[4px] h-px"
          style={{ backgroundColor: "#f5d79b" }}
        />

        <div
          className="absolute bottom-[4px] left-0 right-0 h-px"
          style={{ backgroundColor: "#f5d79b" }}
        />

        <div className="flex items-center gap-[16px] text-[#fff9ec]">
          <span className="text-[27px] font-light opacity-80">❧</span>

          <h2
            className={`${cormorant.className} whitespace-nowrap text-[32px] font-semibold tracking-[1px]`}
          >
            BOOKING CONFIRMATION & QUOTATION
          </h2>

          <span className="scale-x-[-1] text-[27px] font-light opacity-80">
            ❧
          </span>
        </div>
      </div>
    </div>
  );
}

function CornerLeaves({ side }: { side: "left" | "right" }) {
  return (
    <div
      className={`pointer-events-none absolute top-0 h-[130px] w-[150px] overflow-hidden ${
        side === "left" ? "left-0 scale-x-[-1]" : "right-0 "
      }`}
    >
      <img src="/image/flowerborder.png" />
    </div>
  );
}

function ResortLogo() {
  const rays = Array.from({ length: 13 });

  return (
    <div
      className="relative flex h-[307px] w-[307px] flex-col items-center justify-center rounded-full border-[3px]"
      style={{
        borderColor: GOLD,
        background:
          "radial-gradient(circle at center,#fffdf8 0%,#fff9ef 70%,#f8edda 100%)",
      }}
    >
      <div className="relative mb-[10px] h-[70px] w-[150px]">
        <div
          className="absolute bottom-[1px] left-1/2 h-[19px] w-[38px] -translate-x-1/2 rounded-t-full"
          style={{
            background: "linear-gradient(180deg,#a62a1b,#74170d)",
          }}
        />

        <div
          className="absolute bottom-0 left-[14px] right-[14px] h-px"
          style={{ backgroundColor: GOLD }}
        />

        {rays.map((_, index) => {
          const angle = -70 + index * 11.5;

          return (
            <div
              key={index}
              className="absolute bottom-[12px] left-1/2 h-[59px] w-px origin-bottom"
              style={{
                backgroundColor: "#b47b17",
                transform: `translateX(-50%) rotate(${angle}deg)`,
              }}
            />
          );
        })}
      </div>

      <div
        className={`${cormorant.className} ml-[6px] text-[54px] font-medium leading-[52px] tracking-[11px] text-[#171717]`}
      >
        SPARSH
      </div>

      <div
        className="mt-[12px] h-px w-[215px]"
        style={{
          background:
            "linear-gradient(90deg,transparent,#c18921 20%,#c18921 80%,transparent)",
        }}
      />

      <div
        className={`${montserrat.className} mt-[10px] text-[12px] font-semibold tracking-[5px]`}
        style={{ color: GOLD }}
      >
        CANOPY RESORT
      </div>
    </div>
  );
}

function Feature({
  icon: Icon,
  children,
}: {
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-full flex-1 flex-col items-center justify-center px-[10px] text-center">
      <Icon size={49} strokeWidth={1.6} style={{ color: GOLD }} />

      <div
        className={`${montserrat.className} mt-[10px] text-[14px] font-medium leading-[20px]`}
        style={{ color: TEXT }}
      >
        {children}
      </div>
    </div>
  );
}

function BookingInformation({
  guestName,
  numberOfGuests,
  checkInDate,
  checkOutDate,
}: {
  guestName?: string;
  numberOfGuests?: string | number;
  checkInDate?: string;
  checkOutDate?: string;
}) {
  return (
    <div className="px-[31px]">
      <div
        className="grid h-[124px] grid-cols-[280px_280px_243px_1fr] overflow-hidden rounded-[13px] border"
        style={{
          borderColor: "#d7a449",
          background: "rgba(255,255,255,.23)",
        }}
      >
        {/* GUEST */}
        <div className="relative flex items-center pl-[39px]">
          <div
            className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full border"
            style={{
              borderColor: "#d7a449",
            }}
          >
            <UserRound size={44} strokeWidth={1.5} style={{ color: GOLD }} />
          </div>

          <div className="ml-[17px] min-w-0 flex-1">
            <p
              className={`${montserrat.className} text-[13px] font-semibold uppercase`}
            >
              Guest Name
            </p>

            <p
              className={`${cormorant.className} mt-[5px] max-w-[145px] truncate text-[25px] font-semibold`}
              style={{ color: GOLD_DARK }}
            >
              {guestName || ""}
            </p>
          </div>

          <div
            className="absolute bottom-[24px] right-[14px] top-[24px] w-px"
            style={{ backgroundColor: "#d2a052" }}
          />
        </div>

        {/* STATUS */}
        <div className="relative flex items-center px-[22px]">
          <CalendarDays size={56} strokeWidth={1.5} style={{ color: GOLD }} />

          <div className="ml-[20px]">
            <p
              className={`${montserrat.className} text-[13px] font-semibold uppercase`}
            >
              Booking Status
            </p>

            <div className="mt-[1px] flex items-center gap-[11px]">
              <span
                className={`${greatVibes.className} text-[35px] leading-none`}
                style={{ color: GOLD }}
              >
                Confirmed
              </span>

              <div
                className="flex h-[34px] w-[34px] items-center justify-center rounded-full border-2"
                style={{ borderColor: GOLD }}
              >
                <Check size={20} strokeWidth={2} style={{ color: GOLD }} />
              </div>
            </div>
          </div>

          <div
            className="absolute bottom-[24px] right-0 top-[24px] w-px"
            style={{ backgroundColor: "#d2a052" }}
          />
        </div>

        {/* GUEST COUNT */}
        <div className="relative flex items-center px-[25px]">
          <UsersRound size={56} strokeWidth={1.5} style={{ color: GOLD }} />

          <div className="ml-[17px] flex-1">
            <p
              className={`${montserrat.className} whitespace-nowrap text-[13px] font-semibold uppercase`}
            >
              No. of Guests
            </p>

            <div
              className={`${cormorant.className} mt-[6px] h-[32px] border-b text-center text-[24px] font-semibold`}
              style={{
                borderColor: "#d9b376",
                color: GOLD_DARK,
              }}
            >
              {numberOfGuests || ""}
            </div>
          </div>

          <div
            className="absolute bottom-[24px] right-0 top-[24px] w-px"
            style={{ backgroundColor: "#d2a052" }}
          />
        </div>

        {/* DATES */}
        <div className="flex items-center px-[20px]">
          <CalendarDays size={54} strokeWidth={1.5} style={{ color: GOLD }} />

          <div className="ml-[17px] flex-1">
            <p
              className={`${montserrat.className} whitespace-nowrap text-[13px] font-semibold uppercase`}
            >
              Stay Dates
            </p>

            <div
              className={`${montserrat.className} mt-[2px] border-b pb-[4px] text-center text-[12px] font-semibold`}
              style={{ borderColor: "#d9b376" }}
            >
              {checkInDate || ""}
            </div>

            <p
              className={`${montserrat.className} py-[2px] text-center text-[11px] font-semibold`}
            >
              TO
            </p>

            <div
              className={`${montserrat.className} border-b pb-[2px] text-center text-[12px] font-semibold`}
              style={{ borderColor: "#d9b376" }}
            >
              {checkOutDate || ""}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RoomDetails({
  roomName,
  roomNo,
  roomImage,
}: {
  roomName?: string;
  roomNo?: string | number;
  roomImage?: string;
}) {
  return (
    <div
      className="relative h-full overflow-hidden rounded-[13px] border"
      style={{ borderColor: "#d7a449" }}
    >
      <div className="absolute left-0 top-0 h-[352px] w-[448px] overflow-hidden border-r border-[#d4aa67]">
        {roomImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={roomImage}
            alt="Booked room"
            // crossOrigin="anonymous"
            className="h-full w-full object-contain"
          />
        ) : null}
      </div>

      <div className="absolute left-[448px] right-0 top-0 h-[352px]">
        <div
          className={`${montserrat.className} absolute right-[24px] top-[5px] rounded-b-[9px] px-[25px] py-[10px] text-[15px] font-semibold text-white`}
          style={{
            background: "linear-gradient(180deg,#b07a10,#976000)",
          }}
        >
          ROOM BOOKED
        </div>

        <div className="absolute left-[18px] right-[18px] top-[91px]">
          <div
            className={`${cormorant.className} border-b pb-[7px] text-center text-[24px] font-semibold`}
            style={{
              borderColor: "#d1a460",
              color: GOLD_DARK,
            }}
          >
            {roomName || ""}
          </div>

          <div
            className={`${montserrat.className} mt-[8px] border-b pb-[6px] text-center text-[13px] font-semibold`}
            style={{
              borderColor: "#d1a460",
              color: GOLD_DARK,
            }}
          >
            {roomNo !== undefined &&
            roomNo !== null &&
            String(roomNo).trim()
              ? `ROOM NO. ${roomNo}`
              : ""}
          </div>

          <div className="mt-[17px] space-y-[14px]">
            <div className="flex items-center gap-[18px]">
              <BedDouble size={38} strokeWidth={1.6} style={{ color: GOLD }} />

              <span
                className={`${montserrat.className} text-[14px] font-medium`}
              >
                Spacious Room
              </span>
            </div>

            <div className="flex items-center gap-[18px]">
              <UsersRound size={38} strokeWidth={1.6} style={{ color: GOLD }} />

              <span
                className={`${montserrat.className} text-[14px] font-medium`}
              >
                Perfect for Families
              </span>
            </div>

            <div className="flex items-center gap-[18px]">
              <ShieldCheck
                size={39}
                strokeWidth={1.6}
                style={{ color: GOLD }}
              />

              <span
                className={`${montserrat.className} text-[14px] font-medium leading-[20px]`}
              >
                Safe &amp;
                <br />
                Comfortable Stay
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM ROOM BENEFITS */}
      <div
        className="absolute bottom-0 left-[7px] right-[7px] flex h-[90px] items-center rounded-[11px]"
        style={{
          background:
            "linear-gradient(90deg,rgba(252,244,227,.78),rgba(255,252,246,.98),rgba(247,235,211,.74))",
        }}
      >
        <div className="flex flex-1 items-center justify-center gap-[14px]">
          <GlassWater size={43} strokeWidth={1.6} style={{ color: GOLD }} />

          <span
            className={`${montserrat.className} text-[13px] font-semibold leading-[18px]`}
          >
            WELCOME DRINK
            <br />
            ON ARRIVAL
          </span>
        </div>

        <div className="h-[48px] w-px bg-[#d4aa67]" />

        <div className="flex flex-[1.08] items-center justify-center gap-[16px]">
          <Bell size={44} strokeWidth={1.6} style={{ color: GOLD }} />

          <span
            className={`${montserrat.className} text-[13px] font-semibold leading-[18px]`}
          >
            COMPLIMENTARY
            <br />
            MORNING BREAKFAST
          </span>
        </div>

        <div className="h-[48px] w-px bg-[#d4aa67]" />

        <div className="flex flex-[.78] items-center justify-center gap-[13px]">
          <CircleCheckBig size={42} strokeWidth={1.5} style={{ color: GOLD }} />

          <span
            className={`${montserrat.className} text-[13px] font-semibold leading-[18px]`}
          >
            GST
            <br />
            INCLUDED
          </span>
        </div>
      </div>
    </div>
  );
}

function PriceDetails({
  roomName,
  numberOfNights,
  roomAmount,
  welcomeDrinkAmount,
  breakfastAmount,
  numberOfGuests,
  totalAmount,
}: {
  roomName?: string;
  numberOfNights?: string | number;
  roomAmount?: string | number;
  welcomeDrinkAmount?: string | number;
  breakfastAmount?: string | number;
  numberOfGuests?: string | number;
  totalAmount?: string | number;
}) {
  return (
    <div
      className="h-full overflow-hidden rounded-[13px] border"
      style={{ borderColor: "#d7a449" }}
    >
      <div
        className={`${cormorant.className} flex h-[63px] items-center justify-center text-[25px] font-semibold`}
        style={{ color: GOLD }}
      >
        PRICE DETAILS
      </div>

      <div
        className="mx-0 overflow-hidden rounded-t-[11px] border-t border-l border-r"
        style={{ borderColor: "#d8ad67" }}
      >
        <div
          className={`${montserrat.className} grid h-[42px] grid-cols-[1fr_110px] text-[13px] font-semibold`}
        >
          <div className="flex items-center border-r border-[#d8ad67] px-[17px]">
            DESCRIPTION
          </div>

          <div className="flex items-center justify-center">AMOUNT (₹)</div>
        </div>

        <PriceRow
          label={`${roomName || "Family Room"}${
            numberOfNights
              ? ` (${numberOfNights} Night${
                  Number(numberOfNights) === 1 ? "" : "s"
                })`
              : ""
          }`}
          amount={money(roomAmount)}
        />

        <PriceRow label="Welcome Drink" amount={money(welcomeDrinkAmount)} />

        <PriceRow
          label={`Morning Breakfast${
            numberOfGuests ? ` (${numberOfGuests} Guests)` : ""
          }`}
          amount={money(breakfastAmount)}
        />
      </div>

      <div
        className="flex h-[150px] flex-col items-center justify-center text-white"
        style={{
          background: "linear-gradient(135deg,#9f6800,#b27b0e 50%,#956000)",
        }}
      >
        <p className={`${montserrat.className} text-[14px] font-semibold`}>
          TOTAL AMOUNT PAYABLE
        </p>

        <p
          className={`${cormorant.className} mt-[13px] min-h-[43px] text-[35px] font-semibold`}
        >
          {totalAmount !== undefined && totalAmount !== ""
            ? `₹ ${money(totalAmount)}`
            : ""}
        </p>

        <div className="mt-[1px] h-[3px] w-[190px] bg-white" />

        <p
          className={`${montserrat.className} mt-[12px] text-[14px] font-medium`}
        >
          (GST INCLUDED)
        </p>
      </div>
    </div>
  );
}

function PriceRow({ label, amount }: { label: string; amount: string }) {
  return (
    <div
      className={`${montserrat.className} grid h-[61px] grid-cols-[1fr_110px] border-t text-[13px]`}
      style={{ borderColor: "#d8ad67" }}
    >
      <div className="flex items-center border-r border-[#d8ad67] px-[17px]">
        {label}
      </div>

      <div className="flex items-center justify-center px-[12px]">
        <div className="w-full">
          <p className="text-center font-semibold">
            {amount ? `₹ ${amount}` : ""}
          </p>

          {!amount && (
            <div className="mx-auto mt-[8px] h-px w-[64px] bg-[#777]" />
          )}
        </div>
      </div>
    </div>
  );
}

function InclusionItem({
  icon: Icon,
  children,
}: {
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex h-[112px] flex-1 flex-col items-center justify-start px-[8px] text-center">
      <Icon size={45} strokeWidth={1.55} style={{ color: GOLD }} />

      <div
        className={`${montserrat.className} mt-[10px] text-[11.5px] font-medium leading-[16px]`}
      >
        {children}
      </div>
    </div>
  );
}

function PackageInclusions({
  roomName,
  numberOfGuests,
}: {
  roomName?: string;
  numberOfGuests?: number | string;
}) {
  return (
    <div className="px-[30px] pt-[18px]">
      <div className="relative">
        <div className="absolute left-0 right-0 top-[16px] h-px bg-[#b17b14]" />

        <div
          className="absolute left-[362px] top-[12px] z-10 h-[9px] w-[9px] rounded-full border-[3px] border-[#fff9ee]"
          style={{ backgroundColor: GOLD }}
        />

        <div
          className="absolute right-[357px] top-[12px] z-10 h-[9px] w-[9px] rounded-full border-[3px] border-[#fff9ee]"
          style={{ backgroundColor: GOLD }}
        />

        <h3
          className={`${cormorant.className} relative z-20 mx-auto w-fit bg-[#fff9ef] px-[32px] text-[26px] font-semibold`}
          style={{ color: GOLD }}
        >
          PACKAGE INCLUSIONS
        </h3>
      </div>

      <div
        className="mt-[8px] flex h-[127px] items-center overflow-hidden rounded-[12px] border"
        style={{ borderColor: "#d7a449" }}
      >
        <InclusionItem icon={BedDouble}>
          {roomName || "Room"}
          <br />({numberOfGuests || "-"} Person Occupancy)
        </InclusionItem>

        <div className="h-[92px] w-px bg-[#d6a75c]" />

        <InclusionItem icon={Bell}>
          Complimentary
          <br />
          Morning Breakfast
          <br />({numberOfGuests || "-"} Guests)
        </InclusionItem>

        <div className="h-[92px] w-px bg-[#d6a75c]" />

        <InclusionItem icon={GlassWater}>
          Welcome Drink
          <br />
          on Arrival
        </InclusionItem>

        <div className="h-[92px] w-px bg-[#d6a75c]" />

        <InclusionItem icon={CarFront}>
          Parking
          <br />
          Facility
        </InclusionItem>

        <div className="h-[92px] w-px bg-[#d6a75c]" />

        <InclusionItem icon={ShieldCheck}>
          Safe &amp; Secure
          <br />
          Environment
        </InclusionItem>

        <div className="h-[92px] w-px bg-[#d6a75c]" />

        <InclusionItem icon={UsersRound}>
          Access to
          <br />
          Resort Common
          <br />
          Areas
        </InclusionItem>

        <div className="h-[92px] w-px bg-[#d6a75c]" />

        <InclusionItem icon={FileText}>
          GST
          <br />
          Included
        </InclusionItem>
      </div>
    </div>
  );
}

function BottomInformation() {
  return (
    <div className="grid h-[116px] grid-cols-[355px_1fr_330px] gap-[20px] px-[30px] pt-[12px]">
      {/* IMPORTANT */}
      <div
        className="rounded-[10px] border px-[19px] py-[8px]"
        style={{ borderColor: "#d7a449" }}
      >
        <h4
          className={`${cormorant.className} text-[17px] font-bold`}
          style={{ color: GOLD_DARK }}
        >
          IMPORTANT INFORMATION
        </h4>

        <ul
          className={`${montserrat.className} mt-[2px] list-disc pl-[13px] text-[8.8px] font-medium leading-[11.5px]`}
        >
          <li>Check-in &amp; Check-out as per resort policy.</li>

          <li>Extra guest charges (if applicable): ₹500 per person.</li>

          <li>
            Any additional food, beverages or services will be charged
            separately.
          </li>

          <li>
            Guests are requested to carry a valid Government Photo ID at
            check-in.
          </li>
        </ul>
      </div>

      {/* THANK YOU */}
      <div className="flex flex-col items-center justify-center px-[8px] text-center">
        <p
          className={`${greatVibes.className} text-[25px] leading-[25px] text-[#161616]`}
        >
          Thank you for choosing
        </p>

        <p
          className={`${greatVibes.className} mt-[2px] text-[24px] leading-[26px] text-[#161616]`}
        >
          Sparsh Canopy Resort.
        </p>

        <p
          className={`${montserrat.className} mt-[7px] text-[11px] font-medium leading-[15px]`}
        >
          We look forward to welcoming you
          <br />
          and making your stay memorable.
        </p>

        <div className="mt-[3px] text-[19px]" style={{ color: GOLD }}>
          ♡
        </div>
      </div>

      {/* CONTACT */}
      <div
        className="rounded-[10px] border px-[43px] py-[8px]"
        style={{ borderColor: "#d7a449" }}
      >
        <h4
          className={`${cormorant.className} text-[16px] font-semibold`}
          style={{ color: GOLD_DARK }}
        >
          CONTACT US
        </h4>

        <div
          className="mt-[2px] h-px w-[87px]"
          style={{ backgroundColor: "#c79849" }}
        />

        <div className="mt-[8px] flex items-center gap-[14px]">
          <div className="flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-full bg-black">
            <Phone
              size={15}
              strokeWidth={2.5}
              className="text-white"
            />
          </div>

          <div
            className={`${montserrat.className} flex min-h-[27px] flex-1 items-center border-b pb-[4px] text-xs font-medium leading-[12px] tracking-[0.15px]`}
            style={{ borderColor: "#777" }}
          >
            +91 8955981214
          </div>
        </div>

        <div className="mt-[9px] flex items-start gap-[14px]">
          <div className="flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-full bg-black">
            <MapPin
              size={15}
              strokeWidth={2.5}
              className="text-white"
            />
          </div>

          <div
            className={`${montserrat.className} min-w-0 flex-1 border-b pb-[4px] text-xs font-medium leading-[12px] tracking-[0.1px]`}
            style={{ borderColor: "#777" }}
          >
            Sparsh Canopy Resort, Jaisinghpura, Bhankrota, Jaipur
          </div>
        </div>
      </div>
    </div>
  );
}

function BookingConfirmationCard({
  guestName = "",
  numberOfGuests = "",
  checkInDate = "",
  checkOutDate = "",

  roomName = "",
  roomNo = "",
  numberOfNights = "",

  roomAmount = "",
  welcomeDrinkAmount = "",
  breakfastAmount = "",
  totalAmount = "",

  roomImage,
}: BookingConfirmationCardProps) {
  return (
    <div className="w-full overflow-auto bg-[#e9e9e9] p-5">
      <main
        id="booking-confirmation-Modal"
        className="relative mx-auto h-[1408px] w-[1102px] overflow-hidden"
        style={{
          color: TEXT,
          background:
            "radial-gradient(circle at 48% 35%,#fffdf8 0%,#fffaf0 38%,#faf1e2 100%)",
          boxShadow: "0 16px 60px rgba(67,43,0,.18)",
        }}
      >
        {/* PAPER TEXTURE */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage: `
              radial-gradient(circle at 20% 20%, rgba(190,150,80,.16) 0 1px, transparent 1.5px),
              radial-gradient(circle at 80% 70%, rgba(190,150,80,.12) 0 1px, transparent 1.5px)
            `,
            backgroundSize: "16px 16px,22px 22px",
          }}
        />

        <CornerLeaves side="left" />
        <CornerLeaves side="right" />

        <section className="relative z-10 grid h-[368px] grid-cols-[432px_1fr]">
          {/* LOGO */}
          <div className="flex items-start justify-end pr-[29px] pt-[20px]">
            <ResortLogo />
          </div>

          {/* HERO TEXT */}
          <div className="pt-[17px]">
            <h1
              className={`${greatVibes.className} ml-[103px] text-[52px] leading-[68px]`}
              style={{
                color: GOLD,
                textShadow: "0 1px 0 rgba(255,255,255,.8)",
              }}
            >
              Experience Luxury
            </h1>

            <div
              className={`${cormorant.className} mt-[4px] flex items-center text-[39px] font-semibold leading-none tracking-[1px]`}
            >
              <span>STAY</span>

              <span
                className="mx-[12px] mb-[3px] text-[18px]"
                style={{ color: GOLD }}
              >
                ●
              </span>

              <span>RELAX</span>

              <span
                className="mx-[12px] mb-[3px] text-[18px]"
                style={{ color: GOLD }}
              >
                ●
              </span>

              <span>CELEBRATE</span>
            </div>

            <div
              className="relative mt-[27px] flex h-[42px] w-[551px] items-center justify-center"
              style={{
                color: "white",
                background: "linear-gradient(90deg,#a66b00,#c08819,#a56b00)",
                clipPath: "polygon(3% 0,97% 0,93% 50%,97% 100%,3% 100%,7% 50%)",
              }}
            >
              <span
                className={`${montserrat.className} text-[22px] font-medium tracking-[5px]`}
              >
                FULLY PRIVATE RESORT
              </span>
            </div>

            {/* FEATURES */}
            <div className="mt-[29px] flex h-[105px] w-[570px]">
              <Feature icon={BedDouble}>
                COMFORTABLE
                <br />
                STAY
              </Feature>

              <div className="h-full w-px bg-[#d9b373]" />

              <Feature icon={Bell}>
                MORNING
                <br />
                BREAKFAST
              </Feature>

              <div className="h-full w-px bg-[#d9b373]" />

              <Feature icon={ShieldCheck}>
                SAFE &amp; SECURE
                <br />
                ENVIRONMENT
              </Feature>

              <div className="h-full w-px bg-[#d9b373]" />

              <Feature icon={UsersRound}>
                PERFECT FOR
                <br />
                GROUPS &amp; EVENTS
              </Feature>
            </div>
          </div>
        </section>

        <GoldSeparator />

        <BookingInformation
          guestName={guestName}
          numberOfGuests={numberOfGuests}
          checkInDate={checkInDate}
          checkOutDate={checkOutDate}
        />

        <div className="grid h-[459px] grid-cols-[671px_356px] gap-[10px] px-[31px] pt-[19px]">
          <RoomDetails
            roomName={roomName}
            roomNo={roomNo}
            roomImage={roomImage}
          />

          <PriceDetails
            roomName={roomName}
            numberOfNights={numberOfNights}
            roomAmount={roomAmount}
            welcomeDrinkAmount={welcomeDrinkAmount}
            breakfastAmount={breakfastAmount}
            numberOfGuests={numberOfGuests}
            totalAmount={totalAmount}
          />
        </div>

        <PackageInclusions
          roomName={roomName}
          numberOfGuests={numberOfGuests}
        />

        <BottomInformation />

        <footer
          className="absolute bottom-0 left-0 right-0 flex h-[42px] items-center justify-center"
          style={{
            background: "linear-gradient(90deg,#986100,#b37b0a 50%,#956000)",
          }}
        >
          <div className="flex items-center gap-[14px] text-white">
            <div className="h-px w-[55px] bg-white/80" />

            <div className={`${montserrat.className} text-center`}>
              <p className="text-[14px] font-medium tracking-[7px] leading-[14px]">
                SPARSH CANOPY RESORT ♡
              </p>

              <p className="mt-[1px] text-[7px] font-semibold tracking-[5px]">
                WHERE MEMORIES ARE MADE
              </p>
            </div>

            <div className="h-px w-[55px] bg-white/80" />
          </div>
        </footer>
      </main>
    </div>
  );
}

export default function BookingConfirmationModal({
  bookingDbId,
  onClose,
}: BookingConfirmationModalProps) {
  const previewViewportRef = useRef<HTMLDivElement>(null);
  const posterContainerRef = useRef<HTMLDivElement>(null);

  const [confirmation, setConfirmation] =
    useState<BookingConfirmationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);

  const [previewScale, setPreviewScale] = useState(1);
  const [previewSize, setPreviewSize] = useState({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    const controller = new AbortController();

    const fetchConfirmation = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(
          `/api/bookings/confirmation?bookingId=${bookingDbId}`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const result = (await response.json()) as BookingConfirmationResponse;

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.error || "Unable to load booking confirmation.",
          );
        }

        setConfirmation(result.data);
      } catch (fetchError) {
        if (
          fetchError instanceof DOMException &&
          fetchError.name === "AbortError"
        ) {
          return;
        }

        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Unable to load booking confirmation.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void fetchConfirmation();

    return () => controller.abort();
  }, [bookingDbId]);

  useEffect(() => {
    if (!confirmation) return;

    const viewport = previewViewportRef.current;
    const posterContainer = posterContainerRef.current;

    if (!viewport || !posterContainer) return;

    let frameId = 0;

    const updatePreviewScale = () => {
      window.cancelAnimationFrame(frameId);

      frameId = window.requestAnimationFrame(() => {
        const naturalWidth = posterContainer.scrollWidth;
        const naturalHeight = posterContainer.scrollHeight;
        const availableWidth = viewport.clientWidth;

        if (!naturalWidth || !naturalHeight || !availableWidth) {
          return;
        }

        const nextScale = Math.min(1, availableWidth / naturalWidth);

        setPreviewScale(nextScale);
        setPreviewSize({
          width: Math.ceil(naturalWidth * nextScale),
          height: Math.ceil(naturalHeight * nextScale),
        });
      });
    };

    updatePreviewScale();

    const resizeObserver = new ResizeObserver(updatePreviewScale);

    resizeObserver.observe(viewport);
    resizeObserver.observe(posterContainer);

    window.addEventListener("resize", updatePreviewScale);

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener("resize", updatePreviewScale);
    };
  }, [confirmation]);

  const handleDownload = async () => {
    if (!confirmation || isDownloading) return;

    const node = document.getElementById("booking-confirmation-Modal");

    if (!node) {
      setError("Confirmation preview is not ready yet.");
      return;
    }

    try {
      setIsDownloading(true);
      setError("");

      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      const images = Array.from(node.querySelectorAll("img"));

      await Promise.all(
        images.map(
          (image) =>
            new Promise<void>((resolve) => {
              if (image.complete) {
                resolve();
                return;
              }

              image.addEventListener("load", () => resolve(), { once: true });
              image.addEventListener("error", () => resolve(), { once: true });
            }),
        ),
      );

      const { toPng } = await import("html-to-image");

      const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 1,
        width: 1102,
        height: 1408,
        backgroundColor: "#fffaf0",
      });

      const link = document.createElement("a");
      const safeBookingId = confirmation.bookingId
        .replace(/[^a-zA-Z0-9_-]+/g, "-")
        .replace(/^-+|-+$/g, "");

      link.download = `${safeBookingId || `booking-${bookingDbId}`}-confirmation.png`;
      link.href = dataUrl;
      link.click();
    } catch (downloadError) {
      console.error("Booking confirmation download error:", downloadError);
      setError(
        "Could not generate the PNG. If the room image is from CloudFront, make sure CloudFront allows CORS for your website origin.",
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-black/55 p-0 backdrop-blur-sm sm:p-3 lg:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isDownloading) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Booking confirmation"
    >
      <div className="flex h-[100dvh] w-full max-w-[1180px] flex-col overflow-hidden bg-white shadow-2xl sm:h-auto sm:max-h-[94dvh] sm:rounded-2xl lg:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-100 bg-white px-4 py-3 sm:gap-4 sm:px-7 sm:py-4">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#b89565] sm:text-[11px]">
              Booking document
            </p>

            <h2 className="mt-0.5 truncate font-serif text-lg font-bold text-[#0F2C23] sm:text-xl">
              Booking Confirmation
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isDownloading}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Close booking confirmation"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-[#f8faf9] p-2 sm:p-4 lg:p-6">
          {isLoading ? (
            <div className="flex min-h-[320px] items-center justify-center sm:min-h-[500px]">
              <div className="flex flex-col items-center text-[#0F2C23]">
                <Loader2 className="h-8 w-8 animate-spin text-[#b89565]" />

                <p className="mt-3 text-sm font-semibold">
                  Loading confirmation...
                </p>
              </div>
            </div>
          ) : error && !confirmation ? (
            <div className="flex min-h-[280px] items-center justify-center sm:min-h-[420px]">
              <div className="mx-2 max-w-md rounded-2xl border border-red-100 bg-red-50 p-5 text-center sm:p-6">
                <p className="text-sm font-semibold text-red-700">{error}</p>

                <button
                  type="button"
                  onClick={onClose}
                  className="mt-4 rounded-xl bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Close
                </button>
              </div>
            </div>
          ) : confirmation ? (
            <div
              ref={previewViewportRef}
              className="mx-auto flex w-full justify-center overflow-hidden"
            >
              <div
                className="relative shrink-0"
                style={{
                  width: previewSize.width || undefined,
                  height: previewSize.height || undefined,
                }}
              >
                <div
                  ref={posterContainerRef}
                  className="absolute left-0 top-0 w-fit origin-top-left"
                  style={{
                    transform: `scale(${previewScale})`,
                  }}
                >
                  {/*
                    Keep the original confirmation artwork exactly as-is.
                    Only this modal preview is scaled to fit smaller screens.
                    PNG download still captures the original 1102 x 1408 poster.
                  */}
                  <BookingConfirmationCard
                    guestName={confirmation.guestName}
                    numberOfGuests={confirmation.numberOfGuests}
                    checkInDate={formatStayDate(confirmation.checkInDate)}
                    checkOutDate={formatStayDate(confirmation.checkOutDate)}
                    roomName={confirmation.roomName}
                    roomNo={confirmation.roomNo}
                    numberOfNights={confirmation.numberOfNights}
                    roomAmount={confirmation.roomAmount}
                    welcomeDrinkAmount={confirmation.welcomeDrinkAmount}
                    breakfastAmount={confirmation.breakfastAmount}
                    totalAmount={confirmation.totalAmount}
                    roomImage={confirmation.roomImage || undefined}
                  />
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {!isLoading && confirmation && (
          <div className="shrink-0 border-t border-gray-100 bg-white">
            {error && (
              <p className="px-4 pt-3 text-center text-xs font-medium text-red-600 sm:px-7">
                {error}
              </p>
            )}

            <div className="flex flex-col-reverse gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-end sm:gap-3 sm:px-7 sm:py-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isDownloading}
                className="w-full rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                Close
              </button>

              <button
                type="button"
                onClick={handleDownload}
                disabled={!confirmation || isDownloading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isDownloading ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Download size={17} />
                )}

                {isDownloading ? "Generating..." : "Download"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
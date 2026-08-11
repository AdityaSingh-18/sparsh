"use client";

import type { ElementType, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

import {
  Clock3,
  Download,
  Loader2,
  Music2,
  ShieldCheck,
  Soup,
  UserRound,
  UtensilsCrossed,
  Waves,
  Wine,
  X,
} from "lucide-react";

import { showToast } from "../../ui/Toast";

type PartyQuotationMenuEntry = {
  categoryId: number;
  category: string;
  sortOrder: number;
  items: string[];
};

type PartyQuotationData = {
  bookingId: string;
  partyType: string;
  guestName: string;
  eventDate: string;
  totalPrice: number;
  menu: PartyQuotationMenuEntry[];
};

type PartyQuotationResponse = {
  success: boolean;
  data?: PartyQuotationData;
  error?: string;
};

type PartyQuotationModalProps = {
  bookingDbId: number;
  onClose: () => void;
};

const waitForImages = async (element: HTMLElement) => {
  const images = Array.from(element.querySelectorAll("img"));

  await Promise.all(
    images.map(
      (image) =>
        new Promise<void>((resolve) => {
          if (image.complete) {
            resolve();
            return;
          }

          let timeoutId: number | null = null;

          const finish = () => {
            image.removeEventListener("load", finish);

            image.removeEventListener("error", finish);

            if (timeoutId !== null) {
              window.clearTimeout(timeoutId);
            }

            resolve();
          };

          image.addEventListener("load", finish, { once: true });

          image.addEventListener("error", finish, { once: true });

          timeoutId = window.setTimeout(finish, 5000);
        }),
    ),
  );
};

type BookingConfirmationPosterProps = {
  partyType?: string;
  name?: string;
  date?: string;
  totalPrice?: string | number;
  venue?: string;
  timing?: string;

  menu?: PartyQuotationMenuEntry[];

  headerImageSrc?: string;
  footerImageSrc?: string;
};

type Rule = {
  icon: ElementType;
  text: ReactNode;
};

const rules: Rule[] = [
  {
    icon: Music2,
    text: (
      <>
        Music System Allowed
        <br />
        till 10:00 PM only.
        <br />
        After 10:00 PM, no music
        <br />
        of any kind is allowed.
      </>
    ),
  },
  {
    icon: Waves,
    text: (
      <>
        Swimming Pool allowed only
        <br />
        after chlorine treatment.
        <br />
        ( Pool timing will be informed
        <br />
        before usage )
      </>
    ),
  },
  {
    icon: UtensilsCrossed,
    text: (
      <>
        Poolside not allowed
        <br />
        food &amp; drinks.
        <br />
        Hookah strictly not allowed.
      </>
    ),
  },
  {
    icon: Clock3,
    text: (
      <>
        Kitchen Closing Time:
        <br />
        11:30 PM
      </>
    ),
  },
  {
    icon: UserRound,
    text: (
      <>
        Party Closing Time:
        <br />
        11:59 PM
        <br />
        After this, no guests
        <br />
        allowed in resort.
      </>
    ),
  },
  {
    icon: ShieldCheck,
    text: (
      <>
        Outside items like water bottle,
        <br />
        soda, ice cube etc.
        <br />
        will be chargeable.
      </>
    ),
  },
];

function formatPrice(value?: string | number) {
  if (value === undefined || value === null || value === "") {
    return "";
  }

  if (typeof value === "number") {
    return value.toLocaleString("en-IN");
  }

  const numeric = Number(String(value).replace(/,/g, ""));

  return Number.isFinite(numeric)
    ? numeric.toLocaleString("en-IN")
    : String(value);
}

function Ornament({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-1 text-[#b56f00] ${className}`}
    >
      <span className="block h-px w-[21px] bg-current" />

      <span className="text-[14px] leading-none">✦</span>

      <span className="block h-px w-[21px] bg-current" />
    </div>
  );
}

function BlackLabel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`
        mx-auto flex h-[32px] items-center justify-center
        whitespace-nowrap rounded-[17px]
        border border-[#d78a0a]
        bg-[#00110d]
        px-[18px]
        text-center
        text-[20px]
        leading-none
        tracking-[0.5px]
        text-white
        shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.04)]
        ${className}
      `}
    >
      {children}
    </div>
  );
}

function SectionPill({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`
        absolute left-1/2 top-[-11px] z-10
        flex h-[36px] -translate-x-1/2
        items-center justify-center
        whitespace-nowrap
        rounded-[18px]
        border border-[#d78a0a]
        bg-[#00110d]
        px-[19px]
        text-[21px]
        leading-none
        text-white
        shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.04)]
        ${className}
      `}
    >
      {children}
    </div>
  );
}

function RuleRow({
  icon: Icon,
  children,
  last = false,
}: {
  icon: ElementType;
  children: ReactNode;
  last?: boolean;
}) {
  return (
    <div
      className={`
        grid min-h-0
        grid-cols-[66px_1fr]
        items-center
        gap-[11px]
        ${last ? "" : "border-b border-dotted border-[#d99126]"}
      `}
    >
      <div className="flex h-[57px] w-[57px] items-center justify-center rounded-full border-[1.3px] border-[#222]">
        <Icon size={37} strokeWidth={2.1} />
      </div>

      <div className="text-[16px] leading-[1.24]">{children}</div>
    </div>
  );
}

function BookingConfirmationPoster({
  partyType = "",
  name = "",
  date = "",
  totalPrice = "",
  venue = "SPARSH CANOPY RESORT",
  timing = "AS PER YOUR PREFERENCE",

  menu = [],

  headerImageSrc = "/image/resortheader.png",
  footerImageSrc = "/image/resortfooter.png",
}: BookingConfirmationPosterProps) {
  const displayedMenu =
    menu.length > 0
      ? menu
      : [{ categoryId: 0, category: "Menu", sortOrder: 0, items: [] }];

  return (
    <div className="w-full overflow-x-auto bg-[#efefef] p-6">
      {/*
        Capture this element when generating the PNG.
      */}
      <article
        id="party-booking-confirmation"
        data-party-receipt="true"
        className="relative mx-auto w-[1024px] overflow-hidden bg-[#fffdfa] font-['Times_New_Roman',Georgia,serif] text-[#0b0b0b]"
      >
        {/* =====================================================
            HEADER IMAGE
        ====================================================== */}

        <header className="w-full bg-[#fffdfa] leading-none">
          <img
            src={headerImageSrc}
            alt="Sparsh Canopy Resort booking confirmation"
            draggable={false}
            className="block h-auto w-full select-none object-contain"
          />
        </header>

        {/* =====================================================
            DYNAMIC MIDDLE AREA
        ====================================================== */}

        <main className="relative w-full bg-[#fdf8ed] before:pointer-events-none before:absolute before:bottom-0 before:left-[6px] before:top-0 before:z-30 before:w-[2px] before:bg-[#dc9d47] after:pointer-events-none after:absolute after:bottom-0 after:right-[6px] after:top-0 after:z-30 after:w-[2px] after:bg-[#dc9d47]">
          {/* ===================================================
              BOOKING INFORMATION
          ==================================================== */}

          <section className="relative mx-auto h-[205px] w-[calc(100%-66px)] rounded-[16px] border-[1.3px] border-[#d88b14] px-[25px] pb-2 pt-3">
            <div className="grid h-[154px] grid-cols-[1.13fr_1fr_1.25fr_1.04fr]">
              {/* PARTY TYPE */}

              <div className="relative px-7 pt-[3px] text-center after:absolute after:bottom-0 after:right-0 after:top-0 after:border-r-[1.5px] after:border-dotted after:border-[#d99126]">
                <BlackLabel className="min-w-[158px]">PARTY TYPE</BlackLabel>

                <div className="absolute bottom-[22px] left-7 right-7 min-h-[29px] overflow-hidden border-b-[1.2px] border-[#222] px-1 text-center text-[21px] leading-[1.1]">
                  {partyType}
                </div>
              </div>

              {/* NAME */}

              <div className="relative px-7 pt-[3px] text-center after:absolute after:bottom-0 after:right-0 after:top-0 after:border-r-[1.5px] after:border-dotted after:border-[#d99126]">
                <BlackLabel className="min-w-[158px]">NAME</BlackLabel>

                <div className="absolute bottom-[22px] left-7 right-7 min-h-[29px] overflow-hidden border-b-[1.2px] border-[#222] px-1 text-center text-[21px] leading-[1.1]">
                  {name}
                </div>
              </div>

              {/* DATE / VENUE */}

              <div className="relative px-[30px] pt-[3px] text-center after:absolute after:bottom-0 after:right-0 after:top-0 after:border-r-[1.5px] after:border-dotted after:border-[#d99126]">
                <BlackLabel className="w-fit min-w-[98px]">DATE</BlackLabel>

                <div className="mt-[7px] truncate text-[18px] uppercase leading-none">
                  {date || "TO BE CONFIRMED"}
                </div>

                <Ornament className="mt-[5px] w-full" />

                <BlackLabel className="mt-[2px] w-fit min-w-[98px]">
                  VENUE
                </BlackLabel>

                <div className="mt-2 whitespace-nowrap text-[17px]">
                  {venue}
                </div>
              </div>

              {/* TOTAL PRICE */}

              <div className="relative pl-[27px] pr-3 pt-[3px] text-left">
                <BlackLabel className="min-w-[178px]">TOTAL PRICE</BlackLabel>

                <div className="mt-1 flex h-[65px] items-center gap-1 pl-[2px] text-[31px] font-bold">
                  {formatPrice(totalPrice) && (
                    <>
                      <span className="font-sans text-[57px] font-bold leading-none">
                        ₹
                      </span>

                      <span>{formatPrice(totalPrice)}</span>
                    </>
                  )}
                </div>

                <div className="ml-9 w-[147px] border-b-[1.2px] border-[#222]" />

                <div className="mt-[13px] whitespace-nowrap pl-12 text-[17px]">
                  ( PLUS GST )
                </div>
              </div>
            </div>

            {/* TIMING */}

            <div className="absolute bottom-2 left-0 right-0 text-center text-[19px] tracking-[0.2px]">
              TIMING :&nbsp; {timing}
            </div>
          </section>

          {/* ===================================================
              MAIN CONTENT
          ==================================================== */}

          <section className="mx-auto mt-7 grid h-[667px] w-[calc(100%-66px)] grid-cols-[2fr_1.05fr] gap-[14px]">
            {/* =================================================
                LEFT SIDE
            ================================================== */}

            <div className="grid grid-rows-[245px_394px] gap-[27px]">
              {/* ===============================================
                  INCLUSIONS
              ================================================ */}

              <section className="relative rounded-[16px] border-[1.3px] border-[#d88b14] bg-white/30 px-[18px] pb-3 pt-5">
                <SectionPill>INCLUSIONS</SectionPill>

                <div className="grid h-full grid-cols-[1.1fr_.96fr]">
                  {/* Inclusion list */}

                  <ul className="mt-5 border-r-[1.5px] border-dotted border-[#d99126] py-0 pl-[18px] pr-[18px] text-[17px] leading-[1.66] list-disc">
                    <li className="pl-[2px]">DINNER ( AS PER MENU )</li>

                    <li className="pl-[2px]">DINING HALL / BANQUET HALL</li>

                    <li className="pl-[2px]">BASIC MUSIC SYSTEM</li>

                    <li className="pl-[2px]">
                      SWIMMING POOL ACCESS
                      <br />
                      <span className="ml-1 inline-block">
                        ( AS PER TIMING &amp; RULES )
                      </span>
                    </li>

                    <li className="pl-[2px]">PARKING FACILITY</li>

                    <li className="pl-[2px]">SERVICE STAFF</li>
                  </ul>

                  {/* Welcome perks */}

                  <div className="px-4 pt-4">
                    {/* Welcome drink */}

                    <div className="grid h-[96px] grid-cols-[91px_1fr] items-center">
                      <div className="flex items-center justify-center text-[#b56f00]">
                        <Wine size={50} strokeWidth={1.9} />
                      </div>

                      <div className="text-[20px] leading-[1.36]">
                        ONE
                        <br />
                        WELCOME DRINK
                      </div>
                    </div>

                    <div className="mx-[1px] border-b border-[#d99126]" />

                    {/* Starters */}

                    <div className="grid h-[96px] grid-cols-[91px_1fr] items-center">
                      <div className="flex items-center justify-center text-[#050b08]">
                        <Soup size={58} strokeWidth={1.9} />
                      </div>

                      <div className="text-[20px] leading-[1.36]">
                        TWO STATARS
                        <br />
                        FOR 90 MINT
                        <br />
                        IN BUFFET
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* ===============================================
                  MENU
              ================================================ */}

              <section className="relative rounded-[16px] border-[1.3px] border-[#d88b14] bg-white/30 px-3 pb-[13px] pt-[23px]">
                <SectionPill className="px-[21px]">
                  MENU CHOSEN ( VEG )
                </SectionPill>

                <div className="grid h-full grid-cols-[182px_1fr]">
                  {/* MENU LABELS */}

                  <div
                    className="grid h-full border-r-[1.5px] border-dotted border-[#d99126] pb-0 pl-[1px] pr-[9px] pt-[1px]"
                    style={{
                      gridTemplateRows: `repeat(${displayedMenu.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {displayedMenu.map(({ category }, index) => (
                      <div
                        key={`${category}-${index}`}
                        className="relative flex min-h-0 items-start justify-center"
                      >
                        <div className="flex min-h-[28px] w-[161px] items-center justify-center overflow-hidden rounded-[10px] border border-[#d78a0a] bg-[#00110d] px-2 pb-[2px] pt-[3px] text-center text-[14px] leading-[1.03] text-white">
                          <span className="line-clamp-2">
                            {index + 1}. {category.toUpperCase()}
                          </span>
                        </div>

                        {index < displayedMenu.length - 1 && (
                          <Ornament className="absolute bottom-[-3px] w-[49px]" />
                        )}
                      </div>
                    ))}
                  </div>

                  {/* MENU VALUES */}

                  <div
                    className="grid h-full pl-[14px]"
                    style={{
                      gridTemplateRows: `repeat(${displayedMenu.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {displayedMenu.map(({ category, items }, index) => (
                      <div
                        key={`${category}-${index}`}
                        className="relative min-h-0"
                      >
                        <div
                          className="absolute bottom-[6px] left-[43px] right-[41px] min-h-[21px] overflow-hidden border-b border-[#3d3d3d] px-[6px] pb-[2px] text-left text-[15px] leading-[1.05] whitespace-nowrap text-ellipsis"
                          title={items.join(", ")}
                        >
                          {items.length > 0 ? items.join(", ") : "-"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>

            {/* =================================================
                HOUSE RULES
            ================================================== */}

            <section className="relative rounded-[16px] border-[1.3px] border-[#d88b14] bg-white/30 px-[21px] pb-[10px] pt-[31px]">
              <SectionPill className="top-[-10px] px-[17px] text-[20px]">
                HOUSE RULES &amp; REGULATIONS
              </SectionPill>

              <div className="grid h-full grid-rows-[1.18fr_1.13fr_.9fr_.68fr_.93fr_.91fr]">
                {rules.map(({ icon, text }, index) => (
                  <RuleRow
                    key={index}
                    icon={icon}
                    last={index === rules.length - 1}
                  >
                    {text}
                  </RuleRow>
                ))}
              </div>
            </section>
          </section>
        </main>

        {/* =====================================================
            FOOTER IMAGE
        ====================================================== */}

        <footer className="w-full bg-[#fffdfa] leading-none">
          <img
            src={footerImageSrc}
            alt="Sparsh Canopy Resort package inclusions and footer"
            draggable={false}
            className="block h-auto w-full select-none object-contain"
          />
        </footer>
      </article>
    </div>
  );
}

export default function PartyQuotationModal({
  bookingDbId,
  onClose,
}: PartyQuotationModalProps) {
  const previewViewportRef = useRef<HTMLDivElement>(null);
  const posterContainerRef = useRef<HTMLDivElement>(null);

  const [partyData, setPartyData] = useState<PartyQuotationData | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  const [isDownloading, setIsDownloading] = useState(false);

  const [error, setError] = useState("");

  const [previewScale, setPreviewScale] = useState(1);
  const [previewSize, setPreviewSize] = useState({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    const controller = new AbortController();

    const fetchPartyQuotation = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await fetch(
          `/api/bookings/party-quotation?bookingId=${bookingDbId}`,
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const result = (await response.json()) as PartyQuotationResponse;

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.error || "Failed to load party quotation.");
        }

        setPartyData(result.data);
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
            : "Failed to load party quotation.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void fetchPartyQuotation();

    return () => controller.abort();
  }, [bookingDbId]);

  useEffect(() => {
    if (!partyData) return;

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
  }, [partyData]);

  const handleDownload = async () => {
    if (!partyData || isDownloading) return;

    const node = document.getElementById("party-booking-confirmation");

    if (!node) {
      showToast("Party quotation preview is not ready yet.", "error");
      return;
    }

    try {
      setIsDownloading(true);

      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      await waitForImages(node);

      const { toPng } = await import("html-to-image");

      const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 1,
        width: node.scrollWidth,
        height: node.scrollHeight,
        backgroundColor: "#fffdfa",
      });

      const link = document.createElement("a");

      const safeBookingId = String(partyData.bookingId || bookingDbId)
        .replace(/[^a-zA-Z0-9_-]+/g, "-")
        .replace(/^-+|-+$/g, "");

      link.download = `${safeBookingId || `party-${bookingDbId}`}-party-quotation.png`;
      link.href = dataUrl;
      link.click();
    } catch (downloadError) {
      console.error("Party quotation download error:", downloadError);

      showToast(
        "Could not generate the PNG. If an image is from CloudFront, make sure CloudFront allows CORS for your website origin.",
        "error",
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[170] flex items-center justify-center bg-black/70 p-0 backdrop-blur-sm sm:p-3 lg:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isDownloading) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Party quotation preview"
    >
      <div className="flex h-[100dvh] w-full max-w-[1180px] flex-col overflow-hidden bg-[#f4f6f5] shadow-2xl sm:h-auto sm:max-h-[94dvh] sm:rounded-2xl lg:rounded-3xl">
        {/* Modal title/header copied from the existing PartyQuotationModal */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Party Booking
            </p>

            <h2 className="mt-0.5 font-serif text-lg font-bold text-[#0F2C23] sm:text-xl">
              Party Quotation
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isDownloading}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Close party quotation"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-2 sm:p-4 lg:p-6">
          {isLoading ? (
            <div className="flex min-h-[320px] items-center justify-center sm:min-h-[500px]">
              <div className="text-center">
                <Loader2
                  size={34}
                  className="mx-auto animate-spin text-[#0F2C23]"
                />

                <p className="mt-3 text-sm font-semibold text-gray-600">
                  Loading party quotation...
                </p>
              </div>
            </div>
          ) : error ? (
            <div className="flex min-h-[280px] items-center justify-center sm:min-h-[420px]">
              <div className="mx-2 max-w-md rounded-2xl border border-red-100 bg-white p-5 text-center shadow-sm sm:p-6">
                <p className="font-semibold text-red-600">{error}</p>

                <button
                  type="button"
                  onClick={onClose}
                  className="mt-4 rounded-xl bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Close
                </button>
              </div>
            </div>
          ) : partyData ? (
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
                    The poster itself keeps its original fixed-size design.
                    Only this modal preview is scaled to fit smaller screens.
                    The PNG download still captures the original 1024px poster.
                  */}
                  <BookingConfirmationPoster
                    partyType={partyData.partyType}
                    name={partyData.guestName}
                    date={partyData.eventDate}
                    totalPrice={partyData.totalPrice}
                    menu={partyData.menu}
                  />
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {!isLoading && !error && partyData && (
          <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-gray-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-end sm:gap-3 sm:px-6 sm:py-4">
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
              disabled={isDownloading}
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
        )}
      </div>
    </div>
  );
}
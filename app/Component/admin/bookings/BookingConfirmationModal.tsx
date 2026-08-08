"use client";

import React, {
  useEffect,
  useRef,
  useState,
} from "react";
import html2canvas from "html2canvas";
import {
  Download,
  Loader2,
  X,
} from "lucide-react";

import { showToast } from "../../ui/Toast";

type BookingConfirmationData = {
  bookingId: string;
  guestName: string;
  noOfGuests: string;
  checkIn: string;
  checkOut: string;
  roomName: string;
  roomNumber: string;
  roomImage: string;
  roomPrice: string;
  welcomeDrink: string;
  breakfast: string;
  totalAmount: string;
};

type BookingConfirmationResponse = {
  success: boolean;
  data?: BookingConfirmationData;
  error?: string;
};

type BookingConfirmationModalProps = {
  bookingDbId: number;
  onClose: () => void;
};

const waitForImages = async (
  element: HTMLElement,
) => {
  const images = Array.from(
    element.querySelectorAll("img"),
  );

  await Promise.all(
    images.map(
      (image) =>
        new Promise<void>((resolve) => {
          /*
           * image.complete is true for BOTH successful and failed images.
           * If it is already complete, never wait for another load/error event.
           */
          if (image.complete) {
            resolve();
            return;
          }

          let timeoutId: number | null = null;

          const finish = () => {
            image.removeEventListener(
              "load",
              finish,
            );
            image.removeEventListener(
              "error",
              finish,
            );

            if (timeoutId !== null) {
              window.clearTimeout(timeoutId);
            }

            resolve();
          };

          image.addEventListener(
            "load",
            finish,
            { once: true },
          );

          image.addEventListener(
            "error",
            finish,
            { once: true },
          );

          timeoutId = window.setTimeout(
            finish,
            5000,
          );
        }),
    ),
  );
};

const withTimeout = async <T,>(
  promise: Promise<T>,
  timeoutMs: number,
  message: string,
): Promise<T> =>
  Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      window.setTimeout(
        () => reject(new Error(message)),
        timeoutMs,
      );
    }),
  ]);

export default function BookingConfirmationModal({
  bookingDbId,
  onClose,
}: BookingConfirmationModalProps) {
  const receiptRef =
    useRef<HTMLDivElement>(null);

  const [
    bookingData,
    setBookingData,
  ] =
    useState<BookingConfirmationData | null>(
      null,
    );

  const [
    isLoading,
    setIsLoading,
  ] = useState(true);

  const [
    isDownloading,
    setIsDownloading,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  useEffect(() => {
    const controller =
      new AbortController();

    const fetchConfirmationData =
      async () => {
        setIsLoading(true);
        setError("");

        try {
          const response =
            await fetch(
              `/api/bookings/confirmation?bookingId=${bookingDbId}`,
              {
                cache: "no-store",
                signal:
                  controller.signal,
              },
            );

          const result =
            (await response.json()) as BookingConfirmationResponse;

          if (
            !response.ok ||
            !result.success ||
            !result.data
          ) {
            throw new Error(
              result.error ||
                "Failed to load booking confirmation.",
            );
          }

          setBookingData(
            result.data,
          );
        } catch (fetchError) {
          if (
            fetchError instanceof
              DOMException &&
            fetchError.name ===
              "AbortError"
          ) {
            return;
          }

          const message =
            fetchError instanceof
            Error
              ? fetchError.message
              : "Failed to load booking confirmation.";

          setError(message);
        } finally {
          if (
            !controller.signal
              .aborted
          ) {
            setIsLoading(false);
          }
        }
      };

    void fetchConfirmationData();

    return () =>
      controller.abort();
  }, [bookingDbId]);

  const handleDownload =
    async () => {
      const element =
        receiptRef.current;

      if (
        !element ||
        !bookingData
      ) {
        return;
      }

      setIsDownloading(true);

      try {
        /*
         * The template and room image must be fully loaded before
         * html2canvas captures the fixed 800 x 1000 receipt.
         */
        await waitForImages(
          element,
        );

        const canvas =
          await withTimeout(
            html2canvas(
              element,
              {
                scale: 2,
                useCORS: true,
                allowTaint: false,
                backgroundColor:
                  "#ffffff",
                logging: false,
                imageTimeout: 8000,
                removeContainer: true,
              },
            ),
            15000,
            "Receipt generation timed out while loading the room image.",
          );

        const image =
          canvas.toDataURL(
            "image/png",
          );

        const link =
          document.createElement(
            "a",
          );

        const safeBookingId =
          bookingData.bookingId
            .replace(
              /[^a-zA-Z0-9_-]/g,
              "_",
            );

        link.href = image;
        link.download =
          `Sparsh_Canopy_Booking_Confirmation_${safeBookingId}.png`;

        document.body.appendChild(
          link,
        );

        link.click();
        link.remove();
      } catch (downloadError) {
        console.error(
          "Booking confirmation download error:",
          downloadError,
        );

        showToast(
          downloadError instanceof Error
            ? downloadError.message
            : "Unable to generate the booking confirmation image.",
          "error",
        );
      } finally {
        setIsDownloading(false);
      }
    };

  return (
    <div
      className="fixed inset-0 z-[160] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(
        event,
      ) => {
        if (
          event.target ===
            event.currentTarget &&
          !isDownloading
        ) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Booking confirmation preview"
    >
      <div className="flex max-h-[96vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#f4f6f5] shadow-2xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-200 bg-white px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Room Booking
            </p>

            <h2 className="mt-0.5 font-serif text-xl font-bold text-[#0F2C23]">
              Booking Confirmation
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={
              isDownloading
            }
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Close booking confirmation"
          >
            <X
              size={18}
              strokeWidth={2.5}
            />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-auto p-4 sm:p-6">
          {isLoading ? (
            <div className="flex min-h-[500px] items-center justify-center">
              <div className="text-center">
                <Loader2
                  size={34}
                  className="mx-auto animate-spin text-[#0F2C23]"
                />

                <p className="mt-3 text-sm font-semibold text-gray-600">
                  Loading booking confirmation...
                </p>
              </div>
            </div>
          ) : error ? (
            <div className="flex min-h-[420px] items-center justify-center">
              <div className="max-w-md rounded-2xl border border-red-100 bg-white p-6 text-center shadow-sm">
                <p className="font-semibold text-red-600">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={onClose}
                  className="mt-4 rounded-xl bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Close
                </button>
              </div>
            </div>
          ) : bookingData ? (
            <div className="mx-auto w-fit">
              {/*
               * Keep this exact 800 x 1000 size.
               * It matches the background artwork in:
               * public/image/bookingrecipt.png
               */}
              <div
                ref={receiptRef}
                className="relative bg-white text-[#5C4033]"
                style={{
                  width: "800px",
                  height: "1000px",
                  minWidth:
                    "800px",
                }}
              >
                <img
                  src="/image/bookingreceipt.png"
                  alt="Sparsh Canopy booking confirmation template"
                  className="absolute inset-0 z-0 h-full w-full object-cover"
                />

                <div
                  className="absolute z-10 overflow-hidden rounded-md"
                  style={{
                    top: "44%",
                    left: "6.8%",
                    width: "33%",
                    height: "24%",
                  }}
                >
                  <img
                    src={
                      bookingData.roomImage
                    }
                    alt={
                      bookingData.roomName ||
                      "Booked room"
                    }
                    className="h-full w-full object-cover"
                    crossOrigin="anonymous"
                    onError={() => {
                      console.error(
                        "Booking confirmation room image failed to load:",
                        bookingData.roomImage,
                      );
                    }}
                  />
                </div>

                <div
                  className="absolute z-10 w-[20%] text-center text-[13px] font-bold"
                  style={{
                    top: "34.7%",
                    left: "8%",
                  }}
                >
                  {
                    bookingData.guestName
                  }
                </div>

                <div
                  className="absolute z-10 w-[10%] text-center text-sm font-bold"
                  style={{
                    top: "34.8%",
                    left: "59%",
                  }}
                >
                  {
                    bookingData.noOfGuests
                  }
                </div>

                <div
                  className="absolute z-10 w-[15%] text-right text-[11px] font-bold"
                  style={{
                    top: "33%",
                    right: "7%",
                  }}
                >
                  {
                    bookingData.checkIn
                  }
                </div>

                <div
                  className="absolute z-10 w-[15%] text-right text-[11px] font-bold"
                  style={{
                    top: "36.3%",
                    right: "7%",
                  }}
                >
                  {
                    bookingData.checkOut
                  }
                </div>

                <div
                  className="absolute z-10 w-[20%] text-center text-[13px] font-bold text-[#5C4033]"
                  style={{
                    top: "48.4%",
                    left: "42%",
                  }}
                >
                  {
                    bookingData.roomName
                  }
                </div>

                <div
                  className="absolute z-10 w-[20%] text-center text-[13px] font-bold text-[#5C4033]"
                  style={{
                    top: "50.7%",
                    left: "39%",
                  }}
                >
                  {
                    bookingData.roomNumber
                  }
                </div>

                <div
                  className="absolute z-10 w-[15%] text-right text-[13px] font-bold"
                  style={{
                    top: "50.6%",
                    right: "7%",
                  }}
                >
                  {
                    bookingData.roomPrice
                  }
                </div>

                <div
                  className="absolute z-10 w-[15%] text-right text-[13px] font-bold"
                  style={{
                    top: "55.5%",
                    right: "9.5%",
                  }}
                >
                  {
                    bookingData.welcomeDrink
                  }
                </div>

                <div
                  className="absolute z-10 w-[15%] text-right text-[13px] font-bold"
                  style={{
                    top: "60.4%",
                    right: "9.5%",
                  }}
                >
                  {
                    bookingData.breakfast
                  }
                </div>

                <div
                  className="absolute z-10 w-[25%] text-center text-[20px] font-bold tracking-wider text-white"
                  style={{
                    top: "69.7%",
                    right: "12%",
                  }}
                >
                  {
                    bookingData.totalAmount
                  }
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {!isLoading &&
          !error &&
          bookingData && (
            <div className="flex shrink-0 items-center justify-end gap-3 border-t border-gray-200 bg-white px-5 py-4 sm:px-6">
              <button
                type="button"
                onClick={onClose}
                disabled={
                  isDownloading
                }
                className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Close
              </button>

              <button
                type="button"
                onClick={
                  handleDownload
                }
                disabled={
                  isDownloading
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-[#b89565] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#a68457] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDownloading ? (
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Download
                    size={17}
                  />
                )}

                {isDownloading
                  ? "Generating..."
                  : "Download PNG"}
              </button>
            </div>
          )}
      </div>
    </div>
  );
}
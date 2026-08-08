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

type PartyQuotationMenu = {
  welcomeDrink: string;
  starters: string;
  paneer: string;
  vegetable: string;
  dal: string;
  rice: string;
  bread: string;
  dessert: string;
};

type PartyQuotationData = {
  bookingId: string;
  partyType: string;
  guestName: string;
  eventDate: string;
  totalPrice: string;
  menu: PartyQuotationMenu;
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
           * image.complete is true for both successfully loaded
           * and failed images. Never wait for an event that may
           * already have fired.
           */
          if (image.complete) {
            resolve();
            return;
          }

          let timeoutId:
            | number
            | null = null;

          const finish = () => {
            image.removeEventListener(
              "load",
              finish,
            );

            image.removeEventListener(
              "error",
              finish,
            );

            if (
              timeoutId !== null
            ) {
              window.clearTimeout(
                timeoutId,
              );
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

          timeoutId =
            window.setTimeout(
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
    new Promise<T>(
      (_, reject) => {
        window.setTimeout(
          () =>
            reject(
              new Error(
                message,
              ),
            ),
          timeoutMs,
        );
      },
    ),
  ]);

/*
 * html2canvas can rasterize text a couple of pixels lower than the
 * browser preview. This offset is applied ONLY inside html2canvas's
 * cloned document, so the visible preview coordinates remain unchanged.
 *
 * If your browser still needs a tiny adjustment, change -2 to -1 or -3.
 */
const CAPTURE_TEXT_OFFSET_PX = -2;

const canvasToBlob = (
  canvas: HTMLCanvasElement,
) =>
  new Promise<Blob>(
    (resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(
              new Error(
                "Unable to create the quotation image.",
              ),
            );
            return;
          }

          resolve(blob);
        },
        "image/png",
        1,
      );
    },
  );

export default function PartyQuotationModal({
  bookingDbId,
  onClose,
}: PartyQuotationModalProps) {
  const receiptRef =
    useRef<HTMLDivElement>(null);

  const [
    partyData,
    setPartyData,
  ] =
    useState<PartyQuotationData | null>(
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

    const fetchPartyQuotation =
      async () => {
        setIsLoading(true);
        setError("");

        try {
          const response =
            await fetch(
              `/api/bookings/party-quotation?bookingId=${bookingDbId}`,
              {
                cache:
                  "no-store",
                signal:
                  controller.signal,
              },
            );

          const result =
            (await response.json()) as PartyQuotationResponse;

          if (
            !response.ok ||
            !result.success ||
            !result.data
          ) {
            throw new Error(
              result.error ||
                "Failed to load party quotation.",
            );
          }

          setPartyData(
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

          setError(
            fetchError instanceof
            Error
              ? fetchError.message
              : "Failed to load party quotation.",
          );
        } finally {
          if (
            !controller.signal
              .aborted
          ) {
            setIsLoading(false);
          }
        }
      };

    void fetchPartyQuotation();

    return () =>
      controller.abort();
  }, [bookingDbId]);

  const handleDownload =
    async () => {
      const element =
        receiptRef.current;

      if (
        !element ||
        !partyData
      ) {
        return;
      }

      setIsDownloading(true);

      try {
        await waitForImages(
          element,
        );

        if (
          document.fonts
        ) {
          await document.fonts.ready;
        }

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
                imageTimeout:
                  5000,
                removeContainer:
                  true,

                /*
                 * Keep downloaded text aligned with the browser preview.
                 * html2canvas uses a cloned DOM internally; only that clone
                 * gets the tiny vertical correction.
                 */
                onclone: (
                  clonedDocument,
                ) => {
                  const clonedReceipt =
                    clonedDocument.querySelector(
                      '[data-party-receipt="true"]',
                    );

                  if (!clonedReceipt) {
                    return;
                  }

                  clonedReceipt
                    .querySelectorAll<HTMLElement>(
                      '[data-party-value="true"]',
                    )
                    .forEach(
                      (valueElement) => {
                        valueElement.style.transform =
                          `translateY(${CAPTURE_TEXT_OFFSET_PX}px)`;
                      },
                    );
                },
              },
            ),
            15000,
            "Party quotation generation timed out.",
          );

        const blob =
          await canvasToBlob(
            canvas,
          );

        const objectUrl =
          URL.createObjectURL(
            blob,
          );

        const link =
          document.createElement(
            "a",
          );

        const safeBookingId =
          String(
            partyData.bookingId ||
              bookingDbId,
          ).replace(
            /[^a-zA-Z0-9_-]/g,
            "_",
          );

        link.href =
          objectUrl;

        link.download =
          `Sparsh_Canopy_Party_Quotation_${safeBookingId}.png`;

        document.body.appendChild(
          link,
        );

        link.click();
        link.remove();

        window.setTimeout(
          () =>
            URL.revokeObjectURL(
              objectUrl,
            ),
          1000,
        );
      } catch (downloadError) {
        console.error(
          "Party quotation download error:",
          downloadError,
        );

        showToast(
          downloadError instanceof
          Error
            ? downloadError.message
            : "Unable to generate the party quotation image.",
          "error",
        );
      } finally {
        setIsDownloading(false);
      }
    };

  return (
    <div
      className="fixed inset-0 z-[170] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-5"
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
      aria-label="Party quotation preview"
    >
      <div className="flex max-h-[96vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#f4f6f5] shadow-2xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-200 bg-white px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Party Booking
            </p>

            <h2 className="mt-0.5 font-serif text-xl font-bold text-[#0F2C23]">
              Party Quotation
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={
              isDownloading
            }
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Close party quotation"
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
                  Loading party quotation...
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
          ) : partyData ? (
            <div className="mx-auto w-fit">
              <div
                ref={receiptRef}
                data-party-receipt="true"
                className="relative bg-white font-medium text-[#0F2C23]"
                style={{
                  width:
                    "800px",
                  height:
                    "1000px",
                  minWidth:
                    "800px",
                }}
              >
                <img
                  src="/image/partyreceipt.png"
                  alt="Sparsh Canopy party quotation template"
                  className="absolute inset-0 z-0 h-full w-full object-cover"
                />

                <div
                  data-party-value="true"
                  className="absolute z-10 text-center text-[14px] leading-[1.1]"
                  style={{
                    top: "31.8%",
                    left: "5.8%",
                  }}
                >
                  {
                    partyData.partyType
                  }
                </div>

                <div
                  data-party-value="true"
                  className="absolute z-10 text-center text-[14px] leading-[1.1]"
                  style={{
                    top: "31.8%",
                    left: "31.2%",
                  }}
                >
                  {
                    partyData.guestName
                  }
                </div>

                <div
                  data-party-value="true"
                  className="absolute z-10 text-center text-[14px] font-bold leading-[1.1]"
                  style={{
                    top: "28.3%",
                    left: "55.2%",
                  }}
                >
                  {
                    partyData.eventDate
                  }
                </div>

                <div
                  data-party-value="true"
                  className="absolute z-10 text-center text-[20px] font-bold leading-[1.1]"
                  style={{
                    top: "31%",
                    left: "78.4%",
                  }}
                >
                  {
                    partyData.totalPrice
                  }
                </div>

                <div
                  data-party-value="true"
                  className="absolute z-10 w-[40%] text-left text-[12px] leading-[1.15]"
                  style={{
                    top: "65%",
                    left: "25.3%",
                  }}
                >
                  {
                    partyData.menu.welcomeDrink
                  }
                </div>

                <div
                  data-party-value="true"
                  className="absolute z-10 w-[40%] text-left text-[12px] leading-[1.15]"
                  style={{
                    top: "67.5%",
                    left: "25.3%",
                  }}
                >
                  {
                    partyData.menu.starters
                  }
                </div>

                <div
                  data-party-value="true"
                  className="absolute z-10 w-[40%] text-left text-[12px] leading-[1.15]"
                  style={{
                    top: "69.7%",
                    left: "25.3%",
                  }}
                >
                  {
                    partyData.menu.paneer
                  }
                </div>

                <div
                  data-party-value="true"
                  className="absolute z-10 w-[40%] text-left text-[12px] leading-[1.15]"
                  style={{
                    top: "71.9%",
                    left: "25.3%",
                  }}
                >
                  {
                    partyData.menu.vegetable
                  }
                </div>

                <div
                  data-party-value="true"
                  className="absolute z-10 w-[40%] text-left text-[12px] leading-[1.15]"
                  style={{
                    top: "74%",
                    left: "25.3%",
                  }}
                >
                  {
                    partyData.menu.dal
                  }
                </div>

                <div
                  data-party-value="true"
                  className="absolute z-10 w-[40%] text-left text-[12px] leading-[1.15]"
                  style={{
                    top: "76.2%",
                    left: "25.3%",
                  }}
                >
                  {
                    partyData.menu.rice
                  }
                </div>

                <div
                  data-party-value="true"
                  className="absolute z-10 w-[40%] text-left text-[12px] leading-[1.15]"
                  style={{
                    top: "78.4%",
                    left: "25.3%",
                  }}
                >
                  {
                    partyData.menu.bread
                  }
                </div>

                <div
                  data-party-value="true"
                  className="absolute z-10 w-[40%] text-left text-[12px] leading-[1.15]"
                  style={{
                    top: "80.5%",
                    left: "25.3%",
                  }}
                >
                  {
                    partyData.menu.dessert
                  }
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {!isLoading &&
          !error &&
          partyData && (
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
                className="flex items-center justify-center gap-2 rounded-xl bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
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
                  : "Download"}
              </button>
            </div>
          )}
      </div>
    </div>
  );
}
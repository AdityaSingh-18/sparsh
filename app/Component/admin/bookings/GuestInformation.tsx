"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  ChevronDown,
  Eye,
  FileText,
  UploadCloud,
  X,
} from "lucide-react";

type GuestInformationProps = {
  guestName: string;
  setGuestName: (value: string) => void;
  email: string;
  setEmail: (value: string) => void;
  phoneCode: string;
  setPhoneCode: (value: string) => void;
  phoneNumber: string;
  setPhoneNumber: (value: string) => void;
  address: string;
  setAddress: (value: string) => void;
  idProofType: string;
  setIdProofType: (value: string) => void;
  idProofNumber: string;
  setIdProofNumber: (value: string) => void;
  idFileName: string;
  handleFileChange: (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => void;
  previewUrl?: string;
  previewMimeType?: string;
  onClearFile?: () => void;
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#b89565] focus:bg-white focus:ring-2 focus:ring-[#b89565]/10";

export default function GuestInformation({
  guestName,
  setGuestName,
  email,
  setEmail,
  phoneCode,
  setPhoneCode,
  phoneNumber,
  setPhoneNumber,
  address,
  setAddress,
  idProofType,
  setIdProofType,
  idProofNumber,
  setIdProofNumber,
  idFileName,
  handleFileChange,
  previewUrl,
  previewMimeType,
  onClearFile,
}: GuestInformationProps) {
  const [isPreviewOpen, setIsPreviewOpen] =
    useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isPreviewOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsPreviewOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isPreviewOpen]);

  const canPreview = Boolean(previewUrl);
  const isPdf =
    previewMimeType === "application/pdf";

  return (
    <>
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm mb-6">
        <div className="border-b border-gray-100 bg-gradient-to-r from-[#f5f8f6] to-white px-6 py-5 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b89565]">
            Step 1
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#0F2C23]">
            Guest and identity details
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Add the primary guest's contact information
            and an optional identity document.
          </p>
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                Primary guest name{" "}
                <span className="text-red-500">*</span>
              </label>
              <input
                required
                type="text"
                value={guestName}
                onChange={(event) =>
                  setGuestName(
                    event.target.value,
                  )
                }
                placeholder="Enter the guest's full name"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                Email address{" "}
                <span className="text-red-500">*</span>
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="guest@example.com"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                Contact number{" "}
                <span className="text-red-500">*</span>
              </label>

              <div className="flex">
                <select
                  value={phoneCode}
                  onChange={(event) =>
                    setPhoneCode(
                      event.target.value,
                    )
                  }
                  className="rounded-l-xl border border-r-0 border-gray-200 bg-gray-50 px-3 py-3 text-sm text-gray-700 outline-none focus:border-[#b89565]"
                  aria-label="Phone country code"
                >
                  <option value="+91">+91</option>
                  <option value="+1">+1</option>
                  <option value="+44">+44</option>
                </select>

                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]{10}"
                  maxLength={10}
                  value={phoneNumber}
                  onChange={(event) =>
                    setPhoneNumber(
                      event.target.value
                        .replace(/\D/g, "")
                        .slice(0, 10),
                    )
                  }
                  placeholder="Enter phone number"
                  className="w-full rounded-r-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-[#b89565] focus:bg-white focus:ring-2 focus:ring-[#b89565]/10"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-700">
              Guest address
            </label>
            <textarea
              value={address}
              onChange={(event) =>
                setAddress(event.target.value)
              }
              rows={2}
              placeholder="Enter the complete residential address"
              className={`${inputClass} resize-none`}
            />
          </div>

          <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/70 p-5">
            <div className="mb-4">
              <h3 className="font-semibold text-[#0F2C23]">
                Identity verification
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                JPG, PNG, WEBP or PDF up to 5 MB.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Document type
                </label>

                <div className="relative">
                  <select
                    value={idProofType}
                    onChange={(event) =>
                      setIdProofType(
                        event.target.value,
                      )
                    }
                    className={`${inputClass} appearance-none pr-10`}
                  >
                    <option value="">
                      Select document type
                    </option>
                    <option value="Aadhaar Card">
                      Aadhaar Card
                    </option>
                    <option value="Passport">
                      Passport
                    </option>
                    <option value="Driving License">
                      Driving License
                    </option>
                    <option value="Voter ID">
                      Voter ID
                    </option>
                  </select>

                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Document number
                </label>
                <input
                  type="text"
                  value={idProofNumber}
                  onChange={(event) =>
                    setIdProofNumber(
                      event.target.value,
                    )
                  }
                  placeholder="Enter the document number"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Identity document
                </label>

                <input
                  type="file"
                  id="booking-id-upload"
                  className="hidden"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={handleFileChange}
                />

                {idFileName ? (
                  <div className="flex min-h-[48px] items-center gap-2 rounded-xl border border-gray-200 bg-white px-3">
                    <FileText
                      size={18}
                      className="shrink-0 text-[#b89565]"
                    />

                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-gray-700">
                      {idFileName}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        canPreview &&
                        setIsPreviewOpen(true)
                      }
                      disabled={!canPreview}
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                      title="Preview document"
                      aria-label="Preview document"
                    >
                      <Eye size={17} />
                    </button>

                    {onClearFile && (
                      <button
                        type="button"
                        onClick={onClearFile}
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                        title="Remove document"
                        aria-label="Remove document"
                      >
                        <X size={17} />
                      </button>
                    )}
                  </div>
                ) : (
                  <label
                    htmlFor="booking-id-upload"
                    className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-white px-4 text-sm font-medium text-gray-500 transition hover:border-[#b89565] hover:bg-[#fffaf4] hover:text-[#8c6b3f]"
                  >
                    <UploadCloud size={18} />
                    Choose document
                  </label>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {isPreviewOpen && previewUrl && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Identity document preview"
        >
          <div className="flex max-h-[95vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div className="min-w-0">
                <h3 className="font-bold text-[#0F2C23]">
                  Identity document preview
                </h3>
                <p className="truncate text-sm text-gray-500">
                  {idFileName}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setIsPreviewOpen(false)
                }
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F2C23] text-white"
                aria-label="Close preview"
              >
                <X size={18} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-auto bg-gray-100 p-4">
              {isPdf ? (
                <iframe
                  src={previewUrl}
                  title="Identity document"
                  className="h-[72vh] w-full rounded-xl bg-white"
                />
              ) : (
                <img
                  src={previewUrl}
                  alt="Identity document preview"
                  className="mx-auto max-h-[72vh] max-w-full rounded-xl object-contain shadow-sm"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
"use client";

import { useEffect, useState } from "react";
import {
  ChevronDown,
  Eye,
  FileText,
  Mail,
  MapPin,
  Phone,
  UploadCloud,
  User,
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

const emailRegex = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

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
  const [isEmailTouched, setIsEmailTouched] =
    useState(false);

  useEffect(() => {
    if (!isPreviewOpen) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleEscape = (
      event: KeyboardEvent,
    ) => {
      if (event.key === "Escape") {
        setIsPreviewOpen(false);
      }
    };

    window.addEventListener(
      "keydown",
      handleEscape,
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      window.removeEventListener(
        "keydown",
        handleEscape,
      );
    };
  }, [isPreviewOpen]);

  const normalizedEmail = email.trim();

  const isEmailInvalid =
    normalizedEmail.length > 0 &&
    !emailRegex.test(normalizedEmail);

  const showEmailError =
    isEmailTouched && isEmailInvalid;

  const canPreview = Boolean(previewUrl);

  const isPdf =
    previewMimeType === "application/pdf";

  return (
    <>
      <section className="mb-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 bg-gradient-to-r from-[#f5f8f6] to-white px-6 py-5 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b89565]">
            Step 1
          </p>

          <h2 className="mt-1 text-xl font-bold text-[#0F2C23]">
            Guest and identity details
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Add the primary guest&apos;s contact information and an optional identity document.
          </p>
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="booking-guest-name"
                className="mb-1.5 block text-sm font-semibold text-gray-700"
              >
                Primary guest name{" "}
                <span className="text-red-500">
                  *
                </span>
              </label>

              <div className="relative">
                <User
                  size={17}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="booking-guest-name"
                  required
                  type="text"
                  value={guestName}
                  onChange={(event) =>
                    setGuestName(
                      event.target.value,
                    )
                  }
                  placeholder="Enter the guest's full name"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="booking-guest-email"
                className="mb-1.5 block text-sm font-semibold text-gray-700"
              >
                Email address{" "}
                <span className="text-red-500">
                  *
                </span>
              </label>

              <div className="relative">
                <Mail
                  size={17}
                  className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${
                    showEmailError
                      ? "text-red-400"
                      : "text-gray-400"
                  }`}
                />

                <input
                  id="booking-guest-email"
                  required
                  type="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  onBlur={() =>
                    setIsEmailTouched(true)
                  }
                  pattern="[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+"
                  placeholder="guest@example.com"
                  aria-invalid={showEmailError}
                  aria-describedby={
                    showEmailError
                      ? "booking-email-error"
                      : undefined
                  }
                  className={`${inputClass} pl-10 ${
                    showEmailError
                      ? "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-red-100"
                      : ""
                  }`}
                />
              </div>

              {showEmailError && (
                <p
                  id="booking-email-error"
                  className="mt-1.5 text-xs font-medium text-red-500"
                >
                  Enter a valid email address, for example guest@example.com.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="booking-phone-number"
                className="mb-1.5 block text-sm font-semibold text-gray-700"
              >
                Contact{" "}
                <span className="text-red-500">
                  *
                </span>
              </label>

              <div className="flex">
                <select
                  value={phoneCode}
                  onChange={(event) =>
                    setPhoneCode(
                      event.target.value,
                    )
                  }
                  className="rounded-l-xl border border-r-0 border-gray-200 bg-gray-50 px-3 py-3 text-sm text-gray-700 outline-none transition focus:border-[#b89565] focus:bg-white focus:ring-2 focus:ring-[#b89565]/10"
                  aria-label="Phone country code"
                >
                  <option value="+91">
                    +91
                  </option>

                  <option value="+1">
                    +1
                  </option>

                  <option value="+44">
                    +44
                  </option>
                </select>

                <div className="relative min-w-0 flex-1">
                  <Phone
                    size={17}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="booking-phone-number"
                    required
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    minLength={10}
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
                    className={`${inputClass} rounded-l-none pl-10`}
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="booking-guest-address"
              className="mb-1.5 block text-sm font-semibold text-gray-700"
            >
              Guest address
            </label>

            <div className="relative">
              <MapPin
                size={17}
                className="pointer-events-none absolute left-3 top-3.5 text-gray-400"
              />

              <textarea
                id="booking-guest-address"
                value={address}
                onChange={(event) =>
                  setAddress(
                    event.target.value,
                  )
                }
                rows={2}
                placeholder="Enter the complete residential address"
                className={`${inputClass} resize-none pl-10`}
              />
            </div>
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
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setIsPreviewOpen(false);
            }
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Identity document preview"
        >
          <div className="flex h-[90vh] max-h-[900px] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#b89565]">
                  Document Preview
                </p>

                <h2 className="mt-0.5 truncate font-serif text-xl font-bold text-[#0F2C23]">
                  {idFileName ||
                    "Identity document"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setIsPreviewOpen(false)
                }
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034]"
                aria-label="Close identity document preview"
              >
                <X size={17} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-hidden bg-[#f4f6f5] pb-6">
              <div className="relative h-full w-full overflow-hidden rounded-xl">
                {isPdf ? (
                  <iframe
                    src={previewUrl}
                    title="Identity document PDF preview"
                    className="h-full w-full border-0 bg-white"
                  />
                ) : (
                  <img
                    src={previewUrl}
                    alt={
                      idFileName ||
                      "Identity document preview"
                    }
                    className="h-full w-full object-contain"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
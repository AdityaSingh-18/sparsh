"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  IndianRupee,
  Loader2,
  Save,
  Upload,
  User,
  X,
} from "lucide-react";
import { showToast } from "../../ui/Toast";

type EditEmployeeModalProps = {
  isOpen: boolean;
  employeeId: number | null;
  onClose: () => void;
  onSaved: () => void;
};

type EmployeePhotoUploadResponse = {
  success?: boolean;
  url?: string;
  error?: string;
  message?: string;
};

const getToday = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const formatPickerDate = (value: string) => {
  if (!value) return "Select date";

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) {
    return "Select date";
  }

  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const parseDate = (value: string) => {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) {
    return null;
  }

  return new Date(year, month - 1, day);
};

const toDateValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const MONTH_OPTIONS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const MIN_EMPLOYEE_YEAR = 1950;

const isSameDate = (first: Date, second: Date) =>
  first.getFullYear() === second.getFullYear() &&
  first.getMonth() === second.getMonth() &&
  first.getDate() === second.getDate();

type EmployeeDatePickerProps = {
  value: string;
  max: string;
  onChange: (value: string) => void;
  ariaLabel: string;
};

function EmployeeDatePicker({
  value,
  max,
  onChange,
  ariaLabel,
}: EmployeeDatePickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedDate = parseDate(value);
  const fallbackDate = parseDate(max) || new Date();

  const [isOpen, setIsOpen] = useState(false);

  const [viewDate, setViewDate] = useState(
    selectedDate
      ? new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
      : new Date(fallbackDate.getFullYear(), fallbackDate.getMonth(), 1),
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!selectedDate) return;

    setViewDate(
      new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
    );
  }, [value]);

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(
      viewDate.getFullYear(),
      viewDate.getMonth(),
      1,
    );

    const gridStart = new Date(firstDayOfMonth);

    const mondayBasedOffset = (firstDayOfMonth.getDay() + 6) % 7;

    gridStart.setDate(gridStart.getDate() - mondayBasedOffset);

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(gridStart);

      date.setDate(gridStart.getDate() + index);

      return date;
    });
  }, [viewDate]);

  const maxDate = parseDate(max);

  const yearOptions = useMemo(() => {
    const maximumYear = maxDate?.getFullYear() || new Date().getFullYear();

    return Array.from(
      {
        length: maximumYear - MIN_EMPLOYEE_YEAR + 1,
      },
      (_, index) => maximumYear - index,
    );
  }, [max]);

  const isDisabled = (date: Date) => {
    if (!maxDate) return false;

    const normalized = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    );

    return normalized > maxDate;
  };

  const setCalendarMonth = (year: number, month: number) => {
    let nextYear = year;
    let nextMonth = month;

    if (
      maxDate &&
      (nextYear > maxDate.getFullYear() ||
        (nextYear === maxDate.getFullYear() && nextMonth > maxDate.getMonth()))
    ) {
      nextYear = maxDate.getFullYear();
      nextMonth = maxDate.getMonth();
    }

    setViewDate(new Date(nextYear, nextMonth, 1));
  };

  const changeMonth = (offset: number) => {
    const candidate = new Date(
      viewDate.getFullYear(),
      viewDate.getMonth() + offset,
      1,
    );

    setCalendarMonth(candidate.getFullYear(), candidate.getMonth());
  };

  const handleMonthChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setCalendarMonth(viewDate.getFullYear(), Number(event.target.value));
  };

  const handleYearChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setCalendarMonth(Number(event.target.value), viewDate.getMonth());
  };

  const nextMonthDisabled = Boolean(
    maxDate &&
    viewDate.getFullYear() === maxDate.getFullYear() &&
    viewDate.getMonth() >= maxDate.getMonth(),
  );

  return (
    <div ref={containerRef} className="relative min-w-0">
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className={`flex w-full min-w-0 items-center gap-3 rounded-xl border bg-white px-4 py-3 text-left text-sm transition-colors ${
          isOpen
            ? "border-[#b89565] ring-2 ring-[#b89565]/15"
            : "border-gray-200 hover:border-[#b89565]"
        }`}
        aria-expanded={isOpen}
        aria-label={ariaLabel}
      >
        <CalendarDays size={17} className="shrink-0 text-[#b89565]" />

        <span className="min-w-0 flex-1 truncate font-medium text-gray-700">
          {formatPickerDate(value)}
        </span>

        <ChevronDown
          size={15}
          className={`shrink-0 text-gray-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full z-[140] mt-2 w-[290px] max-w-[calc(100vw-2rem)] rounded-2xl border border-gray-100 bg-white p-4 shadow-2xl">
          <div className="mb-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-[#0F2C23]"
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>

            <select
              value={viewDate.getMonth()}
              onChange={handleMonthChange}
              className="min-w-0 flex-1 cursor-pointer rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs font-semibold text-[#0F2C23] outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
              aria-label="Select month"
            >
              {MONTH_OPTIONS.map((month, index) => {
                const disabled = Boolean(
                  maxDate &&
                  viewDate.getFullYear() === maxDate.getFullYear() &&
                  index > maxDate.getMonth(),
                );

                return (
                  <option key={month} value={index} disabled={disabled}>
                    {month}
                  </option>
                );
              })}
            </select>

            <select
              value={viewDate.getFullYear()}
              onChange={handleYearChange}
              className="w-[92px] shrink-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs font-semibold text-[#0F2C23] outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
              aria-label="Select year"
            >
              {yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => changeMonth(1)}
              disabled={nextMonthDisabled}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-[#0F2C23] disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="mb-2 grid grid-cols-7 text-center">
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
              <span
                key={day}
                className="py-1 text-[10px] font-bold uppercase text-gray-400"
              >
                {day}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((date) => {
              const dateValue = toDateValue(date);

              const selected = selectedDate
                ? isSameDate(date, selectedDate)
                : false;

              const outsideMonth = date.getMonth() !== viewDate.getMonth();

              const disabled = isDisabled(date);

              return (
                <button
                  key={dateValue}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onChange(dateValue);
                    setIsOpen(false);
                  }}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
                    selected
                      ? "bg-[#0F2C23] text-white shadow-sm"
                      : outsideMonth
                        ? "text-gray-300 hover:bg-gray-50"
                        : "text-gray-700 hover:bg-[#f8f3eb] hover:text-[#0F2C23]"
                  } disabled:cursor-not-allowed disabled:text-gray-200 disabled:hover:bg-transparent`}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-end border-t border-gray-100 pt-3">
            <button
              type="button"
              onClick={() => {
                const todayValue = getToday();
                const nextValue = todayValue > max ? max : todayValue;

                if (!isDisabled(parseDate(nextValue) || new Date())) {
                  onChange(nextValue);
                }

                setIsOpen(false);
              }}
              className="text-xs font-bold text-[#0F2C23] transition-colors hover:text-[#b89565]"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const emptyForm = {
  fullName: "",
  email: "",
  dob: "",
  phoneNumber: "",
  gender: "",
  emergencyContact: "",
  maritalStatus: "",
  address: "",
  permanentAddress: "",
  department: "",
  designation: "",
  employmentType: "",
  shift: "",
  reportingTo: "",
  joiningDate: "",
  notes: "",
  monthlySalary: "",
};

export default function EditEmployeeModal({
  isOpen,
  employeeId,
  onClose,
  onSaved,
}: EditEmployeeModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState(emptyForm);
  const [employeeCode, setEmployeeCode] = useState("");
  const [profilePhoto, setProfilePhoto] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isFetching, setIsFetching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/15";

  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  useEffect(() => {
    if (!isOpen || !employeeId) return;

    const fetchEmployee = async () => {
      setIsFetching(true);
      setErrorMessage("");
      setPhotoFile(null);
      setPhotoPreview(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      try {
        const response = await fetch(`/api/staff/${employeeId}`, {
          cache: "no-store",
        });

        const responseText = await response.text();
        let result: any;

        try {
          result = JSON.parse(responseText);
        } catch {
          throw new Error("Employee API returned HTML instead of JSON.");
        }

        if (!response.ok || !result.success) {
          throw new Error(result.error || "Failed to fetch employee.");
        }

        const employee = result.employee;

        setEmployeeCode(employee.employeeCode || "");
        setProfilePhoto(employee.profilePhoto || "");
        setFormData({
          fullName: employee.fullName || "",
          email: employee.email || "",
          dob: employee.dob || "",
          phoneNumber: employee.phoneNumber || "",
          gender: employee.gender || "",
          emergencyContact: employee.emergencyContact || "",
          maritalStatus: employee.maritalStatus || "",
          address: employee.address || "",
          permanentAddress: employee.permanentAddress || "",
          department: employee.department || "",
          designation: employee.designation || "",
          employmentType: employee.employmentType || "",
          shift: employee.shift || "",
          reportingTo: employee.reportingTo || "",
          joiningDate: employee.joiningDate || "",
          notes: employee.notes || "",
          monthlySalary: String(employee.monthlySalary || ""),
        });
      } catch (error) {
        console.error("Edit employee fetch error:", error);
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to fetch employee.",
        );
      } finally {
        setIsFetching(false);
      }
    };

    fetchEmployee();
  }, [isOpen, employeeId]);

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;

    let nextValue = value;

    if (name === "phoneNumber" || name === "emergencyContact") {
      nextValue = value.replace(/\D/g, "").slice(0, 10);
    }

    setFormData((previous) => ({
      ...previous,
      [name]: nextValue,
    }));
  };

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      showToast("Only JPG, JPEG, PNG and WEBP images are allowed", "error");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast("Profile image must be below 5 MB", "error");
      event.target.value = "";
      return;
    }

    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }

    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleClose = () => {
    if (isSaving) return;

    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }

    setFormData(emptyForm);
    setEmployeeCode("");
    setProfilePhoto("");
    setPhotoFile(null);
    setPhotoPreview(null);
    setErrorMessage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    onClose();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!employeeId) return;

    if (
      !formData.fullName ||
      !formData.email ||
      !formData.dob ||
      !formData.phoneNumber ||
      !formData.gender ||
      !formData.address ||
      !formData.department ||
      !formData.designation ||
      !formData.employmentType ||
      !formData.shift ||
      !formData.joiningDate ||
      !formData.monthlySalary
    ) {
      showToast("Please fill all required fields", "error");
      return;
    }

    setIsSaving(true);

    try {
      let updatedProfilePhoto = profilePhoto;

      if (photoFile) {
        const uploadData = new FormData();

        uploadData.append("file", photoFile);

        /*
         * action=edit makes the upload
         * endpoint check staff:edit
         * instead of staff:add.
         */
        const uploadResponse = await fetch("/api/staff/upload?action=edit", {
          method: "POST",
          body: uploadData,
        });

        const uploadResponseText = await uploadResponse.text();

        let uploadResult: EmployeePhotoUploadResponse;

        try {
          uploadResult = JSON.parse(
            uploadResponseText,
          ) as EmployeePhotoUploadResponse;
        } catch {
          throw new Error(
            "Employee photo upload API returned HTML instead of JSON.",
          );
        }

        if (!uploadResponse.ok || !uploadResult.success || !uploadResult.url) {
          throw new Error(
            uploadResult.error ||
              uploadResult.message ||
              "Failed to upload employee photo.",
          );
        }

        updatedProfilePhoto = uploadResult.url;
      }

      const response = await fetch(`/api/staff/${employeeId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          profilePhoto: updatedProfilePhoto,
        }),
      });

      const responseText = await response.text();

      let result: any;

      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error("Employee update API returned HTML instead of JSON.");
      }

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to update employee.");
      }

      setProfilePhoto(updatedProfilePhoto);

      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }

      setPhotoFile(null);
      setPhotoPreview(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      showToast("Employee updated successfully");

      onSaved();
    } catch (error) {
      console.error("Edit employee error:", error);

      showToast(
        error instanceof Error ? error.message : "Failed to update employee",
        "error",
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        <div className="px-5 sm:px-7 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 bg-white">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Staff Management
            </p>

            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#0F2C23] truncate mt-0.5">
              Edit Employee
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isSaving}
            className="w-9 h-9 rounded-full bg-[#0F2C23] text-white flex items-center justify-center shrink-0 hover:bg-[#1a4034] disabled:opacity-50"
            aria-label="Close edit employee modal"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {isFetching ? (
          <div className="min-h-[420px] bg-[#f8faf9] flex flex-col items-center justify-center gap-4">
            <Loader2 size={38} className="animate-spin text-[#0F2C23]" />
            <p className="text-sm font-medium text-gray-500">
              Loading employee information...
            </p>
          </div>
        ) : errorMessage ? (
          <div className="min-h-[360px] bg-[#f8faf9] flex flex-col items-center justify-center px-5 py-12 text-center">
            <div className="w-14 h-14 rounded-full bg-red-50 text-red-500 flex items-center justify-center mb-4">
              <User size={24} />
            </div>
            <h3 className="text-lg font-bold text-[#0F2C23]">
              Employee could not be loaded
            </h3>
            <p className="text-sm text-gray-500 mt-2">{errorMessage}</p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="overflow-y-auto custom-scrollbar bg-[#f8faf9]"
          >
            <div className="p-4 sm:p-6 lg:p-7 space-y-5">
              <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 shadow-sm sm:p-7">
                <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[35px] border-white/5" />
                <div className="pointer-events-none absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-[#b89565]/10" />

                <div className="relative z-10 flex items-center gap-4 sm:gap-5">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white/15 bg-white/10 shadow-lg sm:h-20 sm:w-20">
                    {photoPreview || profilePhoto ? (
                      <img
                        src={photoPreview || profilePhoto}
                        alt={formData.fullName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User size={28} className="text-[#d6bd93]" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#d6bd93]">
                      {employeeCode || "Employee"}
                    </p>

                    <h3 className="truncate font-serif text-2xl font-bold text-white sm:text-3xl">
                      {formData.fullName || "Employee Record"}
                    </h3>

                    <p className="mt-1.5 text-sm text-white/60">
                      Update employee information and job details.
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl bg-[#f8f3eb] text-[#b89565] flex items-center justify-center">
                    <User size={19} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#0F2C23]">
                      Personal Information
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Update identity and contact details.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Phone <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      placeholder="Enter 10 digit phone number"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Date of Birth <span className="text-red-500">*</span>
                    </label>
                    <EmployeeDatePicker
                      value={formData.dob}
                      max={getToday()}
                      onChange={(value) =>
                        setFormData((previous) => ({
                          ...previous,
                          dob: value,
                        }))
                      }
                      ariaLabel="Select employee date of birth"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Gender <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Marital Status
                    </label>
                    <select
                      name="maritalStatus"
                      value={formData.maritalStatus}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="">Select status</option>
                      <option value="Single">Single</option>
                      <option value="Married">Married</option>
                    </select>
                  </div>

                  <div className="lg:col-span-3">
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Emergency Contact
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      name="emergencyContact"
                      value={formData.emergencyContact}
                      onChange={handleChange}
                      placeholder="Enter 10 digit emergency contact"
                      className={inputClass}
                    />
                  </div>

                  <div className="lg:col-span-3">
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Profile Photo
                    </label>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isSaving}
                      className="w-full max-w-[210px] h-[210px] rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 overflow-hidden flex flex-col items-center justify-center hover:border-[#b89565] hover:bg-[#fcfaf7] transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {photoPreview || profilePhoto ? (
                        <img
                          src={photoPreview || profilePhoto}
                          alt="Employee preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <>
                          <Upload size={25} className="text-gray-400" />
                          <span className="text-sm font-semibold text-gray-700 mt-3">
                            Upload photo
                          </span>
                          <span className="text-xs text-gray-400 mt-1">
                            JPG, JPEG, PNG or WEBP, max 5 MB
                          </span>
                        </>
                      )}
                    </button>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />

                    {(photoPreview || profilePhoto) && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isSaving}
                        className="mt-2 text-xs font-semibold text-[#b89565] hover:text-[#0F2C23] disabled:opacity-50"
                      >
                        Change profile photo
                      </button>
                    )}
                  </div>

                  <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="text-sm font-semibold text-gray-700 mb-2 block">
                        Current Address <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        required
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        rows={3}
                        className={`${inputClass} resize-none`}
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-gray-700 mb-2 block">
                        Permanent Address
                      </label>
                      <textarea
                        name="permanentAddress"
                        value={formData.permanentAddress}
                        onChange={handleChange}
                        rows={3}
                        className={`${inputClass} resize-none`}
                      />
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl bg-[#E6F0ED] text-[#0F2C23] flex items-center justify-center">
                    <BriefcaseBusiness size={19} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#0F2C23]">
                      Job Information
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Update role and compensation details.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Department <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Designation <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      name="designation"
                      value={formData.designation}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Employment Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      name="employmentType"
                      value={formData.employmentType}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="">Select type</option>
                      <option value="Full Time">Full Time</option>
                      <option value="Part Time">Part Time</option>
                      <option value="Contract">Contract</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Shift <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      name="shift"
                      value={formData.shift}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="">Select shift</option>
                      <option value="Morning Shift">Morning Shift</option>
                      <option value="Evening Shift">Evening Shift</option>
                      <option value="Night Shift">Night Shift</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Reporting To
                    </label>
                    <input
                      name="reportingTo"
                      value={formData.reportingTo}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Joining Date <span className="text-red-500">*</span>
                    </label>
                    <EmployeeDatePicker
                      value={formData.joiningDate}
                      max={getToday()}
                      onChange={(value) =>
                        setFormData((previous) => ({
                          ...previous,
                          joiningDate: value,
                        }))
                      }
                      ariaLabel="Select employee joining date"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Monthly Salary <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <IndianRupee
                        size={15}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        name="monthlySalary"
                        value={formData.monthlySalary}
                        onChange={handleChange}
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <FileText size={18} className="text-[#b89565]" />
                  <h3 className="text-base font-bold text-[#0F2C23]">
                    Additional Notes
                  </h3>
                </div>

                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows={3}
                  className={`${inputClass} resize-none`}
                />
              </section>
            </div>

            <div className="px-5 sm:px-7 py-4 border-t border-gray-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 bg-white sticky bottom-0">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSaving}
                className="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-gray-200 bg-white font-semibold text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="w-full sm:w-auto min-w-[155px] px-5 py-2.5 rounded-lg bg-[#0F2C23] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#1a4034] shadow-md disabled:opacity-60"
              >
                {isSaving ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
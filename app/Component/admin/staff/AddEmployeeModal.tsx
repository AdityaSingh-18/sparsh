"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BriefcaseBusiness,
  FileText,
  IndianRupee,
  Loader2,
  Save,
  Upload,
  User,
  X,
} from "lucide-react";
import { showToast } from "../../../Component/ui/Toast";

type EmploymentType = "" | "Full Time" | "Part Time" | "Contract";

type AddEmployeeModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
};

type EmployeeFormData = {
  fullName: string;
  email: string;
  dob: string;
  phone: string;
  gender: string;
  emergencyContact: string;
  maritalStatus: string;
  address: string;
  permanentAddress: string;
  department: string;
  designation: string;
  employmentType: EmploymentType;
  shift: string;
  reportingTo: string;
  joiningDate: string;
  notes: string;
  monthlySalary: string;
};

type AddEmployeeResponse = {
  employeeCode?: string;
  message?: string;
  error?: string;
};

const initialFormData: EmployeeFormData = {
  fullName: "",
  email: "",
  dob: "",
  phone: "",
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

export default function AddEmployeeModal({
  isOpen,
  onClose,
  onSaved,
}: AddEmployeeModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState(initialFormData);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/15";

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;
    const fieldName = name as keyof EmployeeFormData;

    setFormData((previous) => ({
      ...previous,
      [fieldName]:
        fieldName === "employmentType"
          ? (value as EmploymentType)
          : value,
    }));
  };

  const handlePhotoChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image.", "error");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showToast("Profile image must be below 2 MB.", "error");
      return;
    }

    if (photoPreview) URL.revokeObjectURL(photoPreview);

    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const resetAndClose = () => {
    if (isSaving) return;

    if (photoPreview) URL.revokeObjectURL(photoPreview);

    setFormData(initialFormData);
    setPhotoFile(null);
    setPhotoPreview(null);
    onClose();
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (
      !formData.fullName ||
      !formData.email ||
      !formData.phone ||
      !formData.department ||
      !formData.designation ||
      !formData.employmentType ||
      !formData.shift ||
      !formData.joiningDate
    ) {
      showToast("Please fill all required fields.", "error");
      return;
    }

    setIsSaving(true);

    try {
      const data = new FormData();

      data.append("full_name", formData.fullName);
      data.append("email", formData.email);
      data.append("dob", formData.dob);
      data.append("phone_number", formData.phone);
      data.append("gender", formData.gender);
      data.append("emergency_contact", formData.emergencyContact);
      data.append("marital_status", formData.maritalStatus);
      data.append("address", formData.address);
      data.append("permanent_address", formData.permanentAddress);
      data.append("department", formData.department);
      data.append("designation", formData.designation);
      data.append("employment_type", formData.employmentType);
      data.append("shift", formData.shift);
      data.append("reporting_to", formData.reportingTo);
      data.append("joining_date", formData.joiningDate);
      data.append("notes", formData.notes);
      data.append("monthly_salary", formData.monthlySalary);

      if (photoFile) {
        data.append("profile_photo", photoFile);
      }

      const response = await fetch("/api/employees", {
        method: "POST",
        body: data,
      });

      const responseText = await response.text();
      let result: AddEmployeeResponse;

      try {
        result = JSON.parse(responseText) as AddEmployeeResponse;
      } catch {
        throw new Error(
          "Employee API returned HTML instead of JSON. Check app/api/employees/route.ts.",
        );
      }

      if (!response.ok) {
        throw new Error(
          result.message ||
            result.error ||
            "Failed to add employee.",
        );
      }

      showToast(
        result.employeeCode
          ? `Employee added successfully. Code: ${result.employeeCode}`
          : "Employee added successfully.",
        "success",
      );

      if (photoPreview) URL.revokeObjectURL(photoPreview);

      setFormData(initialFormData);
      setPhotoFile(null);
      setPhotoPreview(null);
      onSaved();
    } catch (error) {
      console.error("Add employee error:", error);

      showToast(
        error instanceof Error
          ? error.message
          : "Failed to add employee.",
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
        if (event.target === event.currentTarget) resetAndClose();
      }}
    >
      <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        <div className="px-5 sm:px-7 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 bg-white">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Staff Management
            </p>

            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#0F2C23] truncate mt-0.5">
              Add New Employee
            </h2>
          </div>

          <button
            type="button"
            onClick={resetAndClose}
            disabled={isSaving}
            className="w-9 h-9 rounded-full bg-[#0F2C23] text-white flex items-center justify-center shrink-0 hover:bg-[#1a4034] transition-colors disabled:opacity-50"
            aria-label="Close add employee modal"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-y-auto custom-scrollbar bg-[#f8faf9]"
        >
          <div className="p-4 sm:p-6 lg:p-7 space-y-5">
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
                    Basic identity and contact details.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[1fr_210px] gap-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Enter full name"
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
                      placeholder="Enter email"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      name="dob"
                      value={formData.dob}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Gender
                    </label>
                    <select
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

                  <div className="sm:col-span-2">
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Emergency Contact
                    </label>
                    <input
                      name="emergencyContact"
                      value={formData.emergencyContact}
                      onChange={handleChange}
                      placeholder="Enter emergency contact"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Profile Photo
                  </label>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-[210px] rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 overflow-hidden flex flex-col items-center justify-center hover:border-[#b89565] hover:bg-[#fcfaf7] transition-colors"
                  >
                    {photoPreview ? (
                      <img
                        src={photoPreview}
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
                          JPG or PNG, max 2 MB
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
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Current Address
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Enter current address"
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
                    placeholder="Enter permanent address"
                    className={`${inputClass} resize-none`}
                  />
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
                    Role, shift and compensation details.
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
                    placeholder="e.g. Front Office"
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
                    placeholder="e.g. Manager"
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
                    placeholder="Manager name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Joining Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    type="date"
                    name="joiningDate"
                    value={formData.joiningDate}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Monthly Salary
                  </label>

                  <div className="relative">
                    <IndianRupee
                      size={15}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      name="monthlySalary"
                      value={formData.monthlySalary}
                      onChange={handleChange}
                      placeholder="0.00"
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
                placeholder="Enter any relevant notes..."
                className={`${inputClass} resize-none`}
              />
            </section>
          </div>

          <div className="px-5 sm:px-7 py-4 border-t border-gray-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 bg-white sticky bottom-0">
            <button
              type="button"
              onClick={resetAndClose}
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
                  Save Employee
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
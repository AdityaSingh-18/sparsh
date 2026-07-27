"use client";

import React, { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  FileText,
  IndianRupee,
  Loader2,
  Save,
  User,
  X,
} from "lucide-react";
import { showToast } from "../../../Component/ui/Toast";

type EditEmployeeModalProps = {
  isOpen: boolean;
  employeeId: number | null;
  onClose: () => void;
  onSaved: () => void;
};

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
  const [formData, setFormData] = useState(emptyForm);
  const [employeeCode, setEmployeeCode] = useState("");
  const [profilePhoto, setProfilePhoto] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/15";

  useEffect(() => {
    if (!isOpen || !employeeId) return;

    const fetchEmployee = async () => {
      setIsFetching(true);
      setErrorMessage("");

      try {
        const response = await fetch(`/api/staff/${employeeId}`, {
          cache: "no-store",
        });

        const responseText = await response.text();
        let result: any;

        try {
          result = JSON.parse(responseText);
        } catch {
          throw new Error(
            "Employee API returned HTML instead of JSON.",
          );
        }

        if (!response.ok || !result.success) {
          throw new Error(
            result.error || "Failed to fetch employee.",
          );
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
          error instanceof Error
            ? error.message
            : "Failed to fetch employee.",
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

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleClose = () => {
    if (isSaving) return;

    setFormData(emptyForm);
    setEmployeeCode("");
    setProfilePhoto("");
    setErrorMessage("");
    onClose();
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!employeeId) return;

    setIsSaving(true);

    try {
      const response = await fetch(`/api/staff/${employeeId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const responseText = await response.text();
      let result: any;

      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error(
          "Employee update API returned HTML instead of JSON.",
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to update employee.");
      }

      showToast("Employee updated successfully.", "success");
      onSaved();
    } catch (error) {
      console.error("Edit employee error:", error);

      showToast(
        error instanceof Error
          ? error.message
          : "Failed to update employee.",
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
            <Loader2
              size={38}
              className="animate-spin text-[#0F2C23]"
            />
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
            <p className="text-sm text-gray-500 mt-2">
              {errorMessage}
            </p>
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
                    {profilePhoto ? (
                      <img
                        src={profilePhoto}
                        alt={formData.fullName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User
                        size={28}
                        className="text-[#d6bd93]"
                      />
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
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleChange}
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

                  <div className="lg:col-span-3">
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Emergency Contact
                    </label>
                    <input
                      name="emergencyContact"
                      value={formData.emergencyContact}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="text-sm font-semibold text-gray-700 mb-2 block">
                        Current Address
                      </label>
                      <textarea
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
                      Joining Date
                    </label>
                    <input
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
"use client";

import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  CalendarDays,
  Edit2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  User,
  Users,
  X,
} from "lucide-react";

type ViewEmployeeModalProps = {
  isOpen: boolean;
  employeeId: number | null;
  canEdit: boolean;
  onClose: () => void;
  onEdit: (employeeId: number) => void;
};

const formatDate = (value: string | null) => {
  if (!value) return "—";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function ViewEmployeeModal({
  isOpen,
  employeeId,
  canEdit,
  onClose,
  onEdit,
}: ViewEmployeeModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [employee, setEmployee] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!isOpen || !employeeId) return;

    const fetchEmployee = async () => {
      setIsLoading(true);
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
            "Employee details API returned HTML instead of JSON.",
          );
        }

        if (!response.ok || !result.success) {
          throw new Error(
            result.error || "Failed to fetch employee details.",
          );
        }

        setEmployee(result.employee);
      } catch (error) {
        console.error("Employee details error:", error);
        setEmployee(null);
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Failed to fetch employee details.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchEmployee();
  }, [isOpen, employeeId]);

  if (!isOpen) return null;

  const personalRows = employee
    ? [
        { label: "Email", value: employee.email, icon: Mail },
        { label: "Phone", value: employee.phoneNumber, icon: Phone },
        ...(employee.dob
          ? [
              {
                label: "Date of Birth",
                value: formatDate(employee.dob),
                icon: CalendarDays,
              },
            ]
          : []),
        ...(employee.gender
          ? [{ label: "Gender", value: employee.gender, icon: User }]
          : []),
        ...(employee.maritalStatus
          ? [
              {
                label: "Marital Status",
                value: employee.maritalStatus,
                icon: Users,
              },
            ]
          : []),
        ...(employee.emergencyContact
          ? [
              {
                label: "Emergency Contact",
                value: employee.emergencyContact,
                icon: Phone,
              },
            ]
          : []),
      ]
    : [];

  const jobRows = employee
    ? [
        {
          label: "Department",
          value: employee.department,
          icon: BriefcaseBusiness,
        },
        {
          label: "Designation",
          value: employee.designation,
          icon: User,
        },
        {
          label: "Employment Type",
          value: employee.employmentType,
          icon: BriefcaseBusiness,
        },
        { label: "Shift", value: employee.shift, icon: CalendarDays },
        ...(employee.reportingTo
          ? [
              {
                label: "Reporting To",
                value: employee.reportingTo,
                icon: Users,
              },
            ]
          : []),
        ...(employee.joiningDate
          ? [
              {
                label: "Joining Date",
                value: formatDate(employee.joiningDate),
                icon: CalendarDays,
              },
            ]
          : []),
      ]
    : [];

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-5 sm:px-7 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 bg-white">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Staff Overview
            </p>

            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#0F2C23] truncate mt-0.5">
              Employee Details
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#0F2C23] text-white flex items-center justify-center shrink-0 hover:bg-[#1a4034]"
            aria-label="Close employee details"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <div className="overflow-y-auto custom-scrollbar bg-[#f8faf9]">
          {isLoading ? (
            <div className="min-h-[420px] flex flex-col items-center justify-center gap-4">
              <Loader2
                size={38}
                className="animate-spin text-[#0F2C23]"
              />
              <p className="text-sm font-medium text-gray-500">
                Loading employee details...
              </p>
            </div>
          ) : errorMessage ? (
            <div className="min-h-[360px] flex flex-col items-center justify-center px-5 py-12 text-center">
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
          ) : employee ? (
            <div className="p-4 sm:p-6 lg:p-7 space-y-5">
              <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 shadow-sm sm:p-7">
                <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[35px] border-white/5" />
                <div className="pointer-events-none absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-[#b89565]/10" />

                <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white/15 bg-white/10 shadow-lg sm:h-20 sm:w-20">
                      {employee.profilePhoto ? (
                        <img
                          src={employee.profilePhoto}
                          alt={employee.fullName}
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
                        Employee Profile
                      </p>

                      <h3 className="truncate font-serif text-2xl font-bold text-white sm:text-3xl">
                        {employee.fullName}
                      </h3>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-white/60">
                        <span>{employee.employeeCode}</span>
                        <span className="text-white/25">•</span>
                        <span>{employee.designation}</span>
                      </div>
                    </div>
                  </div>

                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => onEdit(employee.id)}
                      className="inline-flex self-start items-center gap-2 rounded-lg border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/20 sm:self-auto"
                    >
                      <Edit2 size={16} />
                      Edit Employee
                    </button>
                  )}
                </div>
              </section>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {[
                  {
                    label: "Department",
                    value: employee.department || "—",
                  },
                  {
                    label: "Employment",
                    value: employee.employmentType || "—",
                  },
                  {
                    label: "Shift",
                    value: employee.shift || "—",
                  },
                  {
                    label: "Monthly Salary",
                    value: `₹ ${Number(
                      employee.monthlySalary || 0,
                    ).toLocaleString("en-IN")}`,
                  },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5 shadow-sm min-w-0"
                  >
                    <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      {card.label}
                    </p>
                    <p className="text-base sm:text-lg font-bold text-[#0F2C23] mt-1.5 break-words">
                      {card.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols gap-5">
                <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
                  <h3 className="text-base font-bold text-[#0F2C23] mb-4">
                    Personal Information
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                    {personalRows.map(({ label, value, icon: Icon }) => (
                      <div
                        key={label}
                        className="flex items-start justify-between gap-4 py-3.5 border-b border-gray-100 min-w-0"
                      >
                        <span className="text-sm text-gray-500 flex items-center gap-2 shrink-0">
                          <Icon size={15} className="text-gray-400" />
                          {label}
                        </span>
                        <span className="text-sm font-semibold text-gray-800 text-right min-w-0 break-words">
                          {value || "—"}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
                  <h3 className="text-base font-bold text-[#0F2C23] mb-4">
                    Job Information
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                    {jobRows.map(({ label, value, icon: Icon }) => (
                      <div
                        key={label}
                        className="flex items-start justify-between gap-4 py-3.5 border-b border-gray-100 min-w-0"
                      >
                        <span className="text-sm text-gray-500 flex items-center gap-2 shrink-0">
                          <Icon size={15} className="text-gray-400" />
                          {label}
                        </span>
                        <span className="text-sm font-semibold text-gray-800 text-right min-w-0 break-words">
                          {value || "—"}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {(employee.address ||
                employee.permanentAddress ||
                employee.notes) && (
                <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
                  <h3 className="text-base font-bold text-[#0F2C23] mb-4">
                    Additional Information
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {employee.address && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-2">
                          <MapPin size={14} />
                          Current Address
                        </p>
                        <p className="text-sm leading-6 text-gray-600">
                          {employee.address}
                        </p>
                      </div>
                    )}

                    {employee.permanentAddress && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-2">
                          <MapPin size={14} />
                          Permanent Address
                        </p>
                        <p className="text-sm leading-6 text-gray-600">
                          {employee.permanentAddress}
                        </p>
                      </div>
                    )}

                    {employee.notes && (
                      <div className="md:col-span-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                          Notes
                        </p>
                        <p className="text-sm leading-6 text-gray-600">
                          {employee.notes}
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
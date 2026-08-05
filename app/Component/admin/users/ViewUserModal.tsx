"use client";

import {
  CalendarDays,
  Clock3,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserKey,
  UserRound,
  X,
} from "lucide-react";
import { useEffect } from "react";

import type { PanelUser, PanelUserRole } from "./UsersTable";

type ViewUserModalProps = {
  isOpen: boolean;
  user: PanelUser | null;
  onClose: () => void;
};

const roleLabel: Record<PanelUserRole, string> = {
  manager: "Manager",
  housekeeper: "Housekeeper",
  chef: "Chef",
};

const roleBadgeClass: Record<PanelUserRole, string> = {
  manager: "border-blue-100 bg-blue-50 text-blue-700",
  housekeeper: "border-violet-100 bg-violet-50 text-violet-700",
  chef: "border-amber-100 bg-amber-50 text-amber-700",
};

const avatarClass: Record<PanelUserRole, string> = {
  manager: "border-blue-200 bg-blue-50 text-blue-700",
  housekeeper: "border-violet-200 bg-violet-50 text-violet-700",
  chef: "border-amber-200 bg-amber-50 text-amber-700",
};

const getInitials = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return "U";
  }

  if (words.length === 1) {
    return words[0].slice(0, 1).toUpperCase();
  }

  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
};

const formatDate = (value: string) => {
  if (!value) {
    return "—";
  }

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (value: string | null) => {
  if (!value) {
    return "Never logged in";
  }

  const normalizedValue = value.includes("T") ? value : value.replace(" ", "T");
  const date = new Date(normalizedValue);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export default function ViewUserModal({
  isOpen,
  user,
  onClose,
}: ViewUserModalProps) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !user) {
    return null;
  }

  const details = [
    {
      label: "Phone number",
      value: user.phoneNumber || "—",
      icon: Phone,
    },
    {
      label: "Email address",
      value: user.email || "—",
      icon: Mail,
    },
    {
      label: "Last login",
      value: formatDateTime(user.lastLoginAt),
      icon: Clock3,
    },
    {
      label: "Added on",
      value: formatDate(user.createdAt),
      icon: CalendarDays,
    },
    {
      label: "Curren Password",
      value: user.password || "—",
      icon: UserKey,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Panel user details"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 bg-white px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              User Details
            </p>

            <h2 className="mt-0.5 truncate font-serif text-lg font-bold text-[#0F2C23] sm:text-xl">
              Panel User Profile
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034]"
            aria-label="Close user details"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 overflow-y-auto bg-[#f8faf9]">
          <div className="space-y-5 p-4 sm:space-y-6 sm:p-6 lg:p-7">
            {/* Profile Banner */}
            <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 shadow-sm sm:p-7">
              <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[35px] border-white/5" />

              <div className="pointer-events-none absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-[#b89565]/10" />

              <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
                  <div
                    className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 text-6xl font-extrabold tracking-wide shadow-lg ring-4 ring-white/10 sm:h-24 sm:w-24 ${avatarClass[user.role]}`}
                    aria-hidden="true"
                  >
                    <User size={60} />
                  </div>

                  <div className="min-w-0">
                    <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#d6bd93]">
                      {roleLabel[user.role]}
                    </p>

                    <h3 className="truncate font-serif text-2xl font-bold text-white sm:text-3xl">
                      {user.name}
                    </h3>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${
                          user.isActive
                            ? "border-emerald-300/25 bg-emerald-400/15 text-emerald-100"
                            : "border-red-300/25 bg-red-400/15 text-red-100"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            user.isActive ? "bg-emerald-300" : "bg-red-300"
                          }`}
                        />

                        {user.isActive ? "Active" : "Inactive"}
                      </span>

                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${roleBadgeClass[user.role]}`}
                      >
                        {roleLabel[user.role]}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Account Information */}
            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
                  <UserRound size={18} />
                </div>

                <div className="min-w-0">
                  <h4 className="font-bold text-[#0F2C23]">
                    Account Information
                  </h4>

                  <p className="mt-0.5 text-xs text-gray-400">
                    Contact, activity and account details
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {details.map(({ label, value, icon: Icon }) => (
                    <div
                      key={label}
                      className="rounded-xl border border-gray-100 bg-[#f8faf9] p-4 transition-colors hover:border-[#b89565]/30"
                    >
                      <div className="flex items-center gap-2 text-gray-400">
                        <Icon
                          size={16}
                          className="shrink-0 text-[#b89565]"
                        />

                        <p className="text-[10px] font-bold uppercase tracking-[0.14em]">
                          {label}
                        </p>
                      </div>

                      <p className="mt-2 break-words text-sm font-semibold text-[#334155]">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 justify-end border-t border-gray-100 bg-white px-5 py-4 sm:px-7">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
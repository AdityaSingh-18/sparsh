"use client";

import {
  CalendarDays,
  Clock3,
  Mail,
  Phone,
  ShieldCheck,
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
    return words[0].slice(0, 2).toUpperCase();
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
  ];

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-7">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              User Details
            </p>
            <h2 className="mt-0.5 font-serif text-lg font-bold text-[#0F2C23] sm:text-xl">
              Panel User Profile
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034]"
            aria-label="Close user details"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <div className="bg-[#f8faf9] p-4 sm:p-6">
          <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 shadow-sm sm:p-6">
            <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full border-[28px] border-white/5" />

            <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center">
              <div
                className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 text-2xl font-extrabold tracking-wide shadow-lg ring-4 ring-white/10 ${avatarClass[user.role]}`}
                aria-hidden="true"
              >
                {getInitials(user.name)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate font-serif text-2xl font-bold text-white">
                    {user.name}
                  </h3>

                  <span
                    className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-bold uppercase ${roleBadgeClass[user.role]}`}
                  >
                    {roleLabel[user.role]}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${
                      user.isActive
                        ? "bg-emerald-400/15 text-emerald-200"
                        : "bg-white/10 text-white/60"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        user.isActive ? "bg-emerald-300" : "bg-white/40"
                      }`}
                    />
                    {user.isActive ? "Active" : "Inactive"}
                  </span>

                  <span className="inline-flex items-center gap-2 text-sm text-white/60">
                    <ShieldCheck size={16} />
                    Panel access
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <UserRound size={18} className="text-[#0F2C23]" />
              <h4 className="font-bold text-[#334155]">Account information</h4>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {details.map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="rounded-xl border border-gray-100 bg-[#f8faf9] p-4"
                >
                  <div className="flex items-center gap-2 text-gray-400">
                    <Icon size={16} />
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
          </section>
        </div>

        <div className="flex justify-end border-t border-gray-100 bg-white px-5 py-4 sm:px-7">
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
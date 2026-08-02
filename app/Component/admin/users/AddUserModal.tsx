"use client";

import {
  Eye,
  EyeOff,
  Loader2,
  Save,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import React, { useState } from "react";

import { showToast } from "../../ui/Toast";

type PanelUserRole =
  | "manager"
  | "housekeeper"
  | "chef";

type AddUserModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
};

type FormData = {
  name: string;
  email: string;
  phoneNumber: string;
  role: PanelUserRole;
  password: string;
  isActive: boolean;
};

type AddUserResponse = {
  success?: boolean;
  message?: string;
  error?: string;
};

const initialFormData: FormData = {
  name: "",
  email: "",
  phoneNumber: "",
  role: "manager",
  password: "",
  isActive: true,
};

export default function AddUserModal({
  isOpen,
  onClose,
  onSaved,
}: AddUserModalProps) {
  const [formData, setFormData] =
    useState<FormData>(initialFormData);

  const [isSaving, setIsSaving] =
    useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/15";

  const resetAndClose = () => {
    if (isSaving) return;

    setFormData(initialFormData);
    setShowPassword(false);
    onClose();
  };

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.phoneNumber.trim() ||
      !formData.password
    ) {
      showToast(
        "Please fill all required fields.",
        "error",
      );
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch(
        "/api/users",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...formData,
            name: formData.name.trim(),
            email: formData.email.trim(),
            phoneNumber:
              formData.phoneNumber.trim(),
          }),
        },
      );

      const result =
        (await response.json()) as AddUserResponse;

      if (!response.ok || !result.success) {
        throw new Error(
          result.error ||
            "Failed to add panel user.",
        );
      }

      showToast(
        result.message ||
          "Panel user added successfully.",
        "success",
      );

      setFormData(initialFormData);
      setShowPassword(false);
      onSaved();
    } catch (error) {
      console.error(
        "Add panel user error:",
        error,
      );

      showToast(
        error instanceof Error
          ? error.message
          : "Failed to add panel user.",
        "error",
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          resetAndClose();
        }
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 bg-white px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Access Control
            </p>

            <h2 className="mt-0.5 truncate font-serif text-lg font-bold text-[#0F2C23] sm:text-xl">
              Add Panel User
            </h2>
          </div>

          <button
            type="button"
            onClick={resetAndClose}
            disabled={isSaving}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:opacity-50"
            aria-label="Close add user modal"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-y-auto bg-[#f8faf9]"
        >
          <div className="space-y-5 p-4 sm:p-6 lg:p-7">
            <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 shadow-sm sm:p-6">
              <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full border-[28px] border-white/5" />

              <div className="relative z-10 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#d6bd93]">
                  <ShieldCheck size={25} />
                </div>

                <div>
                  <h3 className="font-serif text-xl font-bold text-white">
                    Create panel access
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-white/60">
                    Managers use shared manager
                    permissions. Chef and housekeeper
                    receive full access to their own panel.
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
                  <User size={19} />
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#0F2C23]">
                    User Information
                  </h3>
                  <p className="mt-0.5 text-xs text-gray-400">
                    Enter login and contact details.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Full Name{" "}
                    <span className="text-red-500">
                      *
                    </span>
                  </label>

                  <input
                    required
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Email{" "}
                    <span className="text-red-500">
                      *
                    </span>
                  </label>

                  <input
                    required
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Phone Number{" "}
                    <span className="text-red-500">
                      *
                    </span>
                  </label>

                  <input
                    required
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Role{" "}
                    <span className="text-red-500">
                      *
                    </span>
                  </label>

                  <select
                    required
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="manager">
                      Manager
                    </option>
                    <option value="housekeeper">
                      Housekeeper
                    </option>
                    <option value="chef">
                      Chef
                    </option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Password{" "}
                    <span className="text-red-500">
                      *
                    </span>
                  </label>

                  <div className="relative">
                    <input
                      required
                      type={
                        showPassword
                          ? "text"
                          : "password"
                      }
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      minLength={8}
                      autoComplete="new-password"
                      placeholder="Minimum 8 characters"
                      className={`${inputClass} pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(
                          (previous) => !previous,
                        )
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-[#0F2C23]"
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  <p className="mt-2 text-xs text-gray-400">
                    The user will use this password
                    when logging in.
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between gap-4 rounded-xl border border-gray-100 bg-[#f8faf9] p-4">
                    <div>
                      <p className="text-sm font-bold text-[#334155]">
                        Active account
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        Inactive users cannot log in.
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={formData.isActive}
                      onClick={() =>
                        setFormData((previous) => ({
                          ...previous,
                          isActive:
                            !previous.isActive,
                        }))
                      }
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        formData.isActive
                          ? "bg-[#0F2C23]"
                          : "bg-gray-200"
                      }`}
                    >
                      <span
                        className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                          formData.isActive
                            ? "translate-x-[22px]"
                            : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="sticky bottom-0 flex items-center justify-end gap-3 border-t border-gray-100 bg-white px-5 py-4 sm:px-7">
            <button
              type="button"
              onClick={resetAndClose}
              disabled={isSaving}
              className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <Loader2
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <Save size={17} />
              )}

              {isSaving
                ? "Adding..."
                : "Add User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

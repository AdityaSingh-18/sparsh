"use client";

import {
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Save,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import React, { useEffect, useState } from "react";

import { showToast } from "../../ui/Toast";

type PanelUserRole = "manager" | "housekeeper" | "chef";
type PhoneCode = "+91" | "+1" | "+44";

type EditUserModalProps = {
  isOpen: boolean;
  userId: number | null;
  onClose: () => void;
  onSaved: () => void;
};

type FormData = {
  name: string;
  email: string;
  phoneCode: PhoneCode;
  phoneNumber: string;
  role: PanelUserRole;
  isActive: boolean;
  newPassword: string;
  confirmPassword: string;
};

type UserResponse = {
  success?: boolean;
  user?: {
    id: number;
    name: string;
    email: string;
    phoneNumber: string;
    role: PanelUserRole;
    isActive: boolean;
  };
  message?: string;
  error?: string;
};

const PHONE_CODES: Array<{
  value: PhoneCode;
  label: string;
}> = [
  {
    value: "+91",
    label: "(+91)",
  },
  {
    value: "+1",
    label: "(+1)",
  },
  {
    value: "+44",
    label: "(+44)",
  },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emptyForm: FormData = {
  name: "",
  email: "",
  phoneCode: "+91",
  phoneNumber: "",
  role: "manager",
  isActive: true,
  newPassword: "",
  confirmPassword: "",
};

const parseStoredPhone = (
  value: string,
): {
  phoneCode: PhoneCode;
  phoneNumber: string;
} => {
  const normalized = String(value || "")
    .trim()
    .replace(/[\s()-]/g, "");

  const matchingCode = PHONE_CODES.find(({ value: code }) =>
    normalized.startsWith(code),
  );

  if (matchingCode) {
    return {
      phoneCode: matchingCode.value,
      phoneNumber: normalized
        .slice(matchingCode.value.length)
        .replace(/\D/g, "")
        .slice(0, 10),
    };
  }

  const digits = normalized.replace(/\D/g, "");

  if (digits.length > 10 && digits.startsWith("91")) {
    return {
      phoneCode: "+91",
      phoneNumber: digits.slice(2).slice(0, 10),
    };
  }

  if (digits.length > 10 && digits.startsWith("44")) {
    return {
      phoneCode: "+44",
      phoneNumber: digits.slice(2).slice(0, 10),
    };
  }

  if (digits.length > 10 && digits.startsWith("1")) {
    return {
      phoneCode: "+1",
      phoneNumber: digits.slice(1).slice(0, 10),
    };
  }

  return {
    phoneCode: "+91",
    phoneNumber: digits.slice(0, 10),
  };
};

export default function EditUserModal({
  isOpen,
  userId,
  onClose,
  onSaved,
}: EditUserModalProps) {
  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [isFetching, setIsFetching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/15";

  useEffect(() => {
    if (!isOpen || !userId) return;

    const fetchUser = async () => {
      setIsFetching(true);
      setErrorMessage("");

      try {
        const response = await fetch(`/api/users/${userId}`, {
          cache: "no-store",
        });

        const result = (await response.json()) as UserResponse;

        if (!response.ok || !result.success || !result.user) {
          throw new Error(result.error || "Failed to fetch panel user.");
        }

        const parsedPhone = parseStoredPhone(result.user.phoneNumber);

        setFormData({
          name: result.user.name || "",
          email: result.user.email || "",
          phoneCode: parsedPhone.phoneCode,
          phoneNumber: parsedPhone.phoneNumber,
          role: result.user.role,
          isActive: result.user.isActive ?? true,
          newPassword: "",
          confirmPassword: "",
        });
      } catch (error) {
        console.error("Edit user fetch error:", error);

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Failed to fetch panel user.",
        );
      } finally {
        setIsFetching(false);
      }
    };

    fetchUser();
  }, [isOpen, userId]);

  const handleClose = () => {
    if (isSaving) return;

    setFormData(emptyForm);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setErrorMessage("");
    onClose();
  };

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePhoneNumberChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const digitsOnly = event.target.value.replace(/\D/g, "").slice(0, 10);

    setFormData((previous) => ({
      ...previous,
      phoneNumber: digitsOnly,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!userId) return;

    const normalizedName = formData.name.trim();
    const normalizedEmail = formData.email.trim().toLowerCase();
    const normalizedPhone = formData.phoneNumber.trim();

    if (!normalizedName || !normalizedEmail || !normalizedPhone) {
      showToast("Please fill all required fields.", "error");
      return;
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      showToast("Enter a valid email address.", "error");
      return;
    }

    if (!/^\d{7,10}$/.test(normalizedPhone)) {
      showToast("Phone number must contain between 7 and 10 digits.", "error");
      return;
    }

    const isChangingPassword =
      formData.newPassword.length > 0 || formData.confirmPassword.length > 0;

    if (isChangingPassword) {
      if (!formData.newPassword || !formData.confirmPassword) {
        showToast("Enter both the new password and confirmation.", "error");
        return;
      }

      if (formData.newPassword.length < 8) {
        showToast("The new password must be at least 8 characters.", "error");
        return;
      }

      if (formData.newPassword !== formData.confirmPassword) {
        showToast("The password confirmation does not match.", "error");
        return;
      }
    }

    setIsSaving(true);

    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: normalizedName,
          email: normalizedEmail,
          phoneNumber: `${formData.phoneCode}${normalizedPhone}`,
          role: formData.role,
          isActive: formData.isActive,
          password: isChangingPassword ? formData.newPassword : undefined,
        }),
      });

      const result = (await response.json()) as UserResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to update panel user.");
      }

      showToast(
        result.message || "Panel user updated successfully.",
        "success",
      );

      onSaved();
    } catch (error) {
      console.error("Edit panel user error:", error);

      showToast(
        error instanceof Error ? error.message : "Failed to update panel user.",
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
          handleClose();
        }
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 bg-white px-5 py-4 sm:px-7">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Access Control
            </p>
            <h2 className="mt-0.5 font-serif text-lg font-bold text-[#0F2C23] sm:text-xl">
              Edit Panel User
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isSaving}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F2C23] text-white hover:bg-[#1a4034] disabled:opacity-50"
            aria-label="Close edit user modal"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {isFetching ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 bg-[#f8faf9]">
            <Loader2 size={34} className="animate-spin text-[#0F2C23]" />
            <p className="text-sm font-medium text-gray-500">
              Loading user information...
            </p>
          </div>
        ) : errorMessage ? (
          <div className="flex min-h-[360px] flex-col items-center justify-center bg-[#f8faf9] px-6 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
              <User size={24} />
            </div>
            <p className="font-bold text-[#0F2C23]">User could not be loaded</p>
            <p className="mt-2 text-sm text-gray-500">{errorMessage}</p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="overflow-y-auto bg-[#f8faf9]"
          >
            <div className="space-y-5 p-4 sm:p-6 lg:p-7">
              <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 shadow-sm sm:p-6">
                <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full border-[28px] border-white/5" />

                <div className="relative z-10 flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[#d6bd93]">
                    <ShieldCheck size={25} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#d6bd93]">
                      {formData.role}
                    </p>
                    <h3 className="truncate font-serif text-xl font-bold text-white">
                      {formData.name || "Panel User"}
                    </h3>
                    <p className="mt-1 text-sm text-white/60">
                      Update user details, role, password and account status.
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      required
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      autoComplete="email"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Phone Number <span className="text-red-500">*</span>
                    </label>

                    <div className="flex overflow-hidden rounded-xl border border-gray-200 bg-white transition-colors focus-within:border-[#b89565] focus-within:ring-2 focus-within:ring-[#b89565]/15">
                      <input
                        required
                        type="tel"
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={handlePhoneNumberChange}
                        inputMode="numeric"
                        minLength={10}
                        maxLength={10}
                        placeholder="Enter phone number"
                        className="min-w-0 flex-1 bg-white px-4 py-3 text-sm text-gray-700 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Role <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="manager">Manager</option>
                      <option value="housekeeper">Housekeeper</option>
                      <option value="chef">Chef</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-emerald-50/50">
                      <div className="flex items-start gap-3 border-b border-emerald-100 px-4 py-4 sm:px-5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
                          <KeyRound size={18} />
                        </div>

                        <div>
                          <p className="text-sm font-bold text-emerald-900">
                            Change password
                          </p>

                          <p className="mt-1 text-xs leading-5 text-emerald-800/70">
                            Leave both fields blank to keep the current
                            password.
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-5 p-4 sm:grid-cols-2 sm:p-5">
                        <div>
                          <label className="mb-2 block text-sm font-semibold text-gray-700">
                            New Password
                          </label>

                          <div className="relative">
                            <input
                              type={showNewPassword ? "text" : "password"}
                              name="newPassword"
                              value={formData.newPassword}
                              onChange={handleChange}
                              minLength={8}
                              autoComplete="new-password"
                              placeholder="Minimum 8 characters"
                              className={`${inputClass} pr-11`}
                            />

                            <button
                              type="button"
                              onClick={() =>
                                setShowNewPassword((previous) => !previous)
                              }
                              className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center justify-center text-gray-400 transition-colors hover:text-[#0F2C23]"
                              aria-label={
                                showNewPassword
                                  ? "Hide new password"
                                  : "Show new password"
                              }
                            >
                              {showNewPassword ? (
                                <EyeOff size={18} />
                              ) : (
                                <Eye size={18} />
                              )}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Confirm New Password
                          </label>

                          <div className="relative">
                            <input
                              type={showConfirmPassword ? "text" : "password"}
                              name="confirmPassword"
                              value={formData.confirmPassword}
                              onChange={handleChange}
                              minLength={8}
                              autoComplete="new-password"
                              placeholder="Re-enter new password"
                              className={`${inputClass} pr-11`}
                            />

                            <button
                              type="button"
                              onClick={() =>
                                setShowConfirmPassword((previous) => !previous)
                              }
                              className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center justify-center text-gray-400 transition-colors hover:text-[#0F2C23]"
                              aria-label={
                                showConfirmPassword
                                  ? "Hide password confirmation"
                                  : "Show password confirmation"
                              }
                            >
                              {showConfirmPassword ? (
                                <EyeOff size={18} />
                              ) : (
                                <Eye size={18} />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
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
                            isActive: !previous.isActive,
                          }))
                        }
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          formData.isActive ? "bg-[#0F2C23]" : "bg-gray-200"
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
                onClick={handleClose}
                disabled={isSaving}
                className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-[#1a4034] disabled:opacity-60"
              >
                {isSaving ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
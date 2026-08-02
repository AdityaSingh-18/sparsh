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
import React, {
  useEffect,
  useState,
} from "react";

import { showToast } from "../../ui/Toast";

type PanelUserRole =
  | "manager"
  | "housekeeper"
  | "chef";

type EditUserModalProps = {
  isOpen: boolean;
  userId: number | null;
  onClose: () => void;
  onSaved: () => void;
};

type FormData = {
  name: string;
  email: string;
  phoneNumber: string;
  role: PanelUserRole;
  isActive: boolean;
  newPassword: string;
};

type UserResponse = {
  success?: boolean;
  user?: Omit<FormData, "newPassword"> & {
    id: number;
  };
  message?: string;
  error?: string;
};

const emptyForm: FormData = {
  name: "",
  email: "",
  phoneNumber: "",
  role: "manager",
  isActive: true,
  newPassword: "",
};

export default function EditUserModal({
  isOpen,
  userId,
  onClose,
  onSaved,
}: EditUserModalProps) {
  const [formData, setFormData] =
    useState<FormData>(emptyForm);

  const [isFetching, setIsFetching] =
    useState(false);

  const [isSaving, setIsSaving] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/15";

  useEffect(() => {
    if (!isOpen || !userId) return;

    const fetchUser = async () => {
      setIsFetching(true);
      setErrorMessage("");

      try {
        const response = await fetch(
          `/api/users/${userId}`,
          {
            cache: "no-store",
          },
        );

        const result =
          (await response.json()) as UserResponse;

        if (
          !response.ok ||
          !result.success ||
          !result.user
        ) {
          throw new Error(
            result.error ||
              "Failed to fetch panel user.",
          );
        }

        setFormData({
          name: result.user.name || "",
          email: result.user.email || "",
          phoneNumber:
            result.user.phoneNumber || "",
          role: result.user.role,
          isActive:
            result.user.isActive ?? true,
          newPassword: "",
        });
      } catch (error) {
        console.error(
          "Edit user fetch error:",
          error,
        );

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
    setErrorMessage("");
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

    if (!userId) return;

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.phoneNumber.trim()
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
        `/api/users/${userId}`,
        {
          method: "PUT",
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
        (await response.json()) as UserResponse;

      if (!response.ok || !result.success) {
        throw new Error(
          result.error ||
            "Failed to update panel user.",
        );
      }

      showToast(
        result.message ||
          "Panel user updated successfully.",
        "success",
      );

      onSaved();
    } catch (error) {
      console.error(
        "Edit panel user error:",
        error,
      );

      showToast(
        error instanceof Error
          ? error.message
          : "Failed to update panel user.",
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
            <Loader2
              size={34}
              className="animate-spin text-[#0F2C23]"
            />
            <p className="text-sm font-medium text-gray-500">
              Loading user information...
            </p>
          </div>
        ) : errorMessage ? (
          <div className="flex min-h-[360px] flex-col items-center justify-center bg-[#f8faf9] px-6 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
              <User size={24} />
            </div>
            <p className="font-bold text-[#0F2C23]">
              User could not be loaded
            </p>
            <p className="mt-2 text-sm text-gray-500">
              {errorMessage}
            </p>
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
                      {formData.name ||
                        "Panel User"}
                    </h3>
                    <p className="mt-1 text-sm text-white/60">
                      Update login, role and account
                      status.
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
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
                      New Password
                    </label>

                    <div className="relative">
                      <input
                        type={
                          showPassword
                            ? "text"
                            : "password"
                        }
                        name="newPassword"
                        value={formData.newPassword}
                        onChange={handleChange}
                        minLength={8}
                        autoComplete="new-password"
                        placeholder="Leave blank to keep the current password"
                        className={`${inputClass} pr-12`}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowPassword(
                            (previous) =>
                              !previous,
                          )
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#0F2C23]"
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
                        aria-checked={
                          formData.isActive
                        }
                        onClick={() =>
                          setFormData(
                            (previous) => ({
                              ...previous,
                              isActive:
                                !previous.isActive,
                            }),
                          )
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
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Save size={17} />
                )}
                {isSaving
                  ? "Saving..."
                  : "Save Changes"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

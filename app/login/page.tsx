"use client";

import { Eye, EyeOff, Lock, ShieldCheck, TreePine, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import toast, { Toaster } from "react-hot-toast";

import { loginAdminAPI } from "../../app/services/auth";

type UserRole = "superadmin" | "admin" | "manager" | "housekeeper" | "chef";
type DashboardTarget = "dashboard" | "kitchen" | "housekeeping";

const dashboardOptions: {
  value: DashboardTarget;
  label: string;
  path: string;
}[] = [
  {
    value: "dashboard",
    label: "Main Dashboard",
    path: "/dashboard",
  },
  {
    value: "kitchen",
    label: "Kitchen Dashboard",
    path: "/kitchen",
  },
  {
    value: "housekeeping",
    label: "Housekeeping Dashboard",
    path: "/housekeeping",
  },
];

const normalizeRole = (value: unknown): UserRole | null => {
  const role = String(value || "")
    .trim()
    .toLowerCase();

  if (
    role === "superadmin" ||
    role === "admin" ||
    role === "manager" ||
    role === "housekeeper" ||
    role === "chef"
  ) {
    return role;
  }
  return null;
};

const canAccessDashboard = (role: UserRole, dashboard: DashboardTarget) => {
  if (role === "superadmin") {
    return true;
  }
  if (role === "admin" || role === "manager") {
    return dashboard === "dashboard";
  }
  if (role === "chef") {
    return dashboard === "kitchen";
  }
  return dashboard === "housekeeping";
};

const getRoleDashboardMessage = (role: UserRole) => {
  if (role === "admin" || role === "manager") {
    return "Your account can only access the Main Dashboard.";
  }
  if (role === "chef") {
    return "Your account can only access the Kitchen Dashboard.";
  }
  if (role === "housekeeper") {
    return "Your account can only access the Housekeeping Dashboard.";
  }
  return "Please select a valid dashboard.";
};

export default function Login() {
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedDashboard, setSelectedDashboard] =
    useState<DashboardTarget>("dashboard");

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      const data = await loginAdminAPI(phone, password);

      if (data.status !== "Success" || !data.user) {
        toast.error(data.message || "Invalid phone number or password.");
        return;
      }

      const role = normalizeRole(data.user.role);

      if (!role) {
        toast.error("Invalid user role.");
        return;
      }

      if (!canAccessDashboard(role, selectedDashboard)) {
        toast.error(getRoleDashboardMessage(role));
        return;
      }

      const selectedOption = dashboardOptions.find(
        (option) => option.value === selectedDashboard,
      );

      if (!selectedOption) {
        toast.error("Invalid dashboard selection.");
        return;
      }

      const loggedInUser = {
        id: Number(data.user.id),
        name: data.user.name,
        phone: data.user.phone,
        role,
      };

      localStorage.setItem("user", JSON.stringify(loggedInUser));

      localStorage.setItem("role", role);

      document.cookie = [
        `role=${encodeURIComponent(role)}`,
        "path=/",
        "SameSite=Lax",
        "Max-Age=28800",
      ].join("; ");

      toast.success("Login Successful!");

      router.replace(selectedOption.path);
      router.refresh();
    } catch (error: unknown) {
      console.error("Login failed:", error);
      toast.error("Unable to complete login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center font-sans selection:bg-[#b89565] selection:text-white">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#ffffff",
            color: "#0f2c23",
            fontWeight: "600",
            border: "1px solid #e5e7eb",
            borderRadius: "12px",
            padding: "16px",
            boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
          },
          success: {
            iconTheme: {
              primary: "#0f2c23",
              secondary: "#ffffff",
            },
          },
        }}
      />

      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage:
            "url('/image/a30ce078-d88c-4c83-9ef0-6171fa75a3fa.png')",
        }}
      >
        <div className="absolute inset-0 bg-white/40 backdrop-blur-xl" />
      </div>

      <div className="relative z-10 mx-4 w-full max-w-[450px] animate-in rounded-3xl border border-white/50 bg-white p-6 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.2)] fade-in slide-in-from-bottom-8 duration-700 backdrop-blur-xl md:p-8">
        <div className="mb-6 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#0f2c23] bg-[#f8f5f0] transition-colors hover:border-[#b89565]">
            <TreePine className="h-8 w-8 text-[#b89565]" strokeWidth={1.8} />
          </div>
        </div>

        <div className="mb-8 text-center">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#b89565] sm:text-sm">
            Welcome Back
          </p>

          <h1 className="font-serif text-3xl font-bold leading-tight text-[#0f2c23]">
            LOGIN PORTAL
          </h1>

          <div className="mx-auto mt-4 h-1 w-12 rounded-full bg-[#b89565]" />
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="group flex w-full items-center gap-4 border-b border-gray-200 pb-2 transition-colors focus-within:border-[#0f2c23]">
            <div className="shrink-0 text-gray-400 transition-colors group-focus-within:text-[#0f2c23]">
              <User size={22} strokeWidth={1.5} />
            </div>

            <div className="flex w-full flex-col">
              <label
                htmlFor="phone"
                className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 transition-colors group-focus-within:text-[#0f2c23]"
              >
                Phone
              </label>

              <input
                id="phone"
                type="tel"
                maxLength={10}
                inputMode="numeric"
                placeholder="Enter your phone number"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                required
                className="w-full border-none bg-transparent p-0 text-sm font-semibold text-gray-900 outline-none placeholder:text-gray-400 sm:text-base"
              />
            </div>
          </div>

          <div className="group relative flex w-full items-center gap-4 border-b border-gray-200 pb-2 transition-colors focus-within:border-[#0f2c23]">
            <div className="shrink-0 text-gray-400 transition-colors group-focus-within:text-[#0f2c23]">
              <Lock size={22} strokeWidth={1.5} />
            </div>

            <div className="flex w-full flex-col">
              <label
                htmlFor="password"
                className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 transition-colors group-focus-within:text-[#0f2c23]"
              >
                Password
              </label>

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                className="w-full border-none bg-transparent p-0 pr-8 text-sm font-semibold text-gray-900 outline-none placeholder:text-gray-300 sm:text-base"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowPassword((previous) => !previous)}
              className="absolute bottom-2 right-0 text-gray-400 transition-colors hover:text-[#0f2c23]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff size={18} strokeWidth={1.5} />
              ) : (
                <Eye size={18} strokeWidth={1.5} />
              )}
            </button>
          </div>

          <div className="flex items-end justify-between gap-4 pt-2">
            <div className="min-w-0 flex-1">
              <label
                htmlFor="dashboard"
                className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-gray-500"
              >
                Select Dashboard
              </label>

              <select
                id="dashboard"
                value={selectedDashboard}
                onChange={(event) =>
                  setSelectedDashboard(event.target.value as DashboardTarget)
                }
                className="w-full cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 outline-none transition-colors focus:border-[#0f2c23]"
              >
                {dashboardOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="shrink-0 pb-2 text-sm font-semibold text-[#b89565] transition-colors hover:text-[#0f2c23]"
            >
              Forgot Password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0f2c23] px-8 py-4 text-sm font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1a4034] hover:shadow-xl active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Authenticating..." : "Sign In to Dashboard"}
          </button>
        </form>

        <div className="mt-8 flex items-center justify-center gap-2 text-gray-400">
          <ShieldCheck size={16} strokeWidth={1.5} />

          <span className="text-xs font-medium uppercase tracking-wider">
            Secure Admin Access
          </span>
        </div>
      </div>
    </div>
  );
}
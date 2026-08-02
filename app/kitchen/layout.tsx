"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarDays,
  ChefHat,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  TreePine,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

type UserRole = "superadmin" | "admin" | "manager" | "housekeeper" | "chef";

type LoggedInUser = {
  id: number;
  name: string;
  role: UserRole;
};

type CurrentUserResponse = {
  success: boolean;
  user?: {
    id: number;
    name: string;
    role: string;
    normalizedRole?: string;
  };
  error?: string;
};

const menuItems = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/kitchen",
  },
  {
    name: "Food Orders",
    icon: ClipboardList,
    path: "/kitchen/orders",
  },
];

const normalizeRole = (value: string | undefined): UserRole | null => {
  const role = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  const validRoles: UserRole[] = [
    "superadmin",
    "admin",
    "manager",
    "housekeeper",
    "chef",
  ];

  return validRoles.includes(role as UserRole) ? (role as UserRole) : null;
};

const getRoleHome = (role: UserRole) => {
  if (role === "chef") {
    return "/kitchen";
  }
  if (role === "housekeeper") {
    return "/housekeeping";
  }
  return "/dashboard";
};

const formatRole = (value: string | undefined) => {
  const role = String(value || "Chef")
    .replace(/_/g, " ")
    .trim();

  return role.replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const getIndiaHour = () =>
  Number(
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      hour12: false,
    }).format(new Date()),
  );

export default function KitchenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState<LoggedInUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        const result = (await response.json()) as CurrentUserResponse;

        if (!response.ok || !result.success || !result.user) {
          throw new Error(result.error || "Not authenticated.");
        }

        const role = normalizeRole(
          result.user.normalizedRole || result.user.role,
        );

        if (!role) {
          throw new Error("Invalid user role.");
        }

        if (role !== "chef" && role !== "admin") {
          router.replace(getRoleHome(role));
          return;
        }

        setUser({
          id: result.user.id,
          name: result.user.name || "Kitchen User",
          role,
        });
      } catch (error: unknown) {
        console.error("Kitchen access error:", error);

        localStorage.removeItem("user");
        router.replace("/login");
      } finally {
        setLoading(false);
      }
    };

    void loadUser();
  }, [router]);

  useEffect(() => {
    setIsMobileSidebarOpen(false);
    setIsLogoutConfirmOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMobileSidebarOpen && !isLogoutConfirmOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMobileSidebarOpen, isLogoutConfirmOpen]);

  const getGreeting = () => {
    const hour = getIndiaHour();

    if (hour < 12) {
      return "Good Morning";
    }
    if (hour < 17) {
      return "Good Afternoon";
    }
    return "Good Evening";
  };

  const getCurrentDate = () =>
    new Date().toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const isMenuItemActive = (path: string) => {
    if (path === "/kitchen") {
      return pathname === path;
    }

    return pathname === path || pathname.startsWith(`${path}/`);
  };

  const clearCookie = (name: string) => {
    document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
  };

  const requestLogout = () => {
    setIsMobileSidebarOpen(false);
    setIsLogoutConfirmOpen(true);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", {
        method: "POST",
      });
    } catch (error: unknown) {
      console.error("Logout request failed:", error);
    }

    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("authToken");

    clearCookie("role");
    clearCookie("token");
    clearCookie("authToken");
    clearCookie("user");

    setUser(null);
    setIsLogoutConfirmOpen(false);
    setIsMobileSidebarOpen(false);

    router.replace("/login");
    router.refresh();
  };

  const userInitial = user?.name?.trim().charAt(0).toUpperCase() || "C";

  const SidebarContent = () => (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-white/10">
        <div className="flex flex-col items-center justify-center px-6 py-3 text-center sm:px-8 sm:py-4">
          <TreePine
            className="mb-2 h-11 w-11 text-[#b89565] sm:h-12 sm:w-12"
            strokeWidth={1.5}
          />

          <h1 className="font-serif text-2xl leading-tight tracking-widest text-[#b89565]">
            SPARSH
          </h1>

          <p className="mt-1 text-[10px] uppercase tracking-widest text-gray-400">
            Canopy Resort
          </p>
        </div>
      </div>

      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-4 py-3 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300 hover:[&::-webkit-scrollbar-thumb]:bg-gray-400">
        {menuItems.map((item) => {
          const isActive = isMenuItemActive(item.path);

          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all ${
                isActive
                  ? "border-l-4 border-[#b89565] bg-[#1a4034] text-[#b89565]"
                  : "text-gray-300 hover:bg-[#1a4034] hover:text-white"
              }`}
            >
              <item.icon size={18} strokeWidth={isActive ? 2 : 1.5} />

              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-white/10 px-4 py-3">
        <button
          type="button"
          onClick={requestLogout}
          className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-red-600"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F6]">
        <ChefHat size={40} className="animate-pulse text-[#0F2C23]" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#FAF8F6] font-sans text-[#0f2c23]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[280px] border-r border-[#b89565]/20 bg-[#0F2C23] text-white lg:block">
        <SidebarContent />
      </aside>

      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label="Close sidebar overlay"
            onClick={() => setIsMobileSidebarOpen(false)}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />

          <aside className="relative h-full w-[280px] max-w-[86vw] bg-[#0F2C23] text-white shadow-2xl">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(false)}
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>

            <SidebarContent />
          </aside>
        </div>
      )}

      <main className="flex min-h-screen min-w-0 flex-1 flex-col lg:ml-[280px]">
        <header className="sticky top-0 z-50 border-b border-gray-100/80 bg-[#FAF8F6]/95 px-4 py-3 backdrop-blur-md sm:px-6 sm:py-4 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMobileSidebarOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-[#0F2C23] shadow-sm lg:hidden"
                aria-label="Open navigation"
              >
                <Menu size={20} />
              </button>

              <div className="hidden min-w-0 lg:block">
                <h2 className="truncate font-serif text-2xl font-bold text-[#0F2C23]">
                  {getGreeting()}
                  {user.name ? `, ${user.name}` : ""} 👋🏼
                </h2>

                <p className="mt-0.5 truncate text-sm text-gray-500">
                  Welcome back! Here&apos;s what&apos;s happening in the kitchen
                  today.
                </p>
              </div>
            </div>

            <div className="flex min-w-0 shrink-0 items-center gap-4">
              <div className="hidden items-center gap-2 lg:flex">
                <CalendarDays size={18} className="shrink-0 text-[#b89565]" />

                <div className="leading-tight">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">
                    Today
                  </p>

                  <p className="mt-0.5 whitespace-nowrap text-sm font-semibold text-[#0F2C23]">
                    {getCurrentDate()}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 max-w-[230px] items-center gap-2 rounded-xl border border-gray-200/80 bg-white px-3 py-1.5 shadow-sm">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#0F2C23] bg-[#0F2C23] text-lg font-bold uppercase text-[#b89565] shadow-sm">
                  {userInitial}
                </div>

                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-sm font-bold text-[#0F2C23]">
                    {user.name || "Kitchen User"}
                  </p>

                  <p className="mt-1 truncate text-[9px] font-bold uppercase tracking-[0.14em] text-[#b89565] sm:text-[10px]">
                    {formatRole(user.role)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-end justify-between gap-3 lg:hidden">
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-serif text-lg font-bold text-[#0F2C23] sm:text-xl">
                {getGreeting()}
                {user.name ? `, ${user.name}` : ""} 👋🏼
              </h2>

              <p className="mt-0.5 truncate text-xs text-gray-500 sm:text-sm">
                Here&apos;s what&apos;s happening in the kitchen.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2 text-right">
              <div className="leading-tight">
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-gray-400">
                  Today
                </p>

                <p className="mt-0.5 whitespace-nowrap text-xs font-semibold text-[#0F2C23] sm:text-sm">
                  {getCurrentDate()}
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="min-w-0 flex-1 p-4 pt-4 sm:p-6 sm:pt-4 lg:p-8 lg:pt-4">
          {children}
        </div>
      </main>

      {isLogoutConfirmOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsLogoutConfirmOpen(false);
            }
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Confirm logout"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
                  Account session
                </p>

                <h2 className="mt-0.5 font-serif text-xl font-bold text-[#0F2C23]">
                  Confirm Logout
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setIsLogoutConfirmOpen(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034]"
                aria-label="Close logout confirmation"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-5 py-6 sm:px-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                  <LogOut size={21} />
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">
                    Log out of your account?
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-gray-500">
                    You will be redirected to the login page and will need to
                    sign in again to access the kitchen panel.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
              <button
                type="button"
                onClick={() => setIsLogoutConfirmOpen(false)}
                className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100"
              >
                Stay Logged In
              </button>

              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
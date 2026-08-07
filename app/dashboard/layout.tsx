"use client";

import React, { useEffect, useState } from "react";

import Link from "next/link";

import { usePathname } from "next/navigation";
import { DashboardAccessProvider } from "@/lib/auth/DashboardAccessContext";
import type { AuthenticatedUser } from "@/lib/auth/authTypes";

import type { PermissionMap } from "@/lib/auth/permissions";

import {
  TreePine,
  Menu,
  LogOut,
  X,
  LayoutDashboard,
  CalendarDays,
  ListChecks,
  CookingPot,
  ClipboardList,
  Boxes,
  BedDouble,
  UserPlus,
  HandPlatter,
  PartyPopper,
  Image as ImageIcon,
  UsersRound,
  LockOpen,
} from "lucide-react";

type CurrentUserResponse = {
  success: boolean;
  user?: AuthenticatedUser;
  permissions?: PermissionMap;
  canAccessDashboard?: boolean;
  error?: string;
};

const menuItems = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
  },
  {
    name: "Bookings",
    icon: CalendarDays,
    path: "/dashboard/bookings",
  },
  {
    name: "Inspections",
    icon: ListChecks,
    path: "/dashboard/inspections",
  },
  {
    name: "Food Orders",
    icon: CookingPot,
    path: "/dashboard/food-orders",
  },
  {
    name: "Attendance",
    icon: ClipboardList,
    path: "/dashboard/attendance",
  },
  {
    name: "Inventory",
    icon: Boxes,
    path: "/dashboard/inventory",
  },
  {
    name: "Rooms",
    icon: BedDouble,
    path: "/dashboard/rooms",
  },
  {
    name: "Staff Management",
    icon: UserPlus,
    path: "/dashboard/staff",
  },
  {
    name: "Food Menu",
    icon: HandPlatter,
    path: "/dashboard/food",
  },
  {
    name: "Party Menu",
    icon: PartyPopper,
    path: "/dashboard/party-menu",
  },
  {
    name: "Gallery",
    icon: ImageIcon,
    path: "/dashboard/gallery",
  },
  {
    name: "Users",
    icon: UsersRound,
    path: "/dashboard/users",
  },
  {
    name: "Permissions",
    icon: LockOpen,
    path: "/dashboard/permissions",
  },
];

const ADMIN_ONLY_MENU_PATHS = new Set([
  "/dashboard/users",
  "/dashboard/permissions",
]);

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const [user, setUser] = useState<AuthenticatedUser | null>(null);

  const [permissions, setPermissions] = useState<PermissionMap | null>(null);

  const [isAccessLoading, setIsAccessLoading] = useState(true);

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const normalizedRole = String(user?.role || "")
    .trim()
    .toLowerCase();

  const isAdmin = (normalizedRole === "admin");

  const visibleMenuItems = menuItems.filter(
    (item) =>
      !ADMIN_ONLY_MENU_PATHS.has(item.path) ||
      isAdmin,
  );

  useEffect(() => {
    let isCancelled = false;

    const loadDashboardAccess = async () => {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
          credentials: "same-origin",
        });

        const result = (await response.json()) as CurrentUserResponse;

        if (!response.ok || !result.success || !result.user) {
          window.location.replace("/login");

          return;
        }

        if (!result.canAccessDashboard) {
          window.location.replace("/login");

          return;
        }

        if (!result.permissions) {
          throw new Error("Permissions were not returned.");
        }

        if (!isCancelled) {
          setUser(result.user);

          setPermissions(result.permissions);

          localStorage.setItem("user", JSON.stringify(result.user));
        }
      } catch (error) {
        console.error("Dashboard access error:", error);

        window.location.replace("/login");
      } finally {
        if (!isCancelled) {
          setIsAccessLoading(false);
        }
      }
    };

    loadDashboardAccess();

    return () => {
      isCancelled = true;
    };
  }, []);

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
    const hour = new Date().getHours();

    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";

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
    if (path === "/dashboard") {
      return pathname === path;
    }

    return pathname === path || pathname.startsWith(`${path}/`);
  };

  const requestLogout = () => {
    setIsMobileSidebarOpen(false);
    setIsLogoutConfirmOpen(true);
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      const response = await fetch("/api/logout", {
        method: "POST",
        cache: "no-store",
        credentials: "same-origin",
      });

      const result = (await response.json()) as {
        success?: boolean;
        error?: string;
      };

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to log out.");
      }

      localStorage.removeItem("user");
      localStorage.removeItem("role");
      localStorage.removeItem("token");
      localStorage.removeItem("authToken");

      setUser(null);
      setIsLogoutConfirmOpen(false);
      setIsMobileSidebarOpen(false);

      /*
       * Use a complete browser navigation after the
       * server clears the HttpOnly authToken cookie.
       * This also removes any cached dashboard state.
       */
      window.location.replace("/login");
    } catch (error) {
      console.error("Logout failed:", error);

      setIsLoggingOut(false);
    }
  };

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

      <nav className="[&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300 hover:[&::-webkit-scrollbar-thumb]:bg-gray-400 min-h-0 flex-1 space-y-1 overflow-y-auto px-4 py-3">
        {visibleMenuItems.map((item) => {
          const isActive = isMenuItemActive(item.path);

          return (
            <Link
              key={item.name}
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
          className="flex items-center gap-3 px-4 py-3 hover:bg-red-600 rounded-lg text-white transition-colors w-full text-sm font-medium cursor-pointer"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );

  if (isAccessLoading || !user || !permissions) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F6]">
        <p className="text-sm font-medium text-gray-500">
          Loading dashboard...
        </p>
      </div>
    );
  }

  return (
    <DashboardAccessProvider user={user} permissions={permissions}>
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
                    {user?.name ? `, ${user.name}` : ""} 👋🏼
                  </h2>

                  <p className="mt-0.5 truncate text-sm text-gray-500">
                    Welcome back! Here's what's happening today.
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
                  <div className="flex h-10 w-10 shrink-0 text-lg items-center justify-center rounded-full border-2 border-bg-[#0F2C23] bg-[#0F2C23] font-bold uppercase text-[#b89565] shadow-sm">
                    {(user?.name || "Admin User").trim().charAt(0)}
                  </div>

                  <div className="min-w-0 flex-1 leading-tight">
                    <p className="truncate text-sm font-bold text-[#0F2C23]">
                      {user?.name || "Admin User"}
                    </p>

                    <p className="mt-1 truncate text-[9px] font-bold uppercase tracking-[0.14em] text-[#b89565] sm:text-[10px]">
                      {user?.role || "Administrator"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-end justify-between gap-3 lg:hidden">
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-serif text-lg font-bold text-[#0F2C23] sm:text-xl">
                  {getGreeting()}
                  {user?.name ? `, ${user.name}` : ""} 👋🏼
                </h2>

                <p className="mt-0.5 truncate text-xs text-gray-500 sm:text-sm">
                  Here's what's happening today.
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
                      sign in again to access the dashboard.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                <button
                  type="button"
                  onClick={() => setIsLogoutConfirmOpen(false)}
                  disabled={isLoggingOut}
                  className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Stay Logged In
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LogOut size={16} />
                  {isLoggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardAccessProvider>
  );
}
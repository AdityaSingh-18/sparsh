"use client";

import React, { useEffect, useRef, useState } from "react";

import Link from "next/link";

import { usePathname, useRouter } from "next/navigation";

import {
  BedDouble,
  Bell,
  Boxes,
  CalendarDays,
  ClipboardList,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  PartyPopper,
  Settings,
  TreePine,
  UsersRound,
  X,
} from "lucide-react";

type User = {
  id: number;
  name: string;
  role: string;
  phone: string;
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
    name: "Rooms & Suites",
    icon: BedDouble,
    path: "/dashboard/rooms",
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
    name: "Inspections",
    icon: PartyPopper,
    path: "/dashboard/inspections",
  },
  {
    name: "Gallery",
    icon: ImageIcon,
    path: "/dashboard/gallery",
  },
  {
    name: "Staff Management",
    icon: UsersRound,
    path: "/dashboard/staff",
  },
];

const PROFILE_IMAGE =
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=96&q=80";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const profileMenuRef = useRef<HTMLDivElement>(null);

  const [user, setUser] = useState<User | null>(null);

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) return;

    try {
      setUser(JSON.parse(storedUser));
    } catch (error) {
      console.error("Failed to parse stored user:", error);

      localStorage.removeItem("user");
    }
  }, []);

  useEffect(() => {
    setIsMobileSidebarOpen(false);
    setIsProfileMenuOpen(false);
    setIsLogoutConfirmOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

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
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

  const isMenuItemActive = (path: string) => {
    if (path === "/dashboard") {
      return pathname === path;
    }

    return pathname === path || pathname.startsWith(`${path}/`);
  };

  const clearCookie = (name: string) => {
    document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
  };

  const requestLogout = () => {
    setIsProfileMenuOpen(false);
    setIsLogoutConfirmOpen(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("authToken");

    clearCookie("role");
    clearCookie("token");
    clearCookie("authToken");
    clearCookie("user");

    setUser(null);
    setIsProfileMenuOpen(false);
    setIsLogoutConfirmOpen(false);
    setIsMobileSidebarOpen(false);

    router.replace("/login");
    router.refresh();
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto">
        <div className="flex flex-col items-center justify-center p-6 text-center sm:p-8">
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

        <nav className="space-y-1 px-4">
          {menuItems.map((item) => {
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
      </div>

      <div className="shrink-0 border-t border-white/10 px-4 py-4">
        <p className="text-center text-[10px] uppercase tracking-[0.18em] text-white/30">
          Sparsh Canopy Resort
        </p>
      </div>
    </div>
  );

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
                  {user?.name ? `, ${user.name}` : ""} 👋🏼
                </h2>

                <p className="mt-0.5 truncate text-sm text-gray-500">
                  Welcome back! Here's what's happening today.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <div className="hidden items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-sm lg:flex">
                <CalendarDays size={17} className="text-gray-500" />

                <span className="text-sm font-medium text-gray-700">
                  {getCurrentDate()}
                </span>
              </div>

              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 shadow-sm transition-colors hover:text-[#0F2C23]"
                aria-label="Settings"
                title="Settings will be available later"
              >
                <Settings size={19} />
              </button>

              <div ref={profileMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsProfileMenuOpen((previous) => !previous)}
                  className={`flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 bg-gray-200 shadow-sm transition-all ${
                    isProfileMenuOpen
                      ? "border-[#0F2C23] ring-2 ring-[#b89565]/25"
                      : "border-[#b89565] hover:border-[#0F2C23]"
                  }`}
                  aria-expanded={isProfileMenuOpen}
                  aria-label="Open profile menu"
                >
                  <img
                    src={PROFILE_IMAGE}
                    alt="User profile"
                    className="h-full w-full object-cover"
                  />
                </button>

                {isProfileMenuOpen && (
                  <div className="absolute right-0 top-[calc(100%+10px)] z-[90] w-64 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl">
                    <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-4">
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-[#b89565] bg-gray-200">
                        <img
                          src={PROFILE_IMAGE}
                          alt="User profile"
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-md font-semibold text-[#0F2C23]">
                          {user?.name || "Admin User"}
                        </p>

                        <p className="mt-0.5 truncate text-[11px] uppercase tracking-wide text-gray-400">
                          {user?.role || "Administrator"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={requestLogout}
                      className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
                    >
                      <LogOut size={17} />
                      Logout
                    </button>
                  </div>
                )}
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

            <div className="flex shrink-0 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-sm">
              <CalendarDays size={16} className="shrink-0 text-gray-500" />

              <span className="whitespace-nowrap text-xs font-medium text-gray-700 sm:text-sm">
                {getCurrentDate()}
              </span>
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
                className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100"
              >
                Stay Logged In
              </button>

              <button
                type="button"
                onClick={handleLogout}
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
import { jwtVerify, type JWTPayload } from "jose";
import { NextRequest, NextResponse } from "next/server";

import {
  getRoleHome,
  normalizeUserRole,
  type UserRole,
} from "@/lib/auth/authTypes";

const getAuthSecret = () => {
  const secret = process.env.AUTH_SECRET || process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("AUTH_SECRET or JWT_SECRET must be configured.");
  }

  return new TextEncoder().encode(secret);
};

const readAuthenticatedRole = async (
  request: NextRequest,
): Promise<UserRole | null> => {
  const token = request.cookies.get("authToken")?.value;

  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getAuthSecret());

    return normalizeUserRole((payload as JWTPayload).role);
  } catch {
    return null;
  }
};

const getAllowedRoles = (pathname: string): UserRole[] | null => {
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    return ["admin", "manager"];
  }

  if (pathname === "/kitchen" || pathname.startsWith("/kitchen/")) {
    return ["chef"];
  }

  if (pathname === "/housekeeping" || pathname.startsWith("/housekeeping/")) {
    return ["housekeeper"];
  }

  return null;
};

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const role = await readAuthenticatedRole(request);

  const allowedRoles = getAllowedRoles(pathname);

  if (!role) {
    if (allowedRoles) {
      const loginUrl = new URL("/login", request.url);

      const response = NextResponse.redirect(loginUrl);

      response.cookies.set({
        name: "authToken",
        value: "",
        path: "/",
        maxAge: 0,
      });

      response.cookies.set({
        name: "role",
        value: "",
        path: "/",
        maxAge: 0,
      });

      return response;
    }

    return NextResponse.next();
  }

  if (pathname === "/login") {
    return NextResponse.redirect(new URL(getRoleHome(role), request.url));
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return NextResponse.redirect(new URL(getRoleHome(role), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/dashboard/:path*",
    "/kitchen/:path*",
    "/housekeeping/:path*",
  ],
};

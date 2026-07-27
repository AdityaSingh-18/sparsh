import {
  NextRequest,
  NextResponse,
} from "next/server";

type UserRole =
  | "superadmin"
  | "manager"
  | "worker";

const normalizeRole = (
  value: string | undefined,
): UserRole | null => {
  const role = String(value || "")
    .trim()
    .toLowerCase();

  if (
    role === "superadmin" ||
    role === "manager" ||
    role === "worker"
  ) {
    return role;
  }

  return null;
};

const getRoleHome = (
  role: UserRole,
) => {
  if (role === "worker") {
    return "/worker";
  }

  if (role === "manager") {
    return "/manager";
  }

  return "/dashboard";
};

const getRequiredRole = (
  pathname: string,
): UserRole | null => {
  if (
    pathname === "/worker" ||
    pathname.startsWith("/worker/")
  ) {
    return "worker";
  }

  if (
    pathname === "/manager" ||
    pathname.startsWith("/manager/")
  ) {
    return "manager";
  }

  if (
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/")
  ) {
    return "superadmin";
  }

  return null;
};

export function proxy(
  request: NextRequest,
) {
  const { pathname } =
    request.nextUrl;

  const role = normalizeRole(
    request.cookies.get("role")?.value,
  );

  const requiredRole =
    getRequiredRole(pathname);

  /*
   * No valid role cookie:
   * redirect protected routes to login.
   */
  if (!role) {
    if (requiredRole) {
      const response =
        NextResponse.redirect(
          new URL(
            "/login",
            request.url,
          ),
        );

      response.cookies.delete("role");

      return response;
    }

    return NextResponse.next();
  }

  /*
   * Logged-in users should not
   * open the login page again.
   */
  if (pathname === "/login") {
    return NextResponse.redirect(
      new URL(
        getRoleHome(role),
        request.url,
      ),
    );
  }

  /*
   * Redirect users trying to open
   * another role's dashboard.
   */
  if (
    requiredRole &&
    requiredRole !== role
  ) {
    return NextResponse.redirect(
      new URL(
        getRoleHome(role),
        request.url,
      ),
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/dashboard/:path*",
    "/worker/:path*",
    "/manager/:path*",
  ],
};
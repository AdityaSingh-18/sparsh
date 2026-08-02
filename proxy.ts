import {
  NextRequest,
  NextResponse,
} from "next/server";

type UserRole =
  | "superadmin"
  | "admin"
  | "manager"
  | "housekeeper"
  | "chef";

const normalizeRole = (
  value: string | undefined,
): UserRole | null => {
  const role = String(value || "")
    .trim()
    .toLowerCase();

  const validRoles: UserRole[] = [
    "superadmin",
    "admin",
    "manager",
    "housekeeper",
    "chef",
  ];

  return validRoles.includes(
    role as UserRole,
  )
    ? (role as UserRole)
    : null;
};

const getRoleHome = (
  role: UserRole,
): string => {
  switch (role) {
    case "chef":
      return "/kitchen";

    case "housekeeper":
      return "/housekeeping";

    case "superadmin":
    case "admin":
    case "manager":
    default:
      return "/dashboard";
  }
};

const getAllowedRoles = (
  pathname: string,
): UserRole[] | null => {
  if (
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/")
  ) {
    return [
      "superadmin",
      "admin",
      "manager",
    ];
  }

  if (
    pathname === "/kitchen" ||
    pathname.startsWith("/kitchen/")
  ) {
    return [
      "superadmin",
      "chef",
    ];
  }

  if (
    pathname === "/housekeeping" ||
    pathname.startsWith(
      "/housekeeping/",
    )
  ) {
    return [
      "superadmin",
      "housekeeper",
    ];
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

  const allowedRoles =
    getAllowedRoles(pathname);

  if (!role) {
    if (allowedRoles) {
      const loginUrl = new URL(
        "/login",
        request.url,
      );

      const response =
        NextResponse.redirect(loginUrl);

      response.cookies.delete("role");

      return response;
    }

    return NextResponse.next();
  }

  if (pathname === "/login") {
    return NextResponse.redirect(
      new URL(
        getRoleHome(role),
        request.url,
      ),
    );
  }

  if (
    allowedRoles &&
    !allowedRoles.includes(role)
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
    "/kitchen/:path*",
    "/housekeeping/:path*",
  ],
};
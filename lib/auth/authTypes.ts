export type UserRole =
  | "admin"
  | "manager"
  | "housekeeper"
  | "chef";

export type DashboardRole =
  | "admin"
  | "manager";

export type AuthenticatedUser = {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatarUrl: string | null;
};

export const USER_ROLES: UserRole[] = [
  "admin",
  "manager",
  "housekeeper",
  "chef",
];

export const normalizeUserRole = (
  value: unknown,
): UserRole | null => {
  const role = String(value || "")
    .trim()
    .toLowerCase();

  return USER_ROLES.includes(
    role as UserRole,
  )
    ? (role as UserRole)
    : null;
};

export const isDashboardRole = (
  role: UserRole,
): role is DashboardRole =>
  role === "admin" ||
  role === "manager";

export const getRoleHome = (
  role: UserRole,
): string => {
  switch (role) {
    case "chef":
      return "/kitchen";

    case "housekeeper":
      return "/housekeeping";

    case "admin":
    case "manager":
    default:
      return "/dashboard";
  }
};

import type { PermissionMap } from "@/lib/auth/permissions";
import type { AuthenticatedUser, UserRole } from "@/lib/auth/authTypes";

export type LoginUser = {
  id: number;
  name: string;
  email?: string;
  phone: string;
  role: UserRole;
};

type LoginSuccessResponse = {
  status: "Success";
  user: LoginUser;
  message?: string;
};

type LoginErrorResponse = {
  status: "Failed" | "Error";
  message: string;
  user?: never;
};

export type LoginResponse = LoginSuccessResponse | LoginErrorResponse;

export type CurrentUserResponse =
  | {
      success: true;
      user: AuthenticatedUser;
      canAccessDashboard: boolean;
      permissions: PermissionMap;
    }
  | {
      success: false;
      error: string;
    };

export const loginAdminAPI = async (
  phone: string,
  password: string,
  rememberMe = false,
): Promise<LoginResponse> => {
  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        phone,
        password,
        rememberMe,
      }),
    });

    return (await response.json()) as LoginResponse;
  } catch (error: unknown) {
    console.error("Login request failed:", error);

    return {
      status: "Error",
      message: "Unable to connect to the server.",
    };
  }
};

export const getCurrentUserAPI = async (): Promise<CurrentUserResponse> => {
  try {
    const response = await fetch("/api/auth/me", {
      cache: "no-store",
    });

    return (await response.json()) as CurrentUserResponse;
  } catch (error: unknown) {
    console.error("Current user request failed:", error);

    return {
      success: false,
      error: "Unable to load the current user.",
    };
  }
};

export const logoutAPI = async (): Promise<boolean> => {
  try {
    const response = await fetch("/api/logout", {
      method: "POST",
    });

    return response.ok;
  } catch (error) {
    console.error("Logout request failed:", error);

    return false;
  }
};

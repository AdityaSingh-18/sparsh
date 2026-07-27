export type UserRole =
  | "superadmin"
  | "manager"
  | "worker";

export type LoginUser = {
  id: number;
  name: string;
  phone: string;
  role: UserRole | string;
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

export type LoginResponse =
  | LoginSuccessResponse
  | LoginErrorResponse;

export const loginAdminAPI = async (
  phone: string,
  password: string,
): Promise<LoginResponse> => {
  try {
    const response = await fetch(
      "/api/login",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify({
          phone,
          password,
        }),
      },
    );

    return (await response.json()) as LoginResponse;
  } catch (error: unknown) {
    console.error(
      "Login request failed:",
      error,
    );

    return {
      status: "Error",
      message:
        "Unable to connect to the server.",
    };
  }
}
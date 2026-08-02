import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: "Logged out successfully.",
  });

  for (const name of [
    "authToken",
    "panel_session",
    "role",
    "token",
    "user",
  ]) {
    response.cookies.set({
      name,
      value: "",
      path: "/",
      maxAge: 0,
      sameSite: "lax",
      httpOnly:
        name === "authToken" ||
        name === "panel_session",
      secure:
        process.env.NODE_ENV ===
        "production",
    });
  }

  return response;
}

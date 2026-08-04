import type { ReactNode } from "react";

import { requirePermissionPage } from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function RoomsLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requirePermissionPage("rooms", "view");

  return children;
}

import type { ReactNode } from "react";

import { requirePermissionPage } from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function InventoryLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requirePermissionPage("inventory", "view");

  return children;
}

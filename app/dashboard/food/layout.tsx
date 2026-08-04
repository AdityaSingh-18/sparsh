import type { ReactNode } from "react";

import { requirePermissionPage } from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function FoodMenuLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requirePermissionPage("food_menu", "view");

  return children;
}

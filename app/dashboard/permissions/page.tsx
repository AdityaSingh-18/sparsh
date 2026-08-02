import ManagerPermissionsTable from "../../Component/admin/permissions/ManagerPermissionsTable";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function PermissionsPage() {
  await requireAdminPage();

  return <ManagerPermissionsTable />;
}

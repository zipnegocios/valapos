import { redirect } from "next/navigation";
import { getContainer } from "@/infrastructure/container";
import { AdminDashboardClient } from "@/presentation/components/admin/AdminDashboardClient";
import { getAuthenticatedAdmin } from "@/presentation/http/auth-helpers";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const container = getContainer();
  return (
    <AdminDashboardClient
      admin={admin}
      initialStorageProvider={container.storageProvider}
    />
  );
}

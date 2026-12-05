import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/presentation/components/admin/AdminLoginForm";
import { getAuthenticatedAdmin } from "@/presentation/http/auth-helpers";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const admin = await getAuthenticatedAdmin();
  if (admin) {
    redirect("/admin");
  }
  return <AdminLoginForm />;
}

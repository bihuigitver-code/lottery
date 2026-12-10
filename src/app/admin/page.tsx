import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { Loader2 } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { isSiteEnabled } from "@/lib/site-status";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

async function AdminAuthGate() {
  if (!(await isSiteEnabled())) {
    notFound();
  }
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return <AdminDashboardClient admin={session} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        </div>
      }
    >
      <AdminAuthGate />
    </Suspense>
  );
}

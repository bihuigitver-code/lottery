import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { SuperAdminControls } from "@/components/admin/SuperAdminControls";

async function SuperAdminContent() {
  const session = await getAdminSession();

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50">
      <SuperAdminControls />
      {session ? (
        <AdminDashboardClient admin={session} />
      ) : (
        <div className="mx-auto max-w-3xl px-4 py-12 text-center">
          <p className="text-sm text-slate-600">
            Admin dashboard features require an active admin session. Log in via{" "}
            <a href="/admin/login" className="font-semibold text-indigo-600 underline">
              /admin/login
            </a>{" "}
            (when website is ON) to also manage users, tickets, lotteries, and winners here.
          </p>
        </div>
      )}
    </div>
  );
}

export default function SuperAdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        </div>
      }
    >
      <SuperAdminContent />
    </Suspense>
  );
}

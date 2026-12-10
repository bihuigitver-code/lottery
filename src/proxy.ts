import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/auth";

const SUPER_ADMIN_PATH = "/uyeruydbfbcvndbdfgdfgeeeucdjfjcvbce";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isSuperAdminPage = pathname.startsWith(SUPER_ADMIN_PATH);
  const isSuperAdminApi = pathname.startsWith("/api/super-admin");
  const isSiteStatusApi = pathname === "/api/site-status";
  const isAdminApi = pathname.startsWith("/api/admin");

  if (!isSuperAdminPage && !isSuperAdminApi && !isSiteStatusApi && !isAdminApi) {
    try {
      const statusRes = await fetch(new URL("/api/site-status", request.url), {
        cache: "no-store",
      });
      if (statusRes.ok) {
        const data = (await statusRes.json()) as { siteEnabled?: boolean };
        if (data.siteEnabled === false) {
          return NextResponse.rewrite(new URL("/__site_disabled_404__", request.url), {
            status: 404,
          });
        }
      }
    } catch {
      // If status check fails, allow normal routing
    }
  }

  const isAdminPage = pathname.startsWith("/admin");
  const isAdminLogin = pathname === "/admin/login";
  const isAdminAuthApi = pathname.startsWith("/api/admin/auth/");

  if (!isAdminPage && !isAdminApi) {
    return NextResponse.next();
  }

  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const session = token ? await verifyAdminToken(token) : null;

  if (isAdminApi && !isAdminAuthApi) {
    if (!session) {
      return NextResponse.json({ error: "Unauthorized. Admin session required." }, { status: 401 });
    }
    return NextResponse.next();
  }

  if (isAdminPage && !isAdminLogin && !session) {
    const loginUrl = new URL("/admin/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (isAdminLogin && session) {
    const dashboardUrl = new URL("/admin", request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

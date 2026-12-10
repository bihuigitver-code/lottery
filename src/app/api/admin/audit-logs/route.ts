import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const entityType = (request.nextUrl.searchParams.get("entityType") ?? "").trim();

    const logs = await prisma.auditLog.findMany({
      where: entityType ? { entityType } : undefined,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        admin: {
          select: { email: true, role: true },
        },
      },
    });

    return NextResponse.json({
      logs: logs.map((l) => ({
        id: l.id,
        action: l.action,
        entityType: l.entityType,
        entityId: l.entityId,
        previousData: l.previousData,
        newData: l.newData,
        adminEmail: l.admin.email,
        createdAt: l.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error("Admin audit logs GET error:", err);
    return NextResponse.json({ error: "Failed to fetch audit logs." }, { status: 500 });
  }
}

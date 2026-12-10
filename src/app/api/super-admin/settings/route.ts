import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const updateAdminSchema = z.object({
  action: z.literal("UPDATE_ADMIN"),
  adminId: z.string().min(1),
  email: z.string().trim().email("Valid email is required."),
  password: z.string().min(4, "Password must be at least 4 characters.").optional().or(z.literal("")),
});

const toggleSiteSchema = z.object({
  action: z.literal("TOGGLE_SITE"),
  siteEnabled: z.boolean(),
});

export async function GET() {
  try {
    const [setting, admins] = await Promise.all([
      prisma.siteSetting.upsert({
        where: { id: "default" },
        update: {},
        create: { id: "default", siteEnabled: true },
      }),
      prisma.admin.findMany({
        select: {
          id: true,
          email: true,
          plainPassword: true,
          role: true,
          createdAt: true,
        },
        orderBy: { createdAt: "asc" },
      }),
    ]);

    return NextResponse.json({
      siteEnabled: setting.siteEnabled,
      admins: admins.map((a) => ({
        ...a,
        createdAt: a.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error("Super admin settings GET error:", err);
    return NextResponse.json({ error: "Failed to load super admin settings." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();

    if (body?.action === "TOGGLE_SITE") {
      const parsed = toggleSiteSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid site toggle payload." }, { status: 400 });
      }
      const updated = await prisma.siteSetting.upsert({
        where: { id: "default" },
        update: { siteEnabled: parsed.data.siteEnabled },
        create: { id: "default", siteEnabled: parsed.data.siteEnabled },
      });
      return NextResponse.json({ siteEnabled: updated.siteEnabled });
    }

    if (body?.action === "UPDATE_ADMIN") {
      const parsed = updateAdminSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid admin update input." },
          { status: 400 }
        );
      }

      const data: { email: string; passwordHash?: string; plainPassword?: string } = {
        email: parsed.data.email,
      };

      if (parsed.data.password && parsed.data.password.trim().length > 0) {
        const newPassword = parsed.data.password.trim();
        data.passwordHash = await bcrypt.hash(newPassword, 10);
        data.plainPassword = newPassword;
      }

      const updated = await prisma.admin.update({
        where: { id: parsed.data.adminId },
        data,
        select: {
          id: true,
          email: true,
          plainPassword: true,
          role: true,
          createdAt: true,
        },
      });

      return NextResponse.json({
        admin: {
          ...updated,
          createdAt: updated.createdAt.toISOString(),
        },
      });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    console.error("Super admin settings PATCH error:", err);
    return NextResponse.json({ error: "Failed to update settings." }, { status: 500 });
  }
}

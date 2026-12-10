import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { normalizeMobileInput } from "@/lib/utils";

const patchUserSchema = z.union([
  z.object({
    action: z.literal("RESTORE"),
  }),
  z.object({
    action: z.literal("UPDATE").optional(),
    name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
    mobileNumber: z
      .string()
      .trim()
      .transform((v) => normalizeMobileInput(v))
      .refine((v) => /^\d{7,15}$/.test(v), "Mobile number must be 7 to 15 digits."),
  }),
]);

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi();
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = patchUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid user data." },
        { status: 400 }
      );
    }

    const previous = await prisma.user.findUnique({ where: { id } });
    if (!previous) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (parsed.data.action === "RESTORE") {
      if (!previous.deletedAt) {
        return NextResponse.json({ error: "User is already active." }, { status: 400 });
      }

      const restored = await prisma.$transaction(async (tx) => {
        const u = await tx.user.update({
          where: { id },
          data: { deletedAt: null },
        });
        await recordAuditLog(
          {
            adminId: session.adminId,
            action: "RESTORE_USER",
            entityType: "User",
            entityId: id,
            previousData: {
              name: previous.name,
              mobileNumber: previous.mobileNumber,
              deletedAt: previous.deletedAt?.toISOString() ?? null,
            },
            newData: {
              name: u.name,
              mobileNumber: u.mobileNumber,
              deletedAt: null,
            },
          },
          tx
        );
        return u;
      });

      return NextResponse.json({ user: restored });
    }

    const { name, mobileNumber } = parsed.data;

    const duplicate = await prisma.user.findFirst({
      where: {
        mobileNumber,
        NOT: { id },
      },
    });
    if (duplicate) {
      return NextResponse.json(
        { error: "Another user already uses this mobile number." },
        { status: 409 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const u = await tx.user.update({
        where: { id },
        data: {
          name,
          mobileNumber,
        },
      });
      await recordAuditLog(
        {
          adminId: session.adminId,
          action: "UPDATE_USER",
          entityType: "User",
          entityId: id,
          previousData: { name: previous.name, mobileNumber: previous.mobileNumber },
          newData: { name: u.name, mobileNumber: u.mobileNumber },
        },
        tx
      );
      return u;
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("Admin user PATCH error:", err);
    return NextResponse.json({ error: "Failed to update user." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi();
  if (error) return error;

  try {
    const { id } = await context.params;
    const existing = await prisma.user.findUnique({
      where: { id },
      include: { _count: { select: { tickets: true } } },
    });
    if (!existing) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }
    if (existing.deletedAt) {
      return NextResponse.json({ error: "User is already soft-deleted." }, { status: 400 });
    }

    const deletedAt = new Date();

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id },
        data: { deletedAt },
      });
      await recordAuditLog(
        {
          adminId: session.adminId,
          action: "SOFT_DELETE_USER",
          entityType: "User",
          entityId: id,
          previousData: {
            name: existing.name,
            mobileNumber: existing.mobileNumber,
            deletedAt: null,
            preservedTicketsCount: existing._count.tickets,
          },
          newData: {
            name: existing.name,
            mobileNumber: existing.mobileNumber,
            deletedAt: deletedAt.toISOString(),
          },
        },
        tx
      );
    });

    return NextResponse.json({ success: true, deletedAt: deletedAt.toISOString() });
  } catch (err) {
    console.error("Admin user DELETE (soft) error:", err);
    return NextResponse.json({ error: "Failed to soft-delete user." }, { status: 500 });
  }
}

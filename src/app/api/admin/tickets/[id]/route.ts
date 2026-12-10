import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const updateTicketSchema = z.object({
  ticketNumber: z
    .string()
    .trim()
    .min(3)
    .max(40)
    .regex(/^[A-Za-z0-9\-_]+$/, "Invalid ticket number format.")
    .optional(),
  userId: z.string().min(1).optional(),
  lotteryId: z.string().min(1).optional(),
  ticketPrice: z.coerce.number().positive().optional(),
  assignedLotteryNumber: z.string().trim().max(40).nullable().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi();
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateTicketSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid ticket update." },
        { status: 400 }
      );
    }

    const previous = await prisma.ticket.findUnique({ where: { id } });
    if (!previous) {
      return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
    }

    if (parsed.data.ticketNumber) {
      const dup = await prisma.ticket.findFirst({
        where: {
          ticketNumber: { equals: parsed.data.ticketNumber, mode: "insensitive" },
          NOT: { id },
        },
      });
      if (dup) {
        return NextResponse.json(
          { error: `Ticket number "${parsed.data.ticketNumber}" already exists.` },
          { status: 409 }
        );
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const next = await tx.ticket.update({
        where: { id },
        data: {
          ...(parsed.data.ticketNumber !== undefined
            ? { ticketNumber: parsed.data.ticketNumber.toUpperCase() }
            : {}),
          ...(parsed.data.userId !== undefined ? { userId: parsed.data.userId } : {}),
          ...(parsed.data.lotteryId !== undefined ? { lotteryId: parsed.data.lotteryId } : {}),
          ...(parsed.data.ticketPrice !== undefined
            ? { ticketPrice: parsed.data.ticketPrice }
            : {}),
          ...(parsed.data.assignedLotteryNumber !== undefined
            ? { assignedLotteryNumber: parsed.data.assignedLotteryNumber || null }
            : {}),
        },
      });
      await recordAuditLog(
        {
          adminId: session.adminId,
          action: "UPDATE_TICKET",
          entityType: "Ticket",
          entityId: id,
          previousData: {
            ticketNumber: previous.ticketNumber,
            userId: previous.userId,
            lotteryId: previous.lotteryId,
            ticketPrice: Number(previous.ticketPrice),
            assignedLotteryNumber: previous.assignedLotteryNumber,
          },
          newData: {
            ticketNumber: next.ticketNumber,
            userId: next.userId,
            lotteryId: next.lotteryId,
            ticketPrice: Number(next.ticketPrice),
            assignedLotteryNumber: next.assignedLotteryNumber,
          },
        },
        tx
      );
      return next;
    });

    return NextResponse.json({
      ticket: { ...updated, ticketPrice: Number(updated.ticketPrice) },
    });
  } catch (err) {
    console.error("Admin ticket PATCH error:", err);
    return NextResponse.json({ error: "Failed to update ticket." }, { status: 500 });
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
    const existing = await prisma.ticket.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.ticket.delete({ where: { id } });
      await recordAuditLog(
        {
          adminId: session.adminId,
          action: "DELETE_TICKET",
          entityType: "Ticket",
          entityId: id,
          previousData: {
            ticketNumber: existing.ticketNumber,
            userId: existing.userId,
            lotteryId: existing.lotteryId,
            ticketPrice: Number(existing.ticketPrice),
            status: existing.status,
          },
        },
        tx
      );
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Admin ticket DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete ticket." }, { status: 500 });
  }
}

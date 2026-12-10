import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const updateLotterySchema = z.object({
  lotteryName: z.string().trim().min(3).max(120).optional(),
  drawDate: z
    .string()
    .refine((v) => !Number.isNaN(Date.parse(v)), "Invalid draw date.")
    .optional(),
  ticketPrice: z.coerce.number().positive().optional(),
  status: z.enum(["ACTIVE", "COMPLETED"]).optional(),
  resultPublished: z.boolean().optional(),
  finalizePendingTickets: z.boolean().optional(),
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
    const parsed = updateLotterySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid lottery update." },
        { status: 400 }
      );
    }

    const previous = await prisma.lottery.findUnique({ where: { id } });
    if (!previous) {
      return NextResponse.json({ error: "Lottery draw not found." }, { status: 404 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const next = await tx.lottery.update({
        where: { id },
        data: {
          ...(parsed.data.lotteryName !== undefined
            ? { lotteryName: parsed.data.lotteryName }
            : {}),
          ...(parsed.data.drawDate !== undefined
            ? { drawDate: new Date(parsed.data.drawDate) }
            : {}),
          ...(parsed.data.ticketPrice !== undefined
            ? { ticketPrice: parsed.data.ticketPrice }
            : {}),
          ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
          ...(parsed.data.resultPublished !== undefined
            ? { resultPublished: parsed.data.resultPublished }
            : {}),
        },
      });

      let finalizedCount = 0;
      if (parsed.data.resultPublished === true && parsed.data.finalizePendingTickets === true) {
        const res = await tx.ticket.updateMany({
          where: {
            lotteryId: id,
            status: "PENDING",
          },
          data: {
            status: "NOT_WINNER",
          },
        });
        finalizedCount = res.count;
      }

      const action =
        parsed.data.resultPublished !== undefined &&
        parsed.data.resultPublished !== previous.resultPublished
          ? parsed.data.resultPublished
            ? "PUBLISH_LOTTERY_RESULTS"
            : "HIDE_LOTTERY_RESULTS"
          : "UPDATE_LOTTERY";

      await recordAuditLog(
        {
          adminId: session.adminId,
          action,
          entityType: "Lottery",
          entityId: id,
          previousData: {
            lotteryName: previous.lotteryName,
            drawDate: previous.drawDate.toISOString(),
            ticketPrice: Number(previous.ticketPrice),
            status: previous.status,
            resultPublished: previous.resultPublished,
          },
          newData: {
            lotteryName: next.lotteryName,
            drawDate: next.drawDate.toISOString(),
            ticketPrice: Number(next.ticketPrice),
            status: next.status,
            resultPublished: next.resultPublished,
            finalizedPendingCount: finalizedCount,
          },
        },
        tx
      );

      return next;
    });

    return NextResponse.json({
      lottery: {
        ...updated,
        ticketPrice: Number(updated.ticketPrice),
        drawDate: updated.drawDate.toISOString(),
      },
    });
  } catch (err) {
    console.error("Admin lottery PATCH error:", err);
    return NextResponse.json({ error: "Failed to update lottery draw." }, { status: 500 });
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
    const existing = await prisma.lottery.findUnique({
      where: { id },
      include: { _count: { select: { tickets: true } } },
    });

    if (!existing) {
      return NextResponse.json({ error: "Lottery draw not found." }, { status: 404 });
    }

    if (existing._count.tickets > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete "${existing.lotteryName}" because it still has ${existing._count.tickets} ticket(s). Reassign or delete those tickets first.`,
        },
        { status: 409 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.lottery.delete({ where: { id } });
      await recordAuditLog(
        {
          adminId: session.adminId,
          action: "DELETE_LOTTERY",
          entityType: "Lottery",
          entityId: id,
          previousData: {
            lotteryName: existing.lotteryName,
            drawDate: existing.drawDate.toISOString(),
            ticketPrice: Number(existing.ticketPrice),
          },
        },
        tx
      );
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Admin lottery DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete lottery draw." }, { status: 500 });
  }
}

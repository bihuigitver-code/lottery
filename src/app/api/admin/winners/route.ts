import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const assignWinnerSchema = z.object({
  ticketId: z.string().min(1, "Ticket ID is required."),
  assignedLotteryNumber: z.string().trim().max(40).optional().nullable(),
  isWinner: z.boolean(),
  winningAmount: z.coerce.number().min(0, "Winning amount cannot be negative."),
  publishLotteryResult: z.boolean().optional().default(true),
});

export async function POST(request: NextRequest) {
  const { session, error } = await requireAdminApi();
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = assignWinnerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid winner payload." },
        { status: 400 }
      );
    }

    const { ticketId, assignedLotteryNumber, isWinner, winningAmount, publishLotteryResult } =
      parsed.data;

    if (isWinner && winningAmount <= 0) {
      return NextResponse.json(
        { error: "Winning prize amount must be greater than 0 when marking as Winner." },
        { status: 400 }
      );
    }

    const normalizedAmount = isWinner ? winningAmount : 0;

    const existing = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: { winner: true, lottery: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedTicket = await tx.ticket.update({
        where: { id: ticketId },
        data: {
          ...(assignedLotteryNumber !== undefined
            ? { assignedLotteryNumber: assignedLotteryNumber || null }
            : {}),
          status: isWinner ? "WINNER" : "NOT_WINNER",
        },
      });

      const updatedWinner = await tx.winner.upsert({
        where: { ticketId },
        create: {
          ticketId,
          isWinner,
          winningAmount: normalizedAmount,
          assignedAt: new Date(),
        },
        update: {
          isWinner,
          winningAmount: normalizedAmount,
          assignedAt: new Date(),
        },
      });

      if (publishLotteryResult && !existing.lottery.resultPublished) {
        await tx.lottery.update({
          where: { id: existing.lotteryId },
          data: {
            resultPublished: true,
            status: "COMPLETED",
          },
        });
      }

      const wasWinner = existing.winner?.isWinner === true || existing.status === "WINNER";
      const action = isWinner
        ? wasWinner
          ? "UPDATE_WINNER"
          : "ASSIGN_WINNER"
        : wasWinner
          ? "REVOKE_WINNER"
          : "MARK_NOT_WINNER";

      await recordAuditLog(
        {
          adminId: session.adminId,
          action,
          entityType: "Winner",
          entityId: ticketId,
          previousData: {
            ticketNumber: existing.ticketNumber,
            assignedLotteryNumber: existing.assignedLotteryNumber,
            status: existing.status,
            isWinner: existing.winner?.isWinner ?? false,
            winningAmount: existing.winner ? Number(existing.winner.winningAmount) : 0,
            lotteryResultPublished: existing.lottery.resultPublished,
          },
          newData: {
            ticketNumber: updatedTicket.ticketNumber,
            assignedLotteryNumber: updatedTicket.assignedLotteryNumber,
            status: updatedTicket.status,
            isWinner: updatedWinner.isWinner,
            winningAmount: Number(updatedWinner.winningAmount),
            lotteryResultPublished: publishLotteryResult
              ? true
              : existing.lottery.resultPublished,
          },
        },
        tx
      );

      return { updatedTicket, updatedWinner };
    });

    return NextResponse.json({
      ticket: {
        ...result.updatedTicket,
        ticketPrice: Number(result.updatedTicket.ticketPrice),
      },
      winner: {
        ...result.updatedWinner,
        winningAmount: Number(result.updatedWinner.winningAmount),
      },
    });
  } catch (err) {
    console.error("Admin winners POST error:", err);
    return NextResponse.json({ error: "Failed to save winner assignment." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const { session, error } = await requireAdminApi();
  if (error) return error;

  try {
    const ticketId = request.nextUrl.searchParams.get("ticketId") ?? "";
    if (!ticketId) {
      return NextResponse.json({ error: "ticketId query param is required." }, { status: 400 });
    }

    const existing = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: { winner: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      if (existing.winner) {
        await tx.winner.delete({ where: { ticketId } });
      }
      await tx.ticket.update({
        where: { id: ticketId },
        data: { status: "PENDING" },
      });
      await recordAuditLog(
        {
          adminId: session.adminId,
          action: "REVOKE_TO_PENDING",
          entityType: "Winner",
          entityId: ticketId,
          previousData: {
            ticketNumber: existing.ticketNumber,
            status: existing.status,
            isWinner: existing.winner?.isWinner ?? false,
            winningAmount: existing.winner ? Number(existing.winner.winningAmount) : 0,
          },
          newData: {
            ticketNumber: existing.ticketNumber,
            status: "PENDING",
            isWinner: false,
            winningAmount: 0,
          },
        },
        tx
      );
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Admin winners DELETE error:", err);
    return NextResponse.json({ error: "Failed to revoke result assignment." }, { status: 500 });
  }
}

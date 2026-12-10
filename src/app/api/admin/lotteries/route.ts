import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const lotterySchema = z.object({
  lotteryName: z.string().trim().min(3, "Lottery name must be at least 3 characters.").max(120),
  drawDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Invalid draw date."),
  ticketPrice: z.coerce.number().positive("Ticket price must be greater than 0."),
  status: z.enum(["ACTIVE", "COMPLETED"]).default("ACTIVE"),
  resultPublished: z.boolean().default(false),
});

export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const lotteries = await prisma.lottery.findMany({
      orderBy: { drawDate: "desc" },
      include: {
        tickets: {
          select: {
            id: true,
            ticketPrice: true,
            status: true,
            winner: {
              select: {
                isWinner: true,
                winningAmount: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({
      lotteries: lotteries.map((l) => ({
        id: l.id,
        lotteryName: l.lotteryName,
        drawDate: l.drawDate.toISOString(),
        ticketPrice: Number(l.ticketPrice),
        status: l.status,
        resultPublished: l.resultPublished,
        createdAt: l.createdAt.toISOString(),
        updatedAt: l.updatedAt.toISOString(),
        ticketCount: l.tickets.length,
        collections: l.tickets.reduce((sum, t) => sum + Number(t.ticketPrice), 0),
        winnerCount: l.tickets.filter((t) => t.status === "WINNER" && t.winner?.isWinner).length,
        pendingCount: l.tickets.filter((t) => t.status === "PENDING").length,
        prizeMoney: l.tickets.reduce(
          (sum, t) =>
            sum + (t.status === "WINNER" && t.winner?.isWinner ? Number(t.winner.winningAmount) : 0),
          0
        ),
      })),
    });
  } catch (err) {
    console.error("Admin lotteries GET error:", err);
    return NextResponse.json({ error: "Failed to load lotteries." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { session, error } = await requireAdminApi();
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = lotterySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid lottery input." },
        { status: 400 }
      );
    }

    const lottery = await prisma.$transaction(async (tx) => {
      const created = await tx.lottery.create({
        data: {
          lotteryName: parsed.data.lotteryName,
          drawDate: new Date(parsed.data.drawDate),
          ticketPrice: parsed.data.ticketPrice,
          status: parsed.data.status,
          resultPublished: parsed.data.resultPublished,
        },
      });
      await recordAuditLog(
        {
          adminId: session.adminId,
          action: "CREATE_LOTTERY",
          entityType: "Lottery",
          entityId: created.id,
          newData: {
            lotteryName: created.lotteryName,
            drawDate: created.drawDate.toISOString(),
            ticketPrice: Number(created.ticketPrice),
            status: created.status,
            resultPublished: created.resultPublished,
          },
        },
        tx
      );
      return created;
    });

    return NextResponse.json(
      {
        lottery: {
          ...lottery,
          ticketPrice: Number(lottery.ticketPrice),
          drawDate: lottery.drawDate.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Admin lotteries POST error:", err);
    return NextResponse.json({ error: "Failed to create lottery draw." }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const createTicketSchema = z.object({
  ticketNumber: z
    .string()
    .trim()
    .min(3, "Ticket number must be at least 3 characters.")
    .max(40)
    .regex(/^[A-Za-z0-9\-_]+$/, "Ticket number may only contain letters, numbers, '-' or '_'."),
  userId: z.string().min(1, "User is required."),
  lotteryId: z.string().min(1, "Lottery draw is required."),
  ticketPrice: z.coerce.number().positive("Ticket price must be positive."),
  assignedLotteryNumber: z
    .string()
    .trim()
    .max(40)
    .optional()
    .nullable(),
});

export async function GET(request: NextRequest) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const search = (request.nextUrl.searchParams.get("search") ?? "").trim();
    const lotteryId = (request.nextUrl.searchParams.get("lotteryId") ?? "").trim();
    const status = (request.nextUrl.searchParams.get("status") ?? "").trim();

    const tickets = await prisma.ticket.findMany({
      where: {
        ...(lotteryId ? { lotteryId } : {}),
        ...(status && ["PENDING", "WINNER", "NOT_WINNER"].includes(status)
          ? { status: status as "PENDING" | "WINNER" | "NOT_WINNER" }
          : {}),
        ...(search
          ? {
              OR: [
                { ticketNumber: { contains: search, mode: "insensitive" } },
                { assignedLotteryNumber: { contains: search, mode: "insensitive" } },
                { user: { name: { contains: search, mode: "insensitive" } } },
                { user: { mobileNumber: { contains: search, mode: "insensitive" } } },
              ],
            }
          : {}),
      },
      include: {
        user: { select: { id: true, name: true, mobileNumber: true } },
        lottery: {
          select: {
            id: true,
            lotteryName: true,
            drawDate: true,
            ticketPrice: true,
            status: true,
            resultPublished: true,
          },
        },
        winner: {
          select: {
            id: true,
            isWinner: true,
            winningAmount: true,
            assignedAt: true,
            updatedAt: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      tickets: tickets.map((t) => ({
        id: t.id,
        ticketNumber: t.ticketNumber,
        userId: t.userId,
        lotteryId: t.lotteryId,
        ticketPrice: Number(t.ticketPrice),
        assignedLotteryNumber: t.assignedLotteryNumber,
        status: t.status,
        createdAt: t.createdAt.toISOString(),
        updatedAt: t.updatedAt.toISOString(),
        user: t.user,
        lottery: {
          ...t.lottery,
          ticketPrice: Number(t.lottery.ticketPrice),
          drawDate: t.lottery.drawDate.toISOString(),
        },
        winner: t.winner
          ? {
              ...t.winner,
              winningAmount: Number(t.winner.winningAmount),
              assignedAt: t.winner.assignedAt.toISOString(),
              updatedAt: t.winner.updatedAt.toISOString(),
            }
          : null,
      })),
    });
  } catch (err) {
    console.error("Admin tickets GET error:", err);
    return NextResponse.json({ error: "Failed to fetch tickets." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { session, error } = await requireAdminApi();
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = createTicketSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid ticket data." },
        { status: 400 }
      );
    }

    const existing = await prisma.ticket.findFirst({
      where: {
        ticketNumber: {
          equals: parsed.data.ticketNumber,
          mode: "insensitive",
        },
      },
    });
    if (existing) {
      return NextResponse.json(
        { error: `Ticket number "${parsed.data.ticketNumber}" already exists.` },
        { status: 409 }
      );
    }

    const [user, lottery] = await Promise.all([
      prisma.user.findUnique({ where: { id: parsed.data.userId } }),
      prisma.lottery.findUnique({ where: { id: parsed.data.lotteryId } }),
    ]);

    if (!user || user.deletedAt) {
      return NextResponse.json(
        { error: "Selected user does not exist or is soft-deleted." },
        { status: 404 }
      );
    }
    if (!lottery) {
      return NextResponse.json({ error: "Selected lottery draw does not exist." }, { status: 404 });
    }

    const ticket = await prisma.$transaction(async (tx) => {
      const created = await tx.ticket.create({
        data: {
          ticketNumber: parsed.data.ticketNumber.toUpperCase(),
          userId: parsed.data.userId,
          lotteryId: parsed.data.lotteryId,
          ticketPrice: parsed.data.ticketPrice,
          assignedLotteryNumber: parsed.data.assignedLotteryNumber || null,
          status: "PENDING",
        },
      });
      await recordAuditLog(
        {
          adminId: session.adminId,
          action: "CREATE_TICKET",
          entityType: "Ticket",
          entityId: created.id,
          newData: {
            ticketNumber: created.ticketNumber,
            userId: created.userId,
            lotteryId: created.lotteryId,
            ticketPrice: Number(created.ticketPrice),
            assignedLotteryNumber: created.assignedLotteryNumber,
          },
        },
        tx
      );
      return created;
    });

    return NextResponse.json(
      {
        ticket: {
          ...ticket,
          ticketPrice: Number(ticket.ticketPrice),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Admin tickets POST error:", err);
    return NextResponse.json({ error: "Failed to create ticket." }, { status: 500 });
  }
}

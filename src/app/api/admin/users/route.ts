import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { normalizeMobileInput } from "@/lib/utils";

const userSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
  mobileNumber: z
    .string()
    .trim()
    .transform((v) => normalizeMobileInput(v))
    .refine((v) => /^\d{7,15}$/.test(v), "Mobile number must be 7 to 15 digits."),
});

export async function GET(request: NextRequest) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const search = (request.nextUrl.searchParams.get("search") ?? "").trim();
    const filter = (request.nextUrl.searchParams.get("filter") ?? "active").trim();
    const normalizedDigits = normalizeMobileInput(search);

    const statusWhere =
      filter === "deleted"
        ? { deletedAt: { not: null } }
        : filter === "all"
          ? {}
          : { deletedAt: null };

    const searchWhere = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            {
              mobileNumber: {
                contains: normalizedDigits || search,
                mode: "insensitive" as const,
              },
            },
            {
              tickets: {
                some: {
                  ticketNumber: { contains: search, mode: "insensitive" as const },
                },
              },
            },
          ],
        }
      : {};

    const [users, activeCount, deletedCount] = await Promise.all([
      prisma.user.findMany({
        where: {
          ...statusWhere,
          ...searchWhere,
        },
        include: {
          tickets: {
            include: {
              lottery: {
                select: { id: true, lotteryName: true, resultPublished: true },
              },
              winner: {
                select: { isWinner: true, winningAmount: true },
              },
            },
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.user.count({ where: { deletedAt: { not: null } } }),
    ]);

    return NextResponse.json({
      counts: {
        active: activeCount,
        deleted: deletedCount,
      },
      users: users.map((u) => ({
        id: u.id,
        name: u.name,
        mobileNumber: u.mobileNumber,
        pendingPaymentTicket: u.pendingPaymentTicket ?? null,
        pendingPaymentAmount: u.pendingPaymentAmount ? Number(u.pendingPaymentAmount) : null,
        deletedAt: u.deletedAt ? u.deletedAt.toISOString() : null,
        createdAt: u.createdAt.toISOString(),
        updatedAt: u.updatedAt.toISOString(),
        ticketCount: u.tickets.length,
        totalSpent: u.tickets.reduce((s, t) => s + Number(t.ticketPrice), 0),
        totalWon: u.tickets.reduce(
          (s, t) =>
            s + (t.status === "WINNER" && t.winner?.isWinner ? Number(t.winner.winningAmount) : 0),
          0
        ),
        tickets: u.tickets.map((t) => ({
          id: t.id,
          ticketNumber: t.ticketNumber,
          ticketPrice: Number(t.ticketPrice),
          assignedLotteryNumber: t.assignedLotteryNumber,
          status: t.status,
          lotteryName: t.lottery.lotteryName,
          resultPublished: t.lottery.resultPublished,
          winningAmount: t.winner?.isWinner ? Number(t.winner.winningAmount) : 0,
        })),
      })),
    });
  } catch (err) {
    console.error("Admin users GET error:", err);
    return NextResponse.json({ error: "Failed to fetch users." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { session, error } = await requireAdminApi();
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = userSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid user input." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { mobileNumber: parsed.data.mobileNumber },
    });
    if (existing) {
      return NextResponse.json(
        {
          error: existing.deletedAt
            ? "This mobile number belongs to a soft-deleted user. Restore them from the Deleted Users view."
            : "A user with this mobile number already exists.",
        },
        { status: 409 }
      );
    }

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: parsed.data.name,
          mobileNumber: parsed.data.mobileNumber,
        },
      });
      await recordAuditLog(
        {
          adminId: session.adminId,
          action: "CREATE_USER",
          entityType: "User",
          entityId: created.id,
          newData: { name: created.name, mobileNumber: created.mobileNumber },
        },
        tx
      );
      return created;
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    console.error("Admin users POST error:", err);
    return NextResponse.json({ error: "Failed to create user." }, { status: 500 });
  }
}

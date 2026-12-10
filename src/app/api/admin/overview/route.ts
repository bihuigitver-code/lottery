import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const [
      totalUsers,
      totalTickets,
      ticketCollectionsAgg,
      totalWinners,
      prizeMoneyAgg,
      pendingResults,
      winnerTicketsCount,
      notWinnerTicketsCount,
      lotteries,
      recentAuditLogs,
    ] = await Promise.all([
      prisma.user.count({
        where: { deletedAt: null },
      }),
      prisma.ticket.count(),
      prisma.ticket.aggregate({
        _sum: { ticketPrice: true },
      }),
      prisma.winner.count({
        where: {
          isWinner: true,
          ticket: { status: "WINNER" },
        },
      }),
      prisma.winner.aggregate({
        where: {
          isWinner: true,
          ticket: { status: "WINNER" },
        },
        _sum: { winningAmount: true },
      }),
      prisma.ticket.count({
        where: {
          OR: [{ status: "PENDING" }, { lottery: { resultPublished: false } }],
        },
      }),
      prisma.ticket.count({
        where: {
          status: "WINNER",
          lottery: { resultPublished: true },
        },
      }),
      prisma.ticket.count({
        where: {
          status: "NOT_WINNER",
          lottery: { resultPublished: true },
        },
      }),
      prisma.lottery.findMany({
        orderBy: { drawDate: "desc" },
        include: {
          tickets: {
            select: {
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
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        include: {
          admin: {
            select: { email: true },
          },
        },
      }),
    ]);

    const lotteryBreakdown = lotteries.map((l) => {
      const collections = l.tickets.reduce((sum, t) => sum + Number(t.ticketPrice), 0);
      const winners = l.tickets.filter(
        (t) => t.status === "WINNER" && t.winner?.isWinner
      ).length;
      const prizeMoney = l.tickets.reduce(
        (sum, t) =>
          sum + (t.status === "WINNER" && t.winner?.isWinner ? Number(t.winner.winningAmount) : 0),
        0
      );

      return {
        id: l.id,
        lotteryName: l.lotteryName,
        drawDate: l.drawDate.toISOString(),
        status: l.status,
        resultPublished: l.resultPublished,
        ticketCount: l.tickets.length,
        collections,
        winnerCount: winners,
        prizeMoney,
      };
    });

    return NextResponse.json({
      stats: {
        totalUsers,
        totalTickets,
        totalCollections: Number(ticketCollectionsAgg._sum.ticketPrice ?? 0),
        totalWinners,
        totalPrizeMoney: Number(prizeMoneyAgg._sum.winningAmount ?? 0),
        pendingResults,
      },
      statusDistribution: {
        winners: winnerTicketsCount,
        notWinners: notWinnerTicketsCount,
        pending: pendingResults,
      },
      lotteryBreakdown,
      recentAuditLogs: recentAuditLogs.map((log) => ({
        id: log.id,
        action: log.action,
        entityType: log.entityType,
        entityId: log.entityId,
        adminEmail: log.admin.email,
        createdAt: log.createdAt.toISOString(),
        newData: log.newData,
      })),
    });
  } catch (err) {
    console.error("Admin overview error:", err);
    return NextResponse.json({ error: "Failed to load overview metrics." }, { status: 500 });
  }
}

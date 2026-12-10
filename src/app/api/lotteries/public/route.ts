import { NextResponse, connection } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  await connection();
  try {
    const lotteries = await prisma.lottery.findMany({
      orderBy: { drawDate: "desc" },
      take: 6,
      select: {
        id: true,
        lotteryName: true,
        drawDate: true,
        ticketPrice: true,
        status: true,
        resultPublished: true,
        _count: {
          select: { tickets: true },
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
        ticketCount: l._count.tickets,
      })),
    });
  } catch (error) {
    console.error("Public lotteries fetch error:", error);
    return NextResponse.json({ lotteries: [] }, { status: 200 });
  }
}

import { NextRequest, NextResponse, connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializePublicTicket, validateSearchInput } from "@/lib/utils";

export async function GET(request: NextRequest) {
  await connection();
  try {
    const rawQuery = request.nextUrl.searchParams.get("q") ?? "";
    const validation = validateSearchInput(rawQuery);

    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error ?? "Invalid search query." },
        { status: 400 }
      );
    }

    const { trimmed, normalizedMobile, isLikelyMobile } = validation;

    const tickets = await prisma.ticket.findMany({
      where: {
        user: {
          deletedAt: null,
        },
        OR: [
          {
            ticketNumber: {
              equals: trimmed,
              mode: "insensitive",
            },
          },
          ...(isLikelyMobile
            ? [
                {
                  user: {
                    mobileNumber: normalizedMobile,
                    deletedAt: null,
                  },
                },
              ]
            : [
                {
                  user: {
                    mobileNumber: trimmed,
                    deletedAt: null,
                  },
                },
              ]),
        ],
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            mobileNumber: true,
            pendingPaymentTicket: true,
            pendingPaymentAmount: true,
          },
        },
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
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const serialized = tickets.map((t) => serializePublicTicket(t));

    let pendingPayment: { ticketNumber: string | null; amount: number } | null = null;
    if (tickets[0]?.user) {
      const u = tickets[0].user as {
        pendingPaymentTicket?: string | null;
        pendingPaymentAmount?: unknown;
      };
      const amt = Number(u.pendingPaymentAmount ?? 0);
      if (amt > 0) {
        pendingPayment = {
          ticketNumber: u.pendingPaymentTicket ?? null,
          amount: amt,
        };
      }
    } else if (isLikelyMobile && normalizedMobile) {
      const matchedUser = await prisma.user.findFirst({
        where: { mobileNumber: normalizedMobile, deletedAt: null },
        select: { pendingPaymentTicket: true, pendingPaymentAmount: true },
      });
      const amt = Number(matchedUser?.pendingPaymentAmount ?? 0);
      if (amt > 0) {
        pendingPayment = {
          ticketNumber: matchedUser?.pendingPaymentTicket ?? null,
          amount: amt,
        };
      }
    }

    return NextResponse.json({
      query: trimmed,
      count: serialized.length,
      tickets: serialized,
      pendingPayment,
    });
  } catch (error) {
    console.error("Public ticket search error:", error);
    return NextResponse.json(
      {
        error:
          "We are unable to complete your ticket check right now. Please try again in a moment.",
      },
      { status: 503 }
    );
  }
}

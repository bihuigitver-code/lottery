import { NextRequest, NextResponse, connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { maskMobileNumber, validateSearchInput } from "@/lib/utils";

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

    // 1. Try matching a user via ticketNumber first
    const matchedTicket = await prisma.ticket.findFirst({
      where: {
        ticketNumber: {
          equals: trimmed,
          mode: "insensitive",
        },
        user: {
          deletedAt: null,
        },
      },
      select: {
        user: {
          select: {
            id: true,
            name: true,
            mobileNumber: true,
            pendingPaymentTicket: true,
            pendingPaymentAmount: true,
          },
        },
      },
    });

    // 2. Otherwise match directly by mobile number
    const matchedUser =
      matchedTicket?.user ??
      (await prisma.user.findFirst({
        where: {
          deletedAt: null,
          mobileNumber: isLikelyMobile ? normalizedMobile : trimmed,
        },
        select: {
          id: true,
          name: true,
          mobileNumber: true,
          pendingPaymentTicket: true,
          pendingPaymentAmount: true,
        },
      }));

    if (!matchedUser) {
      return NextResponse.json({
        hasNotice: false,
        userName: null,
        maskedMobile: null,
        duesAmount: 0,
        duesReason: null,
      });
    }

    const duesAmount = Number(matchedUser.pendingPaymentAmount ?? 0);
    const duesReason = matchedUser.pendingPaymentTicket?.trim() || null;
    const hasNotice = duesAmount > 0 || Boolean(duesReason);

    return NextResponse.json({
      hasNotice,
      userName: matchedUser.name,
      maskedMobile: maskMobileNumber(matchedUser.mobileNumber),
      duesAmount,
      duesReason,
    });
  } catch (error) {
    console.error("Dues notice GET error:", error);
    return NextResponse.json(
      { error: "Unable to load notice board details right now." },
      { status: 503 }
    );
  }
}

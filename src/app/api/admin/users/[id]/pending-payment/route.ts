import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

const schema = z.object({
  pendingPaymentTicket: z.string().trim().nullable().optional(),
  pendingPaymentAmount: z.union([z.number(), z.string(), z.null()]).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid pending payment input." }, { status: 400 });
    }

    const rawAmount = parsed.data.pendingPaymentAmount;
    const numericAmount =
      rawAmount === null || rawAmount === undefined || rawAmount === ""
        ? null
        : Number(rawAmount);

    if (numericAmount !== null && (!Number.isFinite(numericAmount) || numericAmount < 0)) {
      return NextResponse.json({ error: "Amount must be 0 or greater." }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        pendingPaymentTicket: parsed.data.pendingPaymentTicket || null,
        pendingPaymentAmount: numericAmount,
      },
      select: {
        id: true,
        pendingPaymentTicket: true,
        pendingPaymentAmount: true,
      },
    });

    return NextResponse.json({
      user: {
        ...updated,
        pendingPaymentAmount: updated.pendingPaymentAmount
          ? Number(updated.pendingPaymentAmount)
          : null,
      },
    });
  } catch (err) {
    console.error("Pending payment PATCH error:", err);
    return NextResponse.json({ error: "Failed to save pending payment." }, { status: 500 });
  }
}

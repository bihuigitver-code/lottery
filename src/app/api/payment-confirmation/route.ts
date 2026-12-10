import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, processName, customerName } = body as {
      amount?: string | number;
      processName?: string;
      customerName?: string;
    };

    const recipientEmail =
      process.env.PAYMENT_CONFIRMATION_EMAIL ||
      process.env.ADMIN_EMAIL ||
      process.env.SUPPORT_EMAIL ||
      "";

    console.info("[PaymentConfirmation]", {
      to: recipientEmail || "(not configured in .env)",
      amount,
      processName,
      customerName,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({
      ok: true,
      notified: Boolean(recipientEmail),
    });
  } catch (err) {
    console.error("Payment confirmation API error:", err);
    return NextResponse.json({ error: "Failed to process confirmation." }, { status: 500 });
  }
}

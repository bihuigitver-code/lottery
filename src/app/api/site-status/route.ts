import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { id: "default" },
      select: { siteEnabled: true },
    });
    return NextResponse.json({ siteEnabled: setting?.siteEnabled ?? true });
  } catch {
    return NextResponse.json({ siteEnabled: true });
  }
}

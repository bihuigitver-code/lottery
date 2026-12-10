import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const { session, error } = await requireAdminApi();
  if (error) return error;
  return NextResponse.json({ admin: session });
}

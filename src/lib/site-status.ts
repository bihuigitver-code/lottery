import { prisma } from "@/lib/prisma";

export async function isSiteEnabled(): Promise<boolean> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { id: "default" },
      select: { siteEnabled: true },
    });
    return setting?.siteEnabled ?? true;
  } catch {
    return true;
  }
}

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

interface AuditInput {
  adminId: string;
  action: string;
  entityType: string;
  entityId: string;
  previousData?: unknown;
  newData?: unknown;
}

type DbClient = Prisma.TransactionClient | typeof prisma;

export async function recordAuditLog(input: AuditInput, db: DbClient = prisma) {
  await db.auditLog.create({
    data: {
      adminId: input.adminId,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      previousData:
        input.previousData !== undefined
          ? (JSON.parse(JSON.stringify(input.previousData)) as Prisma.InputJsonValue)
          : Prisma.JsonNull,
      newData:
        input.newData !== undefined
          ? (JSON.parse(JSON.stringify(input.newData)) as Prisma.InputJsonValue)
          : Prisma.JsonNull,
    },
  });
}

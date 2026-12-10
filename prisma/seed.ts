import { PrismaClient, LotteryStatus, TicketStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@lottoverify.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123456";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash,
      role: "SUPER_ADMIN",
    },
  });

  // Lotteries
  const monsoonDraw = await prisma.lottery.upsert({
    where: { id: "lot-monsoon-2026" },
    update: {},
    create: {
      id: "lot-monsoon-2026",
      lotteryName: "Grand Monsoon Bumper 2026",
      drawDate: new Date("2026-11-15T18:00:00.000Z"),
      ticketPrice: 500,
      status: LotteryStatus.COMPLETED,
      resultPublished: true,
    },
  });

  const weeklyDraw = await prisma.lottery.upsert({
    where: { id: "lot-weekly-42" },
    update: {},
    create: {
      id: "lot-weekly-42",
      lotteryName: "Golden Horizon Weekly #42",
      drawDate: new Date("2026-12-01T18:00:00.000Z"),
      ticketPrice: 250,
      status: LotteryStatus.COMPLETED,
      resultPublished: true,
    },
  });

  const megaDraw = await prisma.lottery.upsert({
    where: { id: "lot-mega-2026" },
    update: {},
    create: {
      id: "lot-mega-2026",
      lotteryName: "Midnight Mega Jackpot 2026",
      drawDate: new Date("2026-12-28T18:00:00.000Z"),
      ticketPrice: 1000,
      status: LotteryStatus.ACTIVE,
      resultPublished: false,
    },
  });

  // Users
  const aarav = await prisma.user.upsert({
    where: { mobileNumber: "9876543210" },
    update: {},
    create: { name: "Aarav Sharma", mobileNumber: "9876543210" },
  });

  const priya = await prisma.user.upsert({
    where: { mobileNumber: "9820112233" },
    update: {},
    create: { name: "Priya Nair", mobileNumber: "9820112233" },
  });

  const rohan = await prisma.user.upsert({
    where: { mobileNumber: "9123456780" },
    update: {},
    create: { name: "Rohan Verma", mobileNumber: "9123456780" },
  });

  const sneha = await prisma.user.upsert({
    where: { mobileNumber: "9988776655" },
    update: {},
    create: { name: "Sneha Iyer", mobileNumber: "9988776655" },
  });

  // Tickets
  const t1 = await prisma.ticket.upsert({
    where: { ticketNumber: "LV-2026-1001" },
    update: {},
    create: {
      ticketNumber: "LV-2026-1001",
      userId: aarav.id,
      lotteryId: monsoonDraw.id,
      ticketPrice: 500,
      assignedLotteryNumber: "GM-8842",
      status: TicketStatus.WINNER,
    },
  });

  await prisma.winner.upsert({
    where: { ticketId: t1.id },
    update: {},
    create: {
      ticketId: t1.id,
      isWinner: true,
      winningAmount: 250000,
    },
  });

  const t2 = await prisma.ticket.upsert({
    where: { ticketNumber: "LV-2026-1002" },
    update: {},
    create: {
      ticketNumber: "LV-2026-1002",
      userId: priya.id,
      lotteryId: monsoonDraw.id,
      ticketPrice: 500,
      assignedLotteryNumber: "GM-3109",
      status: TicketStatus.NOT_WINNER,
    },
  });

  await prisma.winner.upsert({
    where: { ticketId: t2.id },
    update: {},
    create: {
      ticketId: t2.id,
      isWinner: false,
      winningAmount: 0,
    },
  });

  const t3 = await prisma.ticket.upsert({
    where: { ticketNumber: "LV-2026-2001" },
    update: {},
    create: {
      ticketNumber: "LV-2026-2001",
      userId: rohan.id,
      lotteryId: weeklyDraw.id,
      ticketPrice: 250,
      assignedLotteryNumber: "GH-5510",
      status: TicketStatus.WINNER,
    },
  });

  await prisma.winner.upsert({
    where: { ticketId: t3.id },
    update: {},
    create: {
      ticketId: t3.id,
      isWinner: true,
      winningAmount: 50000,
    },
  });

  await prisma.ticket.upsert({
    where: { ticketNumber: "LV-2026-3001" },
    update: {},
    create: {
      ticketNumber: "LV-2026-3001",
      userId: aarav.id,
      lotteryId: megaDraw.id,
      ticketPrice: 1000,
      assignedLotteryNumber: "MJ-7741",
      status: TicketStatus.PENDING,
    },
  });

  await prisma.ticket.upsert({
    where: { ticketNumber: "LV-2026-3002" },
    update: {},
    create: {
      ticketNumber: "LV-2026-3002",
      userId: sneha.id,
      lotteryId: megaDraw.id,
      ticketPrice: 1000,
      assignedLotteryNumber: "MJ-1920",
      status: TicketStatus.PENDING,
    },
  });

  const existingLogs = await prisma.auditLog.count();
  if (existingLogs === 0) {
    await prisma.auditLog.createMany({
      data: [
        {
          adminId: admin.id,
          action: "ASSIGN_WINNER",
          entityType: "Winner",
          entityId: t1.id,
          previousData: { status: "PENDING", isWinner: false, winningAmount: 0 },
          newData: {
            ticketNumber: "LV-2026-1001",
            assignedLotteryNumber: "GM-8842",
            isWinner: true,
            winningAmount: 250000,
          },
        },
        {
          adminId: admin.id,
          action: "ASSIGN_WINNER",
          entityType: "Winner",
          entityId: t3.id,
          previousData: { status: "PENDING", isWinner: false, winningAmount: 0 },
          newData: {
            ticketNumber: "LV-2026-2001",
            assignedLotteryNumber: "GH-5510",
            isWinner: true,
            winningAmount: 50000,
          },
        },
      ],
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

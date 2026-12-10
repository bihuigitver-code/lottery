export interface AdminUserItem {
  id: string;
  name: string;
  mobileNumber: string;
  pendingPaymentTicket?: string | null;
  pendingPaymentAmount?: number | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  ticketCount: number;
  totalSpent: number;
  totalWon: number;
  tickets: Array<{
    id: string;
    ticketNumber: string;
    ticketPrice: number;
    assignedLotteryNumber: string | null;
    status: "PENDING" | "WINNER" | "NOT_WINNER";
    lotteryName: string;
    resultPublished: boolean;
    winningAmount: number;
  }>;
}

export interface AdminLotteryItem {
  id: string;
  lotteryName: string;
  drawDate: string;
  ticketPrice: number;
  status: "ACTIVE" | "COMPLETED";
  resultPublished: boolean;
  createdAt: string;
  updatedAt: string;
  ticketCount: number;
  collections: number;
  winnerCount: number;
  pendingCount: number;
  prizeMoney: number;
}

export interface AdminTicketItem {
  lotteryName: any;
  id: string;
  ticketNumber: string;
  userId: string;
  lotteryId: string;
  ticketPrice: number;
  assignedLotteryNumber: string | null;
  status: "PENDING" | "WINNER" | "NOT_WINNER";
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    mobileNumber: string;
  };
  lottery: {
    id: string;
    lotteryName: string;
    drawDate: string;
    ticketPrice: number;
    status: "ACTIVE" | "COMPLETED";
    resultPublished: boolean;
  };
  winner: {
    id: string;
    isWinner: boolean;
    winningAmount: number;
    assignedAt: string;
    updatedAt: string;
  } | null;
}

export interface AdminAuditLogItem {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  previousData: unknown;
  newData: unknown;
  adminEmail: string;
  createdAt: string;
}

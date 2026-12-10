export type PublicResultState = "WINNER" | "NOT_WINNER" | "PENDING";

export interface TicketWithRelations {
  id: string;
  ticketNumber: string;
  ticketPrice: unknown;
  assignedLotteryNumber: string | null;
  status: "PENDING" | "WINNER" | "NOT_WINNER";
  createdAt: Date;
  user: {
    id: string;
    name: string;
    mobileNumber: string;
  };
  lottery: {
    id: string;
    lotteryName: string;
    drawDate: Date;
    ticketPrice: unknown;
    status: "ACTIVE" | "COMPLETED";
    resultPublished: boolean;
  };
  winner: {
    id: string;
    isWinner: boolean;
    winningAmount: unknown;
    assignedAt: Date;
  } | null;
}

export function maskMobileNumber(mobile: string): string {
  const cleaned = mobile.trim();
  if (cleaned.length <= 4) return "••••";
  if (cleaned.length <= 7) {
    return `${cleaned.slice(0, 1)}${"•".repeat(cleaned.length - 3)}${cleaned.slice(-2)}`;
  }
  return `${cleaned.slice(0, 2)}${"•".repeat(cleaned.length - 6)}${cleaned.slice(-4)}`;
}

export function formatCurrency(value: number | string | null | undefined): string {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return "₹0.00";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatDate(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "N/A";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function normalizeMobileInput(raw: string): string {
  return raw.replace(/[\s\-()+]/g, "");
}

export function validateSearchInput(raw: string): {
  valid: boolean;
  trimmed: string;
  normalizedMobile: string;
  isLikelyMobile: boolean;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      trimmed: "",
      normalizedMobile: "",
      isLikelyMobile: false,
      error: "Please enter a Ticket Number or Mobile Number.",
    };
  }
  if (trimmed.length < 4 || trimmed.length > 40) {
    return {
      valid: false,
      trimmed,
      normalizedMobile: "",
      isLikelyMobile: false,
      error: "Search query must be between 4 and 40 characters.",
    };
  }

  const normalizedMobile = normalizeMobileInput(trimmed);
  const isDigitsOnly = /^\d{7,15}$/.test(normalizedMobile);
  const isTicketFormat = /^[A-Za-z0-9\-_]{4,40}$/.test(trimmed);

  if (!isDigitsOnly && !isTicketFormat) {
    return {
      valid: false,
      trimmed,
      normalizedMobile,
      isLikelyMobile: false,
      error: "Enter a valid Ticket Number (letters, numbers, hyphens) or 7-15 digit Mobile Number.",
    };
  }

  return {
    valid: true,
    trimmed,
    normalizedMobile,
    isLikelyMobile: isDigitsOnly,
  };
}

/**
 * Strictly enforces that a ticket is NEVER shown as a winner unless:
 * 1. The lottery draw results are published (resultPublished === true)
 * 2. The ticket status is explicitly WINNER
 * 3. The Winner record exists with isWinner === true
 */
export function resolvePublicTicketState(ticket: TicketWithRelations): {
  resultState: PublicResultState;
  winningAmount: number;
} {
  if (!ticket.lottery.resultPublished || ticket.status === "PENDING") {
    return { resultState: "PENDING", winningAmount: 0 };
  }

  if (ticket.status === "WINNER" && ticket.winner?.isWinner === true) {
    return {
      resultState: "WINNER",
      winningAmount: Number(ticket.winner.winningAmount ?? 0),
    };
  }

  return { resultState: "NOT_WINNER", winningAmount: 0 };
}

export function serializePublicTicket(ticket: TicketWithRelations) {
  const { resultState, winningAmount } = resolvePublicTicketState(ticket);
  const adminWinningAmount = ticket.winner?.isWinner
    ? Number(ticket.winner.winningAmount ?? 0)
    : 0;
  return {
    id: ticket.id,
    ticketNumber: ticket.ticketNumber,
    ticketPrice: Number(ticket.ticketPrice),
    assignedLotteryNumber: ticket.assignedLotteryNumber,
    resultState,
    winningAmount,
    adminWinningAmount,
    purchasedAt: ticket.createdAt.toISOString(),
    user: {
      name: ticket.user.name,
      maskedMobile: maskMobileNumber(ticket.user.mobileNumber),
    },
    lottery: {
      id: ticket.lottery.id,
      lotteryName: ticket.lottery.lotteryName,
      drawDate: ticket.lottery.drawDate.toISOString(),
      status: ticket.lottery.status,
      resultPublished: ticket.lottery.resultPublished,
    },
  };
}

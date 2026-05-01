import { CashTransactionType, Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

type RecordCashTransactionInput = {
  sessionId: string;
  transactionType: CashTransactionType;
  amount: number;
  description: string;
  referenceNumber?: string;
  invoiceId?: string;
  notes?: string;
  performedById?: string;
  fiscalResponse?: Prisma.InputJsonValue;
};

async function syncSessionTotals(sessionId: string) {
  const transactions = await prisma.cashTransaction.findMany({
    where: { sessionId },
    select: {
      transactionType: true,
      amount: true
    }
  });

  const totals = transactions.reduce(
    (acc, transaction) => {
      const amount = Number(transaction.amount);

      if (transaction.transactionType === CashTransactionType.SALE) {
        acc.cashSalesTotal += amount;
      }

      if (transaction.transactionType === CashTransactionType.CASH_IN) {
        acc.cashInTotal += amount;
      }

      if (transaction.transactionType === CashTransactionType.CASH_OUT) {
        acc.cashOutTotal += amount;
      }

      return acc;
    },
    {
      cashSalesTotal: 0,
      cashInTotal: 0,
      cashOutTotal: 0
    }
  );

  const session = await prisma.cashSession.findUnique({
    where: { id: sessionId },
    select: { openingBalance: true }
  });

  if (!session) {
    return;
  }

  const expectedBalance =
    Number(session.openingBalance) + totals.cashSalesTotal + totals.cashInTotal - totals.cashOutTotal;

  await prisma.cashSession.update({
    where: { id: sessionId },
    data: {
      cashSalesTotal: totals.cashSalesTotal,
      cashInTotal: totals.cashInTotal,
      cashOutTotal: totals.cashOutTotal,
      expectedBalance
    }
  });
}

export async function recordCashTransaction(input: RecordCashTransactionInput) {
  const transaction = await prisma.cashTransaction.create({
    data: {
      sessionId: input.sessionId,
      transactionType: input.transactionType,
      amount: input.amount,
      description: input.description,
      referenceNumber: input.referenceNumber,
      invoiceId: input.invoiceId,
      notes: input.notes,
      performedById: input.performedById,
      fiscalResponse: input.fiscalResponse
    }
  });

  await syncSessionTotals(input.sessionId);
  return transaction;
}

export async function getOpenCashSession() {
  return prisma.cashSession.findFirst({
    where: { status: "OPEN" },
    orderBy: { openedAt: "desc" }
  });
}

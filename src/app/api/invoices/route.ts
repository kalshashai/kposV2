import { CashTransactionType, PaymentMethod } from "@prisma/client";
import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { getOpenCashSession, recordCashTransaction } from "@/lib/cash";
import { executeFiscalCommand, extractFiscalInvoiceNumber, generateInvoiceXml } from "@/lib/fiscal";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

type InvoiceBody = {
  invoiceNumber?: string;
  paymentMethod?: PaymentMethod;
  printImmediately?: boolean;
  customer?: {
    name?: string;
    address?: string;
    taxId?: string;
    postalCode?: string;
    city?: string;
  };
  items?: Array<{
    itemId: string;
    quantity: number;
  }>;
};

function getTaxRate(group: string) {
  if (group === "E") return 0.17;
  if (group === "M") return 0.05;
  return 0;
}

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ success: false, error: "Authentication required." }, { status: 401 });
  }

  if (!session.user.isAdmin && !hasPermission(session.user.permissions, PERMISSIONS.invoices.create)) {
    return NextResponse.json({ success: false, error: "Missing invoice.create permission." }, { status: 403 });
  }

  const body = (await request.json()) as InvoiceBody;
  const requestedItems = body.items?.filter((item) => item.quantity > 0) ?? [];

  if (!requestedItems.length) {
    return NextResponse.json({ success: false, error: "No items provided." }, { status: 400 });
  }

  const itemRecords = await prisma.item.findMany({
    where: {
      id: {
        in: requestedItems.map((item) => item.itemId)
      }
    }
  });

  const lines = requestedItems
    .map((requested) => {
      const item = itemRecords.find((record) => record.id === requested.itemId);
      if (!item) {
        return null;
      }

      const quantity = Number(requested.quantity);
      const unitPrice = Number(item.price);
      const lineTotal = quantity * unitPrice;

      return {
        item,
        quantity,
        unitPrice,
        lineTotal
      };
    })
    .filter(
      (
        line
      ): line is {
        item: (typeof itemRecords)[number];
        quantity: number;
        unitPrice: number;
        lineTotal: number;
      } => Boolean(line)
    );

  if (!lines.length) {
    return NextResponse.json({ success: false, error: "Selected items were not found." }, { status: 400 });
  }

  const totalAmount = lines.reduce((acc, line) => acc + line.lineTotal, 0);
  const taxAmount = lines.reduce((acc, line) => acc + line.lineTotal * getTaxRate(line.item.taxGroup), 0);
  const invoiceNumber = body.invoiceNumber?.trim() || `INV-${Date.now()}`;
  const paymentMethod = body.paymentMethod ?? PaymentMethod.CASH;

  const invoice = await prisma.invoice.create({
    data: {
      uniqueInvoiceNumber: invoiceNumber,
      paymentMethod,
      totalAmount,
      taxAmount,
      customerName: body.customer?.name?.trim() || null,
      customerAddress: body.customer?.address?.trim() || null,
      customerTaxId: body.customer?.taxId?.trim() || null,
      customerPostalCode: body.customer?.postalCode?.trim() || null,
      customerCity: body.customer?.city?.trim() || null,
      paymentStatus: paymentMethod === PaymentMethod.CASH ? "PAID" : "UNPAID",
      createdById: session.user.id,
      updatedById: session.user.id,
      items: {
        create: lines.map((line) => ({
          itemId: line.item.id,
          itemCode: line.item.itemCode,
          itemName: line.item.itemName,
          quantity: line.quantity,
          unitOfMeasure: line.item.unitOfMeasure,
          unitPrice: line.unitPrice,
          taxGroup: line.item.taxGroup,
          discountPercentage: 0,
          totalAmount: line.lineTotal
        }))
      }
    },
    include: {
      items: true
    }
  });

  const openSession = await getOpenCashSession();
  if (openSession && paymentMethod === PaymentMethod.CASH) {
    await recordCashTransaction({
      sessionId: openSession.id,
      transactionType: CashTransactionType.SALE,
      amount: totalAmount,
      description: `Sale ${invoice.uniqueInvoiceNumber}`,
      referenceNumber: invoice.uniqueInvoiceNumber,
      invoiceId: invoice.id,
      performedById: session.user.id
    });
  }

  let fiscalInvoiceNumber: string | null = null;

  if (body.printImmediately && (session.user.isAdmin || hasPermission(session.user.permissions, PERMISSIONS.invoices.print))) {
    const fiscal = await executeFiscalCommand({
      operation: "print_invoice",
      endpoint: "StampatiFiskalniRacun",
      xml: generateInvoiceXml({
        invoiceNumber: invoice.uniqueInvoiceNumber,
        paymentMethod: invoice.paymentMethod,
        customer: {
          name: invoice.customerName,
          address: invoice.customerAddress,
          taxId: invoice.customerTaxId,
          postalCode: invoice.customerPostalCode,
          city: invoice.customerCity
        },
        items: invoice.items.map((item) => ({
          itemCode: item.itemCode,
          itemName: item.itemName,
          quantity: Number(item.quantity),
          unitOfMeasure: item.unitOfMeasure,
          unitPrice: Number(item.unitPrice),
          taxGroup: item.taxGroup,
          discountPercentage: Number(item.discountPercentage)
        }))
      }),
      triggeredById: session.user.id
    });

    fiscalInvoiceNumber = extractFiscalInvoiceNumber(fiscal.body);

    await prisma.invoice.update({
      where: { id: invoice.id },
      data: {
        status: fiscal.success ? "PRINTED" : "FAILED",
        fiscalInvoiceNumber,
        fiscalResponse: fiscal,
        printedAt: fiscal.success ? new Date() : null,
        printedById: fiscal.success ? session.user.id : null
      }
    });
  }

  return NextResponse.json({
    success: true,
    invoiceId: invoice.id,
    invoiceNumber: invoice.uniqueInvoiceNumber,
    fiscalInvoiceNumber
  });
}

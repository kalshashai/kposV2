"use server";

import bcrypt from "bcryptjs";
import {
  CashSessionStatus,
  CashTransactionType,
  ItemStatus,
  PaymentMethod,
  Prisma,
  TaskReportType,
  TaskScheduleType
} from "@prisma/client";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { requirePermission, requireSession } from "@/lib/session";
import { getOpenCashSession, recordCashTransaction } from "@/lib/cash";
import {
  executeFiscalCommand,
  extractFiscalInvoiceNumber,
  generateCashMovementXml,
  generateDuplicateXml,
  generateInvoiceXml,
  generateReportXml
} from "@/lib/fiscal";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function optionalText(formData: FormData, key: string) {
  const value = text(formData, key);
  return value || null;
}

function numberValue(formData: FormData, key: string, fallback = 0) {
  const value = Number(formData.get(key));
  return Number.isFinite(value) ? value : fallback;
}

function revalidateAdminPages() {
  revalidatePath("/dashboard");
  revalidatePath("/inventory");
  revalidatePath("/invoices");
  revalidatePath("/cash-register");
  revalidatePath("/scheduler");
  revalidatePath("/reports");
  revalidatePath("/users");
}

export async function createCategory(formData: FormData) {
  await requirePermission(PERMISSIONS.categories.create);

  const name = text(formData, "name");
  if (!name) {
    return;
  }

  const count = await prisma.category.count();

  await prisma.category.create({
    data: {
      categoryNumber: count + 1,
      name,
      description: optionalText(formData, "description"),
      color: text(formData, "color") || "#1f8a70",
      icon: text(formData, "icon") || "package",
      sortOrder: count + 1,
      isActive: formData.get("isActive") === "on"
    }
  });

  revalidateAdminPages();
}

export async function deleteCategory(formData: FormData) {
  await requirePermission(PERMISSIONS.categories.delete);
  const categoryId = text(formData, "categoryId");
  if (!categoryId) {
    return;
  }

  await prisma.category.delete({
    where: { id: categoryId }
  });

  revalidateAdminPages();
}

export async function createItem(formData: FormData) {
  await requirePermission(PERMISSIONS.items.create);

  const itemName = text(formData, "itemName");
  if (!itemName) {
    return;
  }

  const itemCode = text(formData, "itemCode") || `SKU-${Date.now()}`;

  await prisma.item.create({
    data: {
      itemCode,
      itemName,
      price: numberValue(formData, "price"),
      unitOfMeasure: text(formData, "unitOfMeasure") || "kom",
      taxGroup: text(formData, "taxGroup") || "E",
      plu: text(formData, "plu") ? numberValue(formData, "plu") : null,
      stockQuantity: numberValue(formData, "stockQuantity", 0),
      status: (text(formData, "status") || "ADDED") as ItemStatus,
      photoUrl: optionalText(formData, "photoUrl"),
      categoryId: optionalText(formData, "categoryId")
    }
  });

  revalidateAdminPages();
}

export async function deleteItem(formData: FormData) {
  await requirePermission(PERMISSIONS.items.delete);
  const itemId = text(formData, "itemId");
  if (!itemId) {
    return;
  }

  await prisma.item.delete({
    where: { id: itemId }
  });

  revalidateAdminPages();
}

export async function openCashSession(formData: FormData) {
  const session = await requirePermission(PERMISSIONS.cash.open);
  const existing = await getOpenCashSession();
  if (existing) {
    return;
  }

  const openingBalance = numberValue(formData, "openingBalance");
  const sessionNumber = `SES-${new Date().toISOString().replaceAll(/[-:TZ.]/g, "").slice(0, 14)}`;

  const created = await prisma.cashSession.create({
    data: {
      sessionNumber,
      openingBalance,
      expectedBalance: openingBalance,
      status: CashSessionStatus.OPEN,
      notes: optionalText(formData, "notes"),
      openedById: session.user.id
    }
  });

  await recordCashTransaction({
    sessionId: created.id,
    transactionType: CashTransactionType.OPENING,
    amount: openingBalance,
    description: "Opening balance",
    performedById: session.user.id
  });

  revalidateAdminPages();
}

export async function closeCashSession(formData: FormData) {
  const session = await requirePermission(PERMISSIONS.cash.close);
  const sessionId = text(formData, "sessionId");
  const closingBalance = numberValue(formData, "closingBalance");

  if (!sessionId) {
    return;
  }

  const current = await prisma.cashSession.findUnique({
    where: { id: sessionId }
  });

  if (!current) {
    return;
  }

  const expectedBalance = Number(current.expectedBalance ?? 0);
  const difference = closingBalance - expectedBalance;

  await prisma.cashSession.update({
    where: { id: sessionId },
    data: {
      status: CashSessionStatus.CLOSED,
      closedAt: new Date(),
      closedById: session.user.id,
      closingBalance,
      difference,
      notes: optionalText(formData, "notes") ?? current.notes
    }
  });

  await recordCashTransaction({
    sessionId,
    transactionType: CashTransactionType.CLOSING,
    amount: closingBalance,
    description: "Closing balance",
    performedById: session.user.id
  });

  revalidateAdminPages();
}

export async function createCashMovement(formData: FormData) {
  const session = await requirePermission(PERMISSIONS.cash.create);
  const openSession = await getOpenCashSession();

  if (!openSession) {
    return;
  }

  const movement = text(formData, "movement");
  const amount = numberValue(formData, "amount");
  const paymentMethod = (text(formData, "paymentMethod") || "CASH") as PaymentMethod;
  const description = text(formData, "description") || (movement === "cash_in" ? "Cash in" : "Cash out");

  const endpoint = movement === "cash_in" ? "UnosNovca" : "PovratNovca";
  const xml = generateCashMovementXml(movement === "cash_in" ? "cash_in" : "cash_out", amount, paymentMethod);
  const fiscal = await executeFiscalCommand({
    operation: movement,
    endpoint,
    xml,
    triggeredById: session.user.id
  });

  await recordCashTransaction({
    sessionId: openSession.id,
    transactionType:
      movement === "cash_in" ? CashTransactionType.CASH_IN : CashTransactionType.CASH_OUT,
    amount,
    description,
    performedById: session.user.id,
    notes: fiscal.success ? "Fiscal printer acknowledged movement." : fiscal.body,
    fiscalResponse: fiscal as Prisma.InputJsonValue
  });

  revalidateAdminPages();
}

export async function createScheduledTask(formData: FormData) {
  await requirePermission(PERMISSIONS.scheduler.create);

  const name = text(formData, "name");
  if (!name) {
    return;
  }

  const scheduleDays = text(formData, "scheduleDays")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  const monthlyDates = text(formData, "monthlyDates")
    .split(",")
    .map((part) => Number(part.trim()))
    .filter((value) => Number.isFinite(value) && value > 0);

  await prisma.scheduledTask.create({
    data: {
      name,
      scheduleType: (text(formData, "scheduleType") || "DAILY") as TaskScheduleType,
      reportType: (text(formData, "reportType") || "DAILY") as TaskReportType,
      scheduleTime: text(formData, "scheduleTime") || "09:00",
      scheduleDays,
      scheduledDate: text(formData, "scheduledDate") ? new Date(text(formData, "scheduledDate")) : null,
      monthlyDates,
      params: {
        startDate: optionalText(formData, "startDate"),
        endDate: optionalText(formData, "endDate")
      },
      enabled: formData.get("enabled") === "on"
    }
  });

  revalidateAdminPages();
}

export async function toggleScheduledTask(formData: FormData) {
  await requirePermission(PERMISSIONS.scheduler.update);
  const taskId = text(formData, "taskId");
  if (!taskId) {
    return;
  }

  const existing = await prisma.scheduledTask.findUnique({ where: { id: taskId } });
  if (!existing) {
    return;
  }

  await prisma.scheduledTask.update({
    where: { id: taskId },
    data: { enabled: !existing.enabled }
  });

  revalidateAdminPages();
}

export async function deleteScheduledTask(formData: FormData) {
  await requirePermission(PERMISSIONS.scheduler.delete);
  const taskId = text(formData, "taskId");
  if (!taskId) {
    return;
  }

  await prisma.scheduledTask.delete({ where: { id: taskId } });
  revalidateAdminPages();
}

export async function printInvoiceAction(formData: FormData) {
  const session = await requirePermission(PERMISSIONS.invoices.print);
  const invoiceId = text(formData, "invoiceId");
  if (!invoiceId) {
    return;
  }

  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: { items: true }
  });

  if (!invoice || invoice.status === "PRINTED") {
    return;
  }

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

  await prisma.invoice.update({
    where: { id: invoice.id },
    data: {
      status: fiscal.success ? "PRINTED" : "FAILED",
      fiscalInvoiceNumber: fiscal.success ? extractFiscalInvoiceNumber(fiscal.body) : invoice.fiscalInvoiceNumber,
      fiscalResponse: fiscal as Prisma.InputJsonValue,
      printedAt: fiscal.success ? new Date() : invoice.printedAt,
      printedById: fiscal.success ? session.user.id : invoice.printedById,
      updatedById: session.user.id
    }
  });

  revalidateAdminPages();
}

export async function executePrinterAction(formData: FormData) {
  const session = await requireSession();

  const action = text(formData, "action");
  let endpoint = "";
  let xml = "";
  let requiredPermission: string = PERMISSIONS.reports.state;

  switch (action) {
    case "daily-report":
      requiredPermission = PERMISSIONS.reports.daily;
      endpoint = "StampatiDnevniIzvjestaj";
      xml = generateReportXml("daily");
      break;
    case "periodic-report":
      requiredPermission = PERMISSIONS.reports.periodic;
      endpoint = "StampatiPeriodicniIzvjestaj";
      xml = generateReportXml("periodic", {
        startDate: text(formData, "startDate"),
        endDate: text(formData, "endDate")
      });
      break;
    case "state-report":
      requiredPermission = PERMISSIONS.reports.state;
      endpoint = "StampatiPresjekStanja";
      xml = generateReportXml("state");
      break;
    case "non-fiscal":
      requiredPermission = PERMISSIONS.reports.state;
      endpoint = "StampatiNefiskalniDokument";
      xml = generateReportXml("non_fiscal", {
        text: text(formData, "text")
      });
      break;
    case "display-text":
      requiredPermission = PERMISSIONS.reports.state;
      endpoint = "UpisiNaDisplej";
      xml = generateReportXml("display", {
        line1: text(formData, "line1"),
        line2: text(formData, "line2")
      });
      break;
    case "duplicate-fiscal":
      requiredPermission = PERMISSIONS.reports.duplicates;
      endpoint = "StampatiDuplikatFiskalnogRacuna";
      xml = generateDuplicateXml("fiscal_receipt", text(formData, "documentNumber"));
      break;
    case "duplicate-reclaimed":
      requiredPermission = PERMISSIONS.reports.duplicates;
      endpoint = "StampatiDuplikatReklamiranogRacuna";
      xml = generateDuplicateXml("reclaimed_receipt", text(formData, "documentNumber"));
      break;
    case "duplicate-x":
      requiredPermission = PERMISSIONS.reports.duplicates;
      endpoint = "StampatiDuplikatPresjekaStanja";
      xml = generateDuplicateXml("x_report");
      break;
    case "duplicate-daily":
      requiredPermission = PERMISSIONS.reports.duplicates;
      endpoint = "StampatiDuplikatDnevnogIzvjestaja";
      xml = generateDuplicateXml("daily_report", text(formData, "documentNumber"));
      break;
    case "duplicate-periodic":
      requiredPermission = PERMISSIONS.reports.duplicates;
      endpoint = "StampatiDuplikatPeriodicnogIzvjestaja";
      xml = generateDuplicateXml("periodic_report");
      break;
    case "basic-info":
      requiredPermission = PERMISSIONS.reports.digital;
      endpoint = "oi";
      xml = '<?xml version="1.0" encoding="utf-8"?>';
      break;
    default:
      return;
  }

  if (!session.user.isAdmin && !hasPermission(session.user.permissions, requiredPermission)) {
    return;
  }

  const fiscal = await executeFiscalCommand({
    operation: action,
    endpoint,
    xml,
    triggeredById: session.user.id
  });

  if (action === "daily-report" && fiscal.success) {
    const openSession = await getOpenCashSession();

    if (openSession) {
      await prisma.cashSession.update({
        where: { id: openSession.id },
        data: {
          status: CashSessionStatus.CLOSED,
          closedAt: new Date(),
          closedById: session.user.id,
          closingBalance: openSession.expectedBalance,
          difference: 0,
          notes: "Closed automatically after successful daily report."
        }
      });
    }
  }

  revalidateAdminPages();
}

export async function createUserAction(formData: FormData) {
  await requirePermission(PERMISSIONS.users.create);

  const username = text(formData, "username");
  const email = text(formData, "email");
  const password = text(formData, "password");

  if (!username || !email || !password) {
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      username,
      email,
      passwordHash,
      firstName: optionalText(formData, "firstName"),
      lastName: optionalText(formData, "lastName"),
      isAdmin: formData.get("isAdmin") === "on",
      isActive: true
    }
  });

  const roleId = optionalText(formData, "roleId");
  if (roleId) {
    await prisma.userRole.create({
      data: {
        userId: user.id,
        roleId
      }
    });
  }

  revalidateAdminPages();
}

export async function createRoleAction(formData: FormData) {
  await requirePermission(PERMISSIONS.users.roles);

  const name = text(formData, "name");
  if (!name) {
    return;
  }

  const permissionIds = formData
    .getAll("permissionIds")
    .map((value) => String(value).trim())
    .filter(Boolean);

  const role = await prisma.role.create({
    data: {
      name,
      description: optionalText(formData, "description"),
      isSystemRole: false
    }
  });

  if (permissionIds.length) {
    await prisma.rolePermission.createMany({
      data: permissionIds.map((permissionId) => ({
        roleId: role.id,
        permissionId
      })),
      skipDuplicates: true
    });
  }

  revalidateAdminPages();
}

export async function updateRolePermissionsAction(formData: FormData) {
  await requirePermission(PERMISSIONS.users.roles);

  const roleId = text(formData, "roleId");
  if (!roleId) {
    return;
  }

  const permissionIds = formData
    .getAll("permissionIds")
    .map((value) => String(value).trim())
    .filter(Boolean);

  const role = await prisma.role.findUnique({
    where: { id: roleId }
  });

  if (!role || role.isSystemRole) {
    return;
  }

  await prisma.$transaction([
    prisma.role.update({
      where: { id: role.id },
      data: {
        description: optionalText(formData, "description")
      }
    }),
    prisma.rolePermission.deleteMany({
      where: { roleId: role.id }
    }),
    ...(permissionIds.length
      ? [
          prisma.rolePermission.createMany({
            data: permissionIds.map((permissionId) => ({
              roleId: role.id,
              permissionId
            })),
            skipDuplicates: true
          })
        ]
      : [])
  ]);

  revalidateAdminPages();
}

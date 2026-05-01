import { loadEnvConfig } from "@next/env";
import bcrypt from "bcryptjs";

import { PrismaClient } from "@prisma/client";

loadEnvConfig(process.cwd());

const prisma = new PrismaClient();

const permissions = [
  ["invoice.create", "Create invoices", "invoice", "create"],
  ["invoice.read", "Read invoices", "invoice", "read"],
  ["invoice.update", "Update invoices", "invoice", "update"],
  ["invoice.delete", "Delete invoices", "invoice", "delete"],
  ["invoice.print", "Print invoices", "invoice", "print"],
  ["invoice.reclaim", "Reclaim invoices", "invoice", "reclaim"],
  ["items.create", "Create items", "items", "create"],
  ["items.read", "Read items", "items", "read"],
  ["items.update", "Update items", "items", "update"],
  ["items.delete", "Delete items", "items", "delete"],
  ["items.sync", "Sync items with fiscal printer", "items", "sync"],
  ["categories.create", "Create categories", "categories", "create"],
  ["categories.read", "Read categories", "categories", "read"],
  ["categories.update", "Update categories", "categories", "update"],
  ["categories.delete", "Delete categories", "categories", "delete"],
  ["cash.session.open", "Open cash sessions", "cash", "session_open"],
  ["cash.session.close", "Close cash sessions", "cash", "session_close"],
  ["cash.transaction.create", "Create cash transactions", "cash", "transaction_create"],
  ["cash.transaction.read", "Read cash transactions", "cash", "transaction_read"],
  ["reports.daily", "Run daily reports", "reports", "daily"],
  ["reports.periodic", "Run periodic reports", "reports", "periodic"],
  ["reports.state", "Run state reports", "reports", "state"],
  ["reports.digital", "Read digital reports", "reports", "digital"],
  ["reports.duplicates", "Print duplicate reports", "reports", "duplicates"],
  ["scheduler.read", "Read scheduled tasks", "scheduler", "read"],
  ["scheduler.create", "Create scheduled tasks", "scheduler", "create"],
  ["scheduler.update", "Update scheduled tasks", "scheduler", "update"],
  ["scheduler.delete", "Delete scheduled tasks", "scheduler", "delete"],
  ["scheduler.execute", "Execute scheduled tasks", "scheduler", "execute"],
  ["users.create", "Create users", "users", "create"],
  ["users.read", "Read users", "users", "read"],
  ["users.update", "Update users", "users", "update"],
  ["users.delete", "Delete users", "users", "delete"],
  ["users.roles.manage", "Manage user roles", "users", "roles_manage"],
  ["system.logs", "Read system logs", "system", "logs"],
  ["system.audit", "Read audit logs", "system", "audit"],
  ["system.settings", "Manage system settings", "system", "settings"],
  ["system.backup", "Manage backups", "system", "backup"]
] as const;

const roleMatrix: Record<string, string[]> = {
  "Super Admin": permissions.map(([name]) => name),
  Admin: [
    "invoice.create",
    "invoice.read",
    "invoice.update",
    "invoice.delete",
    "invoice.print",
    "invoice.reclaim",
    "items.create",
    "items.read",
    "items.update",
    "items.delete",
    "items.sync",
    "categories.create",
    "categories.read",
    "categories.update",
    "categories.delete",
    "cash.session.open",
    "cash.session.close",
    "cash.transaction.create",
    "cash.transaction.read",
    "reports.daily",
    "reports.periodic",
    "reports.state",
    "reports.digital",
    "reports.duplicates",
    "scheduler.read",
    "scheduler.create",
    "scheduler.update",
    "scheduler.delete",
    "users.read",
    "users.update",
    "users.roles.manage",
    "system.logs",
    "system.audit"
  ],
  Manager: [
    "invoice.create",
    "invoice.read",
    "invoice.update",
    "invoice.print",
    "invoice.reclaim",
    "items.create",
    "items.read",
    "items.update",
    "items.sync",
    "categories.create",
    "categories.read",
    "categories.update",
    "cash.session.open",
    "cash.session.close",
    "cash.transaction.create",
    "cash.transaction.read",
    "reports.daily",
    "reports.periodic",
    "reports.state",
    "reports.digital",
    "scheduler.read",
    "scheduler.create",
    "scheduler.update"
  ],
  Cashier: [
    "invoice.create",
    "invoice.read",
    "invoice.print",
    "items.read",
    "categories.read",
    "cash.transaction.create",
    "cash.transaction.read",
    "reports.daily",
    "reports.state"
  ],
  Viewer: [
    "invoice.read",
    "items.read",
    "categories.read",
    "cash.transaction.read",
    "reports.daily",
    "reports.periodic",
    "reports.state",
    "reports.digital"
  ]
};

const defaultCategories = [
  [1, "Food & Beverages", "Food items and drinks", "#1f8a70", "cup-soda", 1],
  [2, "Meat & Seafood", "Fresh meat and seafood", "#c44536", "fish", 2],
  [3, "Dairy Products", "Milk, cheese, and dairy", "#f4b400", "milk", 3],
  [4, "Bakery", "Bread and pastries", "#d17b0f", "croissant", 4],
  [5, "Fruits & Vegetables", "Fresh produce", "#2a9d8f", "apple", 5],
  [6, "Rooms & Accommodation", "Room and lodging services", "#264653", "bed", 6],
  [7, "Services", "Service charges and fees", "#3a86ff", "briefcase-business", 7],
  [8, "Other", "Miscellaneous items", "#6b7280", "boxes", 8]
] as const;

function getDefaultAdminConfig() {
  return {
    username: process.env.DEFAULT_ADMIN_USERNAME ?? "admin",
    email: process.env.DEFAULT_ADMIN_EMAIL ?? "admin@kpos.local",
    password: process.env.DEFAULT_ADMIN_PASSWORD ?? "ChangeMe123!"
  };
}

async function ensureDefaultAdminAccount() {
  const { username, email, password } = getDefaultAdminConfig();
  const superAdminRole = await prisma.role.findUniqueOrThrow({
    where: { name: "Super Admin" }
  });

  const existingDefaultAdmin = await prisma.user.findFirst({
    where: {
      username,
      email
    },
    select: {
      id: true,
      username: true,
      email: true
    }
  });

  if (existingDefaultAdmin) {
    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: existingDefaultAdmin.id,
          roleId: superAdminRole.id
        }
      },
      update: {},
      create: {
        userId: existingDefaultAdmin.id,
        roleId: superAdminRole.id
      }
    });

    console.log(`Default admin already present. Username: ${existingDefaultAdmin.username}`);
    return;
  }

  const conflictingUser = await prisma.user.findFirst({
    where: {
      OR: [{ username }, { email }]
    },
    select: {
      id: true,
      username: true,
      email: true
    }
  });

  if (conflictingUser) {
    throw new Error(
      `Cannot create default admin for username "${username}" and email "${email}" because a conflicting user already exists (${conflictingUser.username} / ${conflictingUser.email}).`
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.user.create({
    data: {
      username,
      email,
      passwordHash,
      firstName: "System",
      lastName: "Administrator",
      isAdmin: true,
      isActive: true
    }
  });

  await prisma.userRole.create({
    data: {
      userId: admin.id,
      roleId: superAdminRole.id
    }
  });

  console.log(`Default admin created. Username: ${username}`);
}

async function main() {
  for (const [name, description, resource, action] of permissions) {
    await prisma.permission.upsert({
      where: { name },
      update: { description, resource, action },
      create: { name, description, resource, action }
    });
  }

  for (const roleName of Object.keys(roleMatrix)) {
    const role = await prisma.role.upsert({
      where: { name: roleName },
      update: {
        description:
          roleName === "Super Admin"
            ? "Full system access"
            : `${roleName} role seeded from the legacy KPOS permission matrix.`,
        isSystemRole: true
      },
      create: {
        name: roleName,
        description:
          roleName === "Super Admin"
            ? "Full system access"
            : `${roleName} role seeded from the legacy KPOS permission matrix.`,
        isSystemRole: true
      }
    });

    const existing = await prisma.rolePermission.findMany({
      where: { roleId: role.id },
      select: { permissionId: true }
    });

    if (existing.length) {
      await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    }

    const allowed = await prisma.permission.findMany({
      where: { name: { in: roleMatrix[roleName] } },
      select: { id: true }
    });

    await prisma.rolePermission.createMany({
      data: allowed.map((permission) => ({
        roleId: role.id,
        permissionId: permission.id
      }))
    });
  }

  for (const [categoryNumber, name, description, color, icon, sortOrder] of defaultCategories) {
    await prisma.category.upsert({
      where: { name },
      update: { categoryNumber, description, color, icon, sortOrder, isActive: true },
      create: { categoryNumber, name, description, color, icon, sortOrder, isActive: true }
    });
  }

  await ensureDefaultAdminAccount();

  console.log("Seed complete.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

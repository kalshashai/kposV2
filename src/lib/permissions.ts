export const PERMISSIONS = {
  invoices: {
    create: "invoice.create",
    read: "invoice.read",
    update: "invoice.update",
    delete: "invoice.delete",
    print: "invoice.print",
    reclaim: "invoice.reclaim"
  },
  items: {
    create: "items.create",
    read: "items.read",
    update: "items.update",
    delete: "items.delete",
    sync: "items.sync"
  },
  categories: {
    create: "categories.create",
    read: "categories.read",
    update: "categories.update",
    delete: "categories.delete"
  },
  cash: {
    open: "cash.session.open",
    close: "cash.session.close",
    create: "cash.transaction.create",
    read: "cash.transaction.read"
  },
  reports: {
    daily: "reports.daily",
    periodic: "reports.periodic",
    state: "reports.state",
    digital: "reports.digital",
    duplicates: "reports.duplicates"
  },
  scheduler: {
    read: "scheduler.read",
    create: "scheduler.create",
    update: "scheduler.update",
    delete: "scheduler.delete",
    execute: "scheduler.execute"
  },
  users: {
    create: "users.create",
    read: "users.read",
    update: "users.update",
    delete: "users.delete",
    roles: "users.roles.manage"
  },
  system: {
    logs: "system.logs",
    audit: "system.audit",
    settings: "system.settings",
    backup: "system.backup"
  }
} as const;

export type PermissionValue =
  (typeof PERMISSIONS)[keyof typeof PERMISSIONS][keyof (typeof PERMISSIONS)[keyof typeof PERMISSIONS]];

export function hasPermission(
  permissions: readonly string[] | undefined,
  required: string | string[]
) {
  if (!permissions?.length) {
    return false;
  }

  const allowed = new Set(permissions);
  const requested = Array.isArray(required) ? required : [required];
  return requested.every((permission) => allowed.has(permission));
}

export function hasSomePermission(permissions: readonly string[] | undefined, required: string[]) {
  if (!permissions?.length) {
    return false;
  }

  const allowed = new Set(permissions);
  return required.some((permission) => allowed.has(permission));
}

import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { hasPermission } from "@/lib/permissions";

export async function requireSession() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return session;
}

export async function requirePermission(permission: string | string[]) {
  const session = await requireSession();

  if (session.user.isAdmin || hasPermission(session.user.permissions, permission)) {
    return session;
  }

  redirect("/dashboard");
}

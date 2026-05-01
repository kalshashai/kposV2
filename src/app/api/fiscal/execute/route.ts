import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { executeFiscalCommand } from "@/lib/fiscal";
import { hasSomePermission, PERMISSIONS } from "@/lib/permissions";

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ success: false, error: "Authentication required." }, { status: 401 });
  }

  const canRun =
    session.user.isAdmin ||
    hasSomePermission(session.user.permissions, [
      PERMISSIONS.invoices.print,
      PERMISSIONS.reports.daily,
      PERMISSIONS.reports.periodic,
      PERMISSIONS.reports.state,
      PERMISSIONS.reports.digital,
      PERMISSIONS.reports.duplicates
    ]);

  if (!canRun) {
    return NextResponse.json({ success: false, error: "Missing printer permissions." }, { status: 403 });
  }

  const body = (await request.json()) as {
    operation?: string;
    endpoint?: string;
    xml?: string;
  };

  if (!body.operation || !body.endpoint || !body.xml) {
    return NextResponse.json({ success: false, error: "operation, endpoint, and xml are required." }, { status: 400 });
  }

  const result = await executeFiscalCommand({
    operation: body.operation,
    endpoint: body.endpoint,
    xml: body.xml,
    triggeredById: session.user.id
  });

  return NextResponse.json(result);
}

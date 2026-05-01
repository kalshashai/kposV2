import { Boxes, CircleDollarSign, ClipboardList, Printer, ReceiptText } from "lucide-react";

import { PageHeader } from "@/components/dashboard/page-header";
import { MetricCard } from "@/components/dashboard/metric-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { getPrinterConnectionStatus } from "@/lib/fiscal";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

export default async function DashboardPage() {
  await requireSession();

  const [invoiceCount, itemCount, taskCount, currentSession, recentInvoices, recentJobs] = await Promise.all([
    prisma.invoice.count(),
    prisma.item.count(),
    prisma.scheduledTask.count(),
    prisma.cashSession.findFirst({
      where: { status: "OPEN" },
      orderBy: { openedAt: "desc" }
    }),
    prisma.invoice.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { items: true }
    }),
    prisma.fiscalJob.findMany({
      orderBy: { createdAt: "desc" },
      take: 6
    })
  ]);

  const printerStatus = getPrinterConnectionStatus();

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Overview" title="Operations" />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={ReceiptText} label="Invoices" value={String(invoiceCount)} />
        <MetricCard icon={Boxes} label="Items" value={String(itemCount)} />
        <MetricCard icon={ClipboardList} label="Scheduled tasks" value={String(taskCount)} />
        <MetricCard
          icon={CircleDollarSign}
          label="Register"
          value={currentSession ? formatCurrency(Number(currentSession.expectedBalance ?? 0)) : "Closed"}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Recent invoices</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentInvoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-medium">{invoice.uniqueInvoiceNumber}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          invoice.status === "PRINTED"
                            ? "success"
                            : invoice.status === "FAILED"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {invoice.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{invoice.items.length}</TableCell>
                    <TableCell>{formatCurrency(Number(invoice.totalAmount))}</TableCell>
                    <TableCell>{formatDateTime(invoice.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Printer className="size-5" />
                Fiscal printer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-muted)] px-4 py-3">
                <span className="text-sm text-[var(--muted-foreground)]">Status</span>
                <Badge variant={printerStatus.ok ? "success" : "danger"}>{printerStatus.ok ? "Direct" : "Unavailable"}</Badge>
              </div>
              <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-muted)] px-4 py-3">
                <p className="text-sm text-[var(--muted-foreground)]">Configured local endpoint</p>
                <p className="mt-2 break-all font-medium">{printerStatus.printerBaseUrl}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent printer jobs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentJobs.map((job) => (
                <div
                  className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-muted)] px-4 py-3"
                  key={job.id}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium capitalize">{job.operation.replaceAll("-", " ")}</p>
                    <Badge variant={job.status === "SUCCESS" ? "success" : job.status === "FAILED" ? "danger" : "warning"}>
                      {job.status}
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm text-[var(--muted-foreground)]">{formatDateTime(job.createdAt)}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}

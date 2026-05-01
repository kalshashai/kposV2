import { printInvoiceAction } from "@/app/actions";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

export default async function InvoicesPage() {
  await requireSession();

  const invoices = await prisma.invoice.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
    take: 20
  });

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Invoices" title="Recent invoices" />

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
                <TableHead>Customer</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Fiscal no.</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell>
                    <div className="font-medium">{invoice.uniqueInvoiceNumber}</div>
                    <div className="text-xs text-[var(--muted-foreground)]">{invoice.items.length} line items</div>
                  </TableCell>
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
                  <TableCell>{invoice.customerName ?? "Walk-in customer"}</TableCell>
                  <TableCell>{invoice.paymentMethod}</TableCell>
                  <TableCell>{formatCurrency(Number(invoice.totalAmount))}</TableCell>
                  <TableCell>
                    <div>{formatDate(invoice.invoiceDate)}</div>
                    <div className="text-xs text-[var(--muted-foreground)]">{formatDateTime(invoice.createdAt)}</div>
                  </TableCell>
                  <TableCell>{invoice.fiscalInvoiceNumber ?? "Pending"}</TableCell>
                  <TableCell className="text-right">
                    <form action={printInvoiceAction}>
                      <input name="invoiceId" type="hidden" value={invoice.id} />
                      <Button disabled={invoice.status === "PRINTED"} size="sm" variant="outline">
                        {invoice.status === "PRINTED" ? "Printed" : "Print fiscal"}
                      </Button>
                    </form>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

import { closeCashSession, createCashMovement, openCashSession } from "@/app/actions";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

const selectClassName =
  "flex h-11 w-full rounded-xl border border-[var(--panel-border)] bg-white px-4 py-2 text-sm outline-none transition focus:border-[var(--brand)] focus:shadow-[0_0_0_4px_rgba(15,98,254,0.14)]";

export default async function CashRegisterPage() {
  await requireSession();

  const [currentSession, sessions, transactions] = await Promise.all([
    prisma.cashSession.findFirst({
      where: { status: "OPEN" },
      orderBy: { openedAt: "desc" }
    }),
    prisma.cashSession.findMany({
      orderBy: { openedAt: "desc" },
      take: 10
    }),
    prisma.cashTransaction.findMany({
      orderBy: { createdAt: "desc" },
      include: { session: true },
      take: 20
    })
  ]);

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Cash Register" title="Sessions" />

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle>Current session</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {currentSession ? (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-muted)] p-4">
                    <p className="text-sm text-[var(--muted-foreground)]">Session number</p>
                    <p className="mt-2 font-heading text-2xl">{currentSession.sessionNumber}</p>
                  </div>
                  <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-muted)] p-4">
                    <p className="text-sm text-[var(--muted-foreground)]">Expected balance</p>
                    <p className="mt-2 font-heading text-2xl">
                      {formatCurrency(Number(currentSession.expectedBalance ?? 0))}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-muted)] p-4">
                    <p className="text-sm text-[var(--muted-foreground)]">Cash sales</p>
                    <p className="mt-2 font-heading text-2xl">
                      {formatCurrency(Number(currentSession.cashSalesTotal))}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-muted)] p-4">
                    <p className="text-sm text-[var(--muted-foreground)]">Opened</p>
                    <p className="mt-2 font-heading text-xl">{formatDateTime(currentSession.openedAt)}</p>
                  </div>
                </div>

                <form action={closeCashSession} className="grid gap-4 md:grid-cols-[1fr_1fr_auto]">
                  <input name="sessionId" type="hidden" value={currentSession.id} />
                  <Input min="0" name="closingBalance" placeholder="Closing balance" required step="0.01" type="number" />
                  <Input name="notes" placeholder="Close notes (optional)" />
                  <Button type="submit" variant="destructive">
                    Close session
                  </Button>
                </form>
              </>
            ) : (
              <form action={openCashSession} className="grid gap-4 md:grid-cols-[1fr_1fr_auto]">
                <Input min="0" name="openingBalance" placeholder="Opening balance" required step="0.01" type="number" />
                <Input name="notes" placeholder="Shift notes (optional)" />
                <Button type="submit">Open session</Button>
              </form>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cash movement</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createCashMovement} className="space-y-4">
              <select className={selectClassName} defaultValue="cash_in" name="movement">
                <option value="cash_in">Cash in</option>
                <option value="cash_out">Cash out</option>
              </select>
              <Input min="0" name="amount" placeholder="Amount" required step="0.01" type="number" />
              <select className={selectClassName} defaultValue="CASH" name="paymentMethod">
                <option value="CASH">Cash</option>
                <option value="CARD">Card</option>
                <option value="CHECK">Check</option>
                <option value="TRANSFER">Transfer</option>
              </select>
              <Input name="description" placeholder="Description" required />
              <Button className="w-full" disabled={!currentSession} type="submit">
                Record movement
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>{formatDateTime(transaction.createdAt)}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{transaction.transactionType}</Badge>
                    </TableCell>
                    <TableCell>{transaction.description}</TableCell>
                    <TableCell>{formatCurrency(Number(transaction.amount))}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Session history</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Session</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Opened</TableHead>
                  <TableHead>Expected</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sessions.map((session) => (
                  <TableRow key={session.id}>
                    <TableCell>{session.sessionNumber}</TableCell>
                    <TableCell>
                      <Badge variant={session.status === "OPEN" ? "success" : "outline"}>{session.status}</Badge>
                    </TableCell>
                    <TableCell>{formatDateTime(session.openedAt)}</TableCell>
                    <TableCell>{formatCurrency(Number(session.expectedBalance ?? 0))}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

import { executePrinterAction } from "@/app/actions";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getPrinterConnectionStatus } from "@/lib/fiscal";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

export default async function ReportsPage() {
  await requireSession();

  const recentJobs = await prisma.fiscalJob.findMany({
    orderBy: { createdAt: "desc" },
    take: 10
  });

  const printerStatus = getPrinterConnectionStatus();

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Reports" title="Printer actions" />

      <Card>
        <CardHeader>
          <CardTitle>Printer connection</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-[var(--panel-border)] bg-[var(--panel-muted)] px-4 py-3 font-medium">
            {printerStatus.printerBaseUrl}
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-6 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Core reports</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <form action={executePrinterAction}>
              <input name="action" type="hidden" value="daily-report" />
              <Button className="w-full" type="submit">
                Print daily report
              </Button>
            </form>
            <form action={executePrinterAction} className="space-y-3">
              <input name="action" type="hidden" value="periodic-report" />
              <Input name="startDate" type="date" />
              <Input name="endDate" type="date" />
              <Button className="w-full" type="submit" variant="outline">
                Print periodic report
              </Button>
            </form>
            <form action={executePrinterAction}>
              <input name="action" type="hidden" value="state-report" />
              <Button className="w-full" type="submit" variant="outline">
                Print state report
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Duplicate documents</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <form action={executePrinterAction} className="space-y-3">
              <input name="action" type="hidden" value="duplicate-fiscal" />
              <Input name="documentNumber" placeholder="Fiscal receipt number" required />
              <Button className="w-full" type="submit" variant="outline">
                Duplicate fiscal receipt
              </Button>
            </form>
            <form action={executePrinterAction} className="space-y-3">
              <input name="action" type="hidden" value="duplicate-reclaimed" />
              <Input name="documentNumber" placeholder="Reclaimed receipt number" required />
              <Button className="w-full" type="submit" variant="outline">
                Duplicate reclaimed receipt
              </Button>
            </form>
            <div className="grid gap-3 md:grid-cols-2">
              <form action={executePrinterAction}>
                <input name="action" type="hidden" value="duplicate-x" />
                <Button className="w-full" type="submit" variant="outline">
                  Duplicate X report
                </Button>
              </form>
              <form action={executePrinterAction}>
                <input name="action" type="hidden" value="duplicate-periodic" />
                <Button className="w-full" type="submit" variant="outline">
                  Last periodic
                </Button>
              </form>
            </div>
            <form action={executePrinterAction} className="space-y-3">
              <input name="action" type="hidden" value="duplicate-daily" />
              <Input name="documentNumber" placeholder="Daily report number" required />
              <Button className="w-full" type="submit" variant="outline">
                Duplicate daily report
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Non-fiscal & display</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <form action={executePrinterAction} className="space-y-3">
              <input name="action" type="hidden" value="non-fiscal" />
              <Input name="text" placeholder="Non-fiscal slip text" required />
              <Button className="w-full" type="submit" variant="outline">
                Print non-fiscal
              </Button>
            </form>
            <form action={executePrinterAction} className="space-y-3">
              <input name="action" type="hidden" value="display-text" />
              <Input name="line1" placeholder="Display line 1" required />
              <Input name="line2" placeholder="Display line 2" />
              <Button className="w-full" type="submit" variant="outline">
                Push display text
              </Button>
            </form>
            <form action={executePrinterAction}>
              <input name="action" type="hidden" value="basic-info" />
              <Button className="w-full" type="submit" variant="secondary">
                Read basic printer info
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>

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
                <span className="text-xs uppercase tracking-[0.18em] text-[var(--muted-foreground)]">{job.status}</span>
              </div>
              <p className="mt-2 text-sm text-[var(--muted-foreground)]">{job.errorMessage ?? "No error recorded."}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

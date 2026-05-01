import { createScheduledTask, deleteScheduledTask, toggleScheduledTask } from "@/app/actions";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

const selectClassName =
  "flex h-11 w-full rounded-xl border border-[var(--panel-border)] bg-white px-4 py-2 text-sm outline-none transition focus:border-[var(--brand)] focus:shadow-[0_0_0_4px_rgba(15,98,254,0.14)]";

export default async function SchedulerPage() {
  await requireSession();

  const [tasks, logs] = await Promise.all([
    prisma.scheduledTask.findMany({
      orderBy: { createdAt: "desc" }
    }),
    prisma.executionLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 12
    })
  ]);

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Scheduler" title="Schedules" />

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>Create schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createScheduledTask} className="space-y-4">
              <Input name="name" placeholder="Task name" required />
              <div className="grid gap-4 md:grid-cols-2">
                <select className={selectClassName} defaultValue="DAILY" name="reportType">
                  <option value="DAILY">Daily report</option>
                  <option value="PERIODIC">Periodic report</option>
                  <option value="STATE">State report</option>
                </select>
                <select className={selectClassName} defaultValue="DAILY" name="scheduleType">
                  <option value="DAILY">Daily</option>
                  <option value="WEEKLY">Weekly</option>
                  <option value="MONTHLY">Monthly</option>
                  <option value="ONCE">Once</option>
                </select>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Input defaultValue="09:00" name="scheduleTime" type="time" />
                <Input name="scheduledDate" type="date" />
              </div>
              <Input name="scheduleDays" placeholder="Weekly days, comma-separated: monday,friday" />
              <Input name="monthlyDates" placeholder="Monthly dates, comma-separated: 1,15,30" />
              <div className="grid gap-4 md:grid-cols-2">
                <Input name="startDate" type="date" />
                <Input name="endDate" type="date" />
              </div>
              <label className="flex items-center gap-3 rounded-xl border border-[var(--panel-border)] bg-[var(--panel-muted)] px-4 py-3 text-sm">
                <input defaultChecked name="enabled" type="checkbox" />
                Enable task immediately
              </label>
              <Button className="w-full" type="submit">
                Save schedule
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Scheduled tasks</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Report</TableHead>
                  <TableHead>Schedule</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {tasks.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell className="font-medium">{task.name}</TableCell>
                    <TableCell>{task.reportType}</TableCell>
                    <TableCell>
                      <div>{task.scheduleType}</div>
                      <div className="text-xs text-[var(--muted-foreground)]">{task.scheduleTime}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={task.enabled ? "success" : "outline"}>{task.enabled ? "Enabled" : "Paused"}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <form action={toggleScheduledTask}>
                          <input name="taskId" type="hidden" value={task.id} />
                          <Button size="sm" variant="outline">
                            {task.enabled ? "Pause" : "Enable"}
                          </Button>
                        </form>
                        <form action={deleteScheduledTask}>
                          <input name="taskId" type="hidden" value={task.id} />
                          <Button size="sm" variant="ghost">
                            Delete
                          </Button>
                        </form>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Execution logs</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Task</TableHead>
                <TableHead>Report</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>{formatDateTime(log.createdAt)}</TableCell>
                  <TableCell>{log.taskName}</TableCell>
                  <TableCell>{log.reportType}</TableCell>
                  <TableCell>
                    <Badge variant={log.success ? "success" : "danger"}>{log.success ? "Success" : "Failed"}</Badge>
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

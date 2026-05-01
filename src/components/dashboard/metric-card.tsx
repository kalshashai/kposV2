import { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

type MetricCardProps = {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
};

export function MetricCard({ label, value, hint, icon: Icon }: MetricCardProps) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="flex items-start justify-between p-6">
        <div>
          <p className="text-sm font-medium text-[var(--muted-foreground)]">{label}</p>
          <p className="mt-3 font-heading text-3xl font-semibold tracking-tight">{value}</p>
          {hint ? <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">{hint}</p> : null}
        </div>
        <div className="rounded-xl bg-[var(--brand-soft)] p-3 text-[var(--brand-strong)]">
          <Icon />
        </div>
      </CardContent>
    </Card>
  );
}

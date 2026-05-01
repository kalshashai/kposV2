import { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";

type PageHeaderProps = {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
};

export function PageHeader({ eyebrow, title, description, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="space-y-3">
        <Badge variant="outline" className="w-fit">
          {eyebrow}
        </Badge>
        <div>
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance">{title}</h1>
          {description ? (
            <p className="mt-3 max-w-3xl text-pretty text-[15px] leading-7 text-[var(--muted-foreground)]">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      {action}
    </div>
  );
}

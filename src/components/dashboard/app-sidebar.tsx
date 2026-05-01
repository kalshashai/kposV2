"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { navigation } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-80 flex-col border-r border-[var(--panel-border)] bg-[var(--sidebar)] px-6 py-8 lg:flex">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--muted-foreground)]">
          KPOS Next
        </p>
        <h1 className="mt-3 font-heading text-3xl font-semibold text-balance text-[var(--foreground)]">POS Console</h1>
      </div>

      <nav className="flex-1 space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              className={cn(
                "group flex rounded-xl border px-4 py-3 transition",
                active
                  ? "border-[var(--brand)] bg-[var(--brand-soft)]"
                  : "border-transparent hover:border-[var(--panel-border)] hover:bg-white"
              )}
              href={item.href}
              key={item.href}
            >
              <div className="mr-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[var(--brand-strong)] shadow-sm">
                <Icon />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-[var(--foreground)]">{item.label}</p>
              </div>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

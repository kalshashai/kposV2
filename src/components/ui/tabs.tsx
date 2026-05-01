"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type TabsContextValue = {
  value: string;
  setValue: (value: string) => void;
};

const TabsContext = React.createContext<TabsContextValue | null>(null);

function useTabsContext() {
  const context = React.useContext(TabsContext);

  if (!context) {
    throw new Error("Tabs components must be used within <Tabs>.");
  }

  return context;
}

type TabsProps = {
  defaultValue: string;
  className?: string;
  children: React.ReactNode;
};

function Tabs({ defaultValue, className, children }: TabsProps) {
  const [value, setValue] = React.useState(defaultValue);

  return (
    <TabsContext.Provider value={{ value, setValue }}>
      <div className={cn("space-y-6", className)}>{children}</div>
    </TabsContext.Provider>
  );
}

function TabsList({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "inline-flex rounded-xl border border-[var(--panel-border)] bg-[var(--panel-muted)] p-1",
        className
      )}
      role="tablist"
      {...props}
    />
  );
}

type TabsTriggerProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  value: string;
};

function TabsTrigger({ className, value, ...props }: TabsTriggerProps) {
  const context = useTabsContext();
  const isActive = context.value === value;

  return (
    <button
      aria-selected={isActive}
      className={cn(
        "rounded-lg px-4 py-2 text-sm font-semibold transition",
        isActive
          ? "bg-[var(--brand)] text-[var(--brand-foreground)] shadow-sm"
          : "text-[var(--muted-foreground)] hover:bg-white hover:text-[var(--foreground)]",
        className
      )}
      onClick={() => context.setValue(value)}
      role="tab"
      type="button"
      {...props}
    />
  );
}

type TabsContentProps = React.HTMLAttributes<HTMLDivElement> & {
  value: string;
};

function TabsContent({ className, value, ...props }: TabsContentProps) {
  const context = useTabsContext();

  if (context.value !== value) {
    return null;
  }

  return <div className={cn("space-y-6", className)} role="tabpanel" {...props} />;
}

export { Tabs, TabsList, TabsTrigger, TabsContent };

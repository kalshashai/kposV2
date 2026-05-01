import * as React from "react";

import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => {
  return (
    <input
      className={cn(
        "flex h-11 w-full rounded-xl border border-[var(--panel-border)] bg-white px-4 py-2 text-sm outline-none ring-0 transition placeholder:text-[var(--muted-foreground)] focus:border-[var(--brand)] focus:shadow-[0_0_0_4px_rgba(15,98,254,0.14)] disabled:cursor-not-allowed disabled:opacity-60",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";

export { Input };

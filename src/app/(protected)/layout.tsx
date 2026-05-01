import Link from "next/link";

import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { SignOutForm } from "@/components/dashboard/sign-out-form";
import { Badge } from "@/components/ui/badge";
import { navigation } from "@/lib/navigation";
import { requireSession } from "@/lib/session";

export default async function ProtectedLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireSession();

  return (
    <div className="min-h-screen lg:flex">
      <AppSidebar />
      <div className="flex-1">
        <header className="border-b border-[var(--panel-border)] bg-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-5 lg:px-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-[var(--muted-foreground)]">Signed in as</p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <h2 className="font-heading text-2xl font-semibold">{session.user.name ?? session.user.username}</h2>
                  <Badge>{session.user.roles[0] ?? "User"}</Badge>
                </div>
              </div>

              <SignOutForm />
            </div>

            <nav className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
              {navigation.map((item) => (
                <Link
                  className="rounded-xl border border-[var(--panel-border)] bg-white px-4 py-2 text-sm font-medium whitespace-nowrap"
                  href={item.href}
                  key={item.href}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-6 py-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}

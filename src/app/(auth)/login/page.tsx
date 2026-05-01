import { loginAction } from "@/app/(auth)/login/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.15fr_0.85fr]">
      <section className="hidden border-r border-[var(--panel-border)] bg-[var(--sidebar)] px-10 py-12 lg:block">
        <div className="mx-auto flex h-full max-w-xl flex-col justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--muted-foreground)]">
              KPOS Next
            </p>
            <h1 className="mt-6 font-heading text-6xl font-semibold leading-none text-balance">POS Login</h1>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-12 sm:px-10">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="font-heading text-3xl">Sign in</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={loginAction} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="username">
                  Username or email
                </label>
                <Input id="username" name="username" placeholder="admin" required />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="password">
                  Password
                </label>
                <Input id="password" name="password" placeholder="••••••••" required type="password" />
              </div>

              {params.error ? (
                <div className="rounded-2xl border border-[#f3d6d3] bg-[#fff5f4] px-4 py-3 text-sm text-[#a63b2d]">
                  {params.error}
                </div>
              ) : null}

              <Button className="w-full" size="lg" type="submit">
                Sign in to KPOS Next
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}

import { createRoleAction, createUserAction, updateRolePermissionsAction } from "@/app/actions";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

const selectClassName =
  "flex h-11 w-full rounded-xl border border-[var(--panel-border)] bg-white px-4 py-2 text-sm outline-none transition focus:border-[var(--brand)] focus:shadow-[0_0_0_4px_rgba(15,98,254,0.14)]";

export default async function UsersPage() {
  await requireSession();

  const [users, roles, permissions] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        userRoles: {
          include: {
            role: true
          }
        }
      }
    }),
    prisma.role.findMany({
      orderBy: [{ isSystemRole: "desc" }, { name: "asc" }],
      include: {
        rolePermissions: {
          include: {
            permission: true
          }
        }
      }
    }),
    prisma.permission.findMany({
      orderBy: [{ resource: "asc" }, { action: "asc" }]
    })
  ]);

  const permissionsByResource = permissions.reduce<Record<string, typeof permissions>>((groups, permission) => {
    if (!groups[permission.resource]) {
      groups[permission.resource] = [];
    }

    groups[permission.resource].push(permission);
    return groups;
  }, {});

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Users" title="Access" />

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="roles">Roles</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <Card>
              <CardHeader>
                <CardTitle>Create user</CardTitle>
              </CardHeader>
              <CardContent>
                <form action={createUserAction} className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <Input name="firstName" placeholder="First name" />
                    <Input name="lastName" placeholder="Last name" />
                  </div>
                  <Input name="username" placeholder="Username" required />
                  <Input name="email" placeholder="Email" required type="email" />
                  <Input name="password" placeholder="Password" required type="password" />
                  <select className={selectClassName} name="roleId">
                    <option value="">Select a role</option>
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                  <label className="flex items-center gap-3 rounded-xl border border-[var(--panel-border)] bg-[var(--panel-muted)] px-4 py-3 text-sm">
                    <input name="isAdmin" type="checkbox" />
                    Mark as admin flag
                  </label>
                  <Button className="w-full" type="submit">
                    Create user
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Users</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Roles</TableHead>
                      <TableHead>Last login</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="font-medium">{user.username}</div>
                          <div className="text-xs text-[var(--muted-foreground)]">
                            {[user.firstName, user.lastName].filter(Boolean).join(" ") || "No profile name"}
                          </div>
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-2">
                            {user.userRoles.map(({ role }) => (
                              <Badge key={role.id} variant="outline">
                                {role.name}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>{formatDateTime(user.lastLoginAt ?? user.createdAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </section>
        </TabsContent>

        <TabsContent value="roles">
          <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <Card>
              <CardHeader>
                <CardTitle>Create role</CardTitle>
              </CardHeader>
              <CardContent>
                <form action={createRoleAction} className="space-y-5">
                  <Input name="name" placeholder="Role name" required />
                  <Input name="description" placeholder="Description" />

                  <div className="space-y-4">
                    {Object.entries(permissionsByResource).map(([resource, resourcePermissions]) => (
                      <div className="rounded-xl border border-[var(--panel-border)] bg-[var(--panel-muted)] p-4" key={resource}>
                        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
                          {resource}
                        </p>
                        <div className="grid gap-3 md:grid-cols-2">
                          {resourcePermissions.map((permission) => (
                            <label
                              className="flex items-center gap-3 rounded-xl border border-[var(--panel-border)] bg-white px-4 py-3 text-sm"
                              key={permission.id}
                            >
                              <input name="permissionIds" type="checkbox" value={permission.id} />
                              <span>{permission.name}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <Button className="w-full" type="submit">
                    Create role
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Roles</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {roles.map((role) => {
                  const assignedPermissions = new Set(role.rolePermissions.map(({ permissionId }) => permissionId));

                  return (
                    <div className="rounded-xl border border-[var(--panel-border)] bg-[var(--panel-muted)] p-4" key={role.id}>
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-medium">{role.name}</p>
                          {role.description ? (
                            <p className="mt-1 text-sm text-[var(--muted-foreground)]">{role.description}</p>
                          ) : null}
                        </div>
                        <Badge variant={role.isSystemRole ? "outline" : "default"}>
                          {role.isSystemRole ? "System" : "Custom"}
                        </Badge>
                      </div>

                      {role.isSystemRole ? (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {role.rolePermissions.map(({ permission }) => (
                            <Badge key={permission.id} variant="outline">
                              {permission.name}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <form action={updateRolePermissionsAction} className="mt-4 space-y-4">
                          <input name="roleId" type="hidden" value={role.id} />
                          <Input defaultValue={role.description ?? ""} name="description" placeholder="Description" />

                          {Object.entries(permissionsByResource).map(([resource, resourcePermissions]) => (
                            <div key={resource}>
                              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
                                {resource}
                              </p>
                              <div className="grid gap-3 md:grid-cols-2">
                                {resourcePermissions.map((permission) => (
                                  <label
                                    className="flex items-center gap-3 rounded-xl border border-[var(--panel-border)] bg-white px-4 py-3 text-sm"
                                    key={permission.id}
                                  >
                                    <input
                                      defaultChecked={assignedPermissions.has(permission.id)}
                                      name="permissionIds"
                                      type="checkbox"
                                      value={permission.id}
                                    />
                                    <span>{permission.name}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          ))}

                          <Button type="submit" variant="outline">
                            Save permissions
                          </Button>
                        </form>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </section>
        </TabsContent>
      </Tabs>
    </div>
  );
}

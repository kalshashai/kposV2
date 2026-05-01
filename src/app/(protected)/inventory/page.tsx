import { createCategory, createItem, deleteCategory, deleteItem } from "@/app/actions";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

const selectClassName =
  "flex h-11 w-full rounded-xl border border-[var(--panel-border)] bg-white px-4 py-2 text-sm outline-none transition focus:border-[var(--brand)] focus:shadow-[0_0_0_4px_rgba(15,98,254,0.14)]";

export default async function InventoryPage() {
  await requireSession();

  const [categories, items] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }]
    }),
    prisma.item.findMany({
      include: { category: true },
      orderBy: { createdAt: "desc" },
      take: 20
    })
  ]);

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Inventory" title="Items and categories" />

      <Tabs defaultValue="items">
        <TabsList>
          <TabsTrigger value="items">Items</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        <TabsContent value="items">
          <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <Card>
              <CardHeader>
                <CardTitle>Add item</CardTitle>
              </CardHeader>
              <CardContent>
                <form action={createItem} className="grid gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-medium" htmlFor="itemName">
                      Item name
                    </label>
                    <Input id="itemName" name="itemName" placeholder="Espresso" required />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium" htmlFor="itemCode">
                      Item code
                    </label>
                    <Input id="itemCode" name="itemCode" placeholder="ESP-001" />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium" htmlFor="price">
                      Price
                    </label>
                    <Input id="price" min="0" name="price" required step="0.01" type="number" />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium" htmlFor="unitOfMeasure">
                      Unit
                    </label>
                    <Input defaultValue="kom" id="unitOfMeasure" name="unitOfMeasure" />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium" htmlFor="taxGroup">
                      Tax group
                    </label>
                    <select className={selectClassName} defaultValue="E" id="taxGroup" name="taxGroup">
                      <option value="E">E (17%)</option>
                      <option value="K">K (0%)</option>
                      <option value="M">M (5%)</option>
                      <option value="A">A (0%)</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium" htmlFor="stockQuantity">
                      Stock quantity
                    </label>
                    <Input defaultValue="0" id="stockQuantity" name="stockQuantity" step="0.001" type="number" />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium" htmlFor="plu">
                      PLU
                    </label>
                    <Input id="plu" name="plu" type="number" />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium" htmlFor="categoryId">
                      Category
                    </label>
                    <select className={selectClassName} id="categoryId" name="categoryId">
                      <option value="">Uncategorized</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium" htmlFor="status">
                      Status
                    </label>
                    <select className={selectClassName} defaultValue="ADDED" id="status" name="status">
                      <option value="PENDING">Pending</option>
                      <option value="ADDED">Added</option>
                      <option value="FAILED">Failed</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-medium" htmlFor="photoUrl">
                      Photo URL
                    </label>
                    <Input id="photoUrl" name="photoUrl" placeholder="https://example.com/item.jpg" />
                  </div>
                  <div className="md:col-span-2">
                    <Button size="lg" type="submit">
                      Save item
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Latest items</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Code</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.itemName}</TableCell>
                        <TableCell>{item.itemCode}</TableCell>
                        <TableCell>{item.category?.name ?? "Uncategorized"}</TableCell>
                        <TableCell>{formatCurrency(Number(item.price))}</TableCell>
                        <TableCell className="text-right">
                          <form action={deleteItem}>
                            <input name="itemId" type="hidden" value={item.id} />
                            <Button size="sm" variant="ghost">
                              Delete
                            </Button>
                          </form>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </section>
        </TabsContent>

        <TabsContent value="categories">
          <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <Card>
              <CardHeader>
                <CardTitle>Add category</CardTitle>
              </CardHeader>
              <CardContent>
                <form action={createCategory} className="grid gap-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium" htmlFor="name">
                      Category name
                    </label>
                    <Input id="name" name="name" placeholder="Beverages" required />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium" htmlFor="description">
                      Description
                    </label>
                    <Input id="description" name="description" placeholder="Drinks and refreshments" />
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium" htmlFor="color">
                        Color
                      </label>
                      <Input defaultValue="#1f8a70" id="color" name="color" type="color" />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium" htmlFor="icon">
                        Icon name
                      </label>
                      <Input defaultValue="package" id="icon" name="icon" />
                    </div>
                  </div>
                  <label className="flex items-center gap-3 rounded-xl border border-[var(--panel-border)] bg-[var(--panel-muted)] px-4 py-3 text-sm">
                    <input defaultChecked name="isActive" type="checkbox" />
                    Active category
                  </label>
                  <Button size="lg" type="submit">
                    Save category
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Color</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.map((category) => (
                      <TableRow key={category.id}>
                        <TableCell className="font-medium">{category.name}</TableCell>
                        <TableCell>
                          <span className="inline-flex items-center gap-2">
                            <span className="size-3 rounded-full" style={{ backgroundColor: category.color }} />
                            {category.color}
                          </span>
                        </TableCell>
                        <TableCell>{category.isActive ? "Active" : "Inactive"}</TableCell>
                        <TableCell className="text-right">
                          <form action={deleteCategory}>
                            <input name="categoryId" type="hidden" value={category.id} />
                            <Button size="sm" variant="ghost">
                              Delete
                            </Button>
                          </form>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </section>
        </TabsContent>
      </Tabs>
    </div>
  );
}

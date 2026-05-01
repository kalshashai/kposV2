import { PageHeader } from "@/components/dashboard/page-header";
import { PosTerminal } from "@/components/pos/terminal";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

export default async function PosPage() {
  await requireSession();

  const items = await prisma.item.findMany({
    where: { status: "ADDED" },
    include: { category: true },
    orderBy: [{ category: { sortOrder: "asc" } }, { itemName: "asc" }]
  });

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Touch POS" title="Checkout" />

      <PosTerminal
        items={items.map((item) => ({
          id: item.id,
          itemCode: item.itemCode,
          itemName: item.itemName,
          price: item.price.toString(),
          taxGroup: item.taxGroup,
          unitOfMeasure: item.unitOfMeasure,
          categoryName: item.category?.name ?? null
        }))}
      />
    </div>
  );
}

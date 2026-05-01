"use client";

import { startTransition, useDeferredValue, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";

type PosItem = {
  id: string;
  itemCode: string;
  itemName: string;
  price: string;
  taxGroup: string;
  unitOfMeasure: string;
  categoryName: string | null;
};

type CartLine = PosItem & {
  quantity: number;
};

const selectClassName =
  "flex h-11 w-full rounded-xl border border-[var(--panel-border)] bg-white px-4 py-2 text-sm outline-none transition focus:border-[var(--brand)] focus:shadow-[0_0_0_4px_rgba(15,98,254,0.14)]";

export function PosTerminal({ items }: { items: PosItem[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [printImmediately, setPrintImmediately] = useState(true);
  const [customerName, setCustomerName] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerTaxId, setCustomerTaxId] = useState("");
  const [customerPostalCode, setCustomerPostalCode] = useState("");
  const [customerCity, setCustomerCity] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const deferredSearch = useDeferredValue(search);
  const categories = [
    "all",
    ...new Set(
      items
        .map((item) => item.categoryName)
        .filter((value): value is string => Boolean(value))
    )
  ];

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      !deferredSearch ||
      item.itemName.toLowerCase().includes(deferredSearch.toLowerCase()) ||
      item.itemCode.toLowerCase().includes(deferredSearch.toLowerCase());

    const matchesCategory = category === "all" || item.categoryName === category;
    return matchesSearch && matchesCategory;
  });

  const total = cart.reduce((acc, line) => acc + Number(line.price) * line.quantity, 0);

  function addToCart(item: PosItem) {
    setCart((current) => {
      const existing = current.find((line) => line.id === item.id);
      if (existing) {
        return current.map((line) => (line.id === item.id ? { ...line, quantity: line.quantity + 1 } : line));
      }

      return [...current, { ...item, quantity: 1 }];
    });
  }

  function updateQuantity(itemId: string, nextQuantity: number) {
    if (nextQuantity <= 0) {
      setCart((current) => current.filter((line) => line.id !== itemId));
      return;
    }

    setCart((current) =>
      current.map((line) => (line.id === itemId ? { ...line, quantity: nextQuantity } : line))
    );
  }

  function handleCheckout() {
    if (!cart.length) {
      setMessage("Add at least one item before checkout.");
      return;
    }

    setMessage(null);
    setIsPending(true);

    startTransition(async () => {
      try {
        const response = await fetch("/api/invoices", {
          method: "POST",
          headers: {
            "content-type": "application/json"
          },
          body: JSON.stringify({
            invoiceNumber,
            paymentMethod,
            printImmediately,
            customer: {
              name: customerName,
              address: customerAddress,
              taxId: customerTaxId,
              postalCode: customerPostalCode,
              city: customerCity
            },
            items: cart.map((line) => ({
              itemId: line.id,
              quantity: line.quantity
            }))
          })
        });

        const data = (await response.json()) as {
          success: boolean;
          invoiceNumber?: string;
          fiscalInvoiceNumber?: string | null;
          error?: string;
        };

        if (!response.ok || !data.success) {
          setMessage(data.error ?? "Checkout failed.");
          return;
        }

        setCart([]);
        setInvoiceNumber("");
        setCustomerName("");
        setCustomerAddress("");
        setCustomerTaxId("");
        setCustomerPostalCode("");
        setCustomerCity("");
        setMessage(
          data.fiscalInvoiceNumber
            ? `Invoice ${data.invoiceNumber} printed as fiscal no. ${data.fiscalInvoiceNumber}.`
            : `Invoice ${data.invoiceNumber} created successfully.`
        );
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Checkout failed.");
      } finally {
        setIsPending(false);
      }
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <Card>
        <CardHeader>
          <CardTitle>Touch POS</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-[1fr_220px]">
            <Input onChange={(event) => setSearch(event.target.value)} placeholder="Search item name or code" value={search} />
            <select className={selectClassName} onChange={(event) => setCategory(event.target.value)} value={category}>
              {categories.map((entry) => (
                <option key={entry} value={entry}>
                  {entry === "all" ? "All categories" : entry}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredItems.map((item) => (
              <button
                className="rounded-xl border border-[var(--panel-border)] bg-white p-4 text-left transition hover:border-[var(--brand)] hover:shadow-[0_10px_24px_-18px_rgba(15,23,42,0.2)]"
                key={item.id}
                onClick={() => addToCart(item)}
                type="button"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
                  {item.categoryName ?? "Uncategorized"}
                </p>
                <h3 className="mt-3 text-lg font-semibold">{item.itemName}</h3>
                <p className="mt-1 text-sm text-[var(--muted-foreground)]">{item.itemCode}</p>
                <p className="mt-4 font-heading text-2xl">{formatCurrency(item.price)}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Current order</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3 rounded-xl border border-[var(--panel-border)] bg-[var(--panel-muted)] p-4">
            {cart.length ? (
              cart.map((line) => (
                <div className="flex items-center justify-between gap-3" key={line.id}>
                  <div>
                    <p className="font-medium">{line.itemName}</p>
                    <p className="text-sm text-[var(--muted-foreground)]">{formatCurrency(line.price)} each</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button onClick={() => updateQuantity(line.id, line.quantity - 1)} size="sm" type="button" variant="outline">
                      -
                    </Button>
                    <span className="w-8 text-center">{line.quantity}</span>
                    <Button onClick={() => updateQuantity(line.id, line.quantity + 1)} size="sm" type="button" variant="outline">
                      +
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-[var(--muted-foreground)]">No items in the cart yet.</p>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Input onChange={(event) => setInvoiceNumber(event.target.value)} placeholder="Custom invoice no. (optional)" value={invoiceNumber} />
            <select className={selectClassName} onChange={(event) => setPaymentMethod(event.target.value)} value={paymentMethod}>
              <option value="CASH">Cash</option>
              <option value="CARD">Card</option>
              <option value="CHECK">Check</option>
              <option value="TRANSFER">Transfer</option>
            </select>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Input onChange={(event) => setCustomerName(event.target.value)} placeholder="Customer name" value={customerName} />
            <Input onChange={(event) => setCustomerTaxId(event.target.value)} placeholder="Customer tax ID" value={customerTaxId} />
            <Input onChange={(event) => setCustomerAddress(event.target.value)} placeholder="Customer address" value={customerAddress} />
            <Input onChange={(event) => setCustomerPostalCode(event.target.value)} placeholder="Postal code" value={customerPostalCode} />
            <div className="md:col-span-2">
              <Input onChange={(event) => setCustomerCity(event.target.value)} placeholder="City" value={customerCity} />
            </div>
          </div>

          <label className="flex items-center gap-3 rounded-xl border border-[var(--panel-border)] bg-[var(--panel-muted)] px-4 py-3 text-sm">
            <input checked={printImmediately} onChange={(event) => setPrintImmediately(event.target.checked)} type="checkbox" />
            Print immediately through the local fiscal server after saving
          </label>

          <div className="flex items-center justify-between rounded-xl border border-[var(--panel-border)] bg-white px-4 py-4">
            <span className="text-sm text-[var(--muted-foreground)]">Order total</span>
            <span className="font-heading text-3xl">{formatCurrency(total)}</span>
          </div>

          {message ? (
            <div className="rounded-xl border border-[var(--panel-border)] bg-[var(--panel-muted)] px-4 py-3 text-sm">
              {message}
            </div>
          ) : null}

          <Button className="w-full" disabled={isPending || !cart.length} onClick={handleCheckout} size="lg" type="button">
            {isPending ? "Processing..." : "Checkout"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

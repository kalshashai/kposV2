export function formatCurrency(value: number | string) {
  return new Intl.NumberFormat("bs-BA", {
    style: "currency",
    currency: "BAM"
  }).format(Number(value));
}

export function formatDateTime(value: Date | string | null | undefined) {
  if (!value) {
    return "Never";
  }

  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}

export function formatDate(value: Date | string | null | undefined) {
  if (!value) {
    return "N/A";
  }

  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium"
  }).format(date);
}

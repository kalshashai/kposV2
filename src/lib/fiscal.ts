import { PaymentMethod, Prisma } from "@prisma/client";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";

type InvoicePrintInput = {
  invoiceNumber: string;
  paymentMethod: PaymentMethod;
  customer?: {
    name?: string | null;
    address?: string | null;
    taxId?: string | null;
    postalCode?: string | null;
    city?: string | null;
  };
  items: Array<{
    itemCode: string;
    itemName: string;
    quantity: number;
    unitOfMeasure?: string;
    unitPrice: number;
    taxGroup?: string;
    discountPercentage?: number;
  }>;
};

type FiscalCommandResult = {
  success: boolean;
  status: number;
  body: string;
  endpoint: string;
};

type ExecuteFiscalCommandInput = {
  operation: string;
  endpoint: string;
  xml: string;
  triggeredById?: string;
};

const paymentLabel: Record<PaymentMethod, string> = {
  CASH: "Gotovina",
  CARD: "Kartica",
  CHECK: "Cek",
  TRANSFER: "Virman"
};

function requestId() {
  return `${Date.now()}`;
}

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function extractFiscalInvoiceNumber(xml: string) {
  const matches = xml.match(/<Naziv>BrojFiskalnogRacuna<\/Naziv>\s*<Vrijednost>(.*?)<\/Vrijednost>/);
  return matches?.[1] ?? null;
}

export function generateInvoiceXml(input: InvoicePrintInput) {
  const itemsXml = input.items
    .map((item) => {
      return `<RacunStavka>
<artikal>
<Sifra>${escapeXml(item.itemCode)}</Sifra>
<Naziv>${escapeXml(item.itemName)}</Naziv>
<JM>${escapeXml(item.unitOfMeasure ?? "kom")}</JM>
<Cijena>${item.unitPrice.toFixed(2)}</Cijena>
<Stopa>${escapeXml(item.taxGroup ?? "E")}</Stopa>
</artikal>
<Kolicina>${item.quantity}</Kolicina>
<Rabat>${(item.discountPercentage ?? 0).toFixed(2)}</Rabat>
</RacunStavka>`;
    })
    .join("\n");

  const totalAmount = input.items.reduce((acc, item) => {
    const lineTotal = item.quantity * item.unitPrice * (1 - (item.discountPercentage ?? 0) / 100);
    return acc + lineTotal;
  }, 0);

  const hasCustomer = Boolean(input.customer?.name?.trim());
  const payment = paymentLabel[input.paymentMethod];

  const customerXml = hasCustomer
    ? `<Datum>0001-01-01T00:00:00</Datum>
<Kupac>
<Naziv>${escapeXml(input.customer?.name?.trim() ?? "Customer")}</Naziv>${
        input.customer?.taxId ? `\n<IDbroj>${escapeXml(input.customer.taxId)}</IDbroj>` : ""
      }${input.customer?.address ? `\n<Adresa>${escapeXml(input.customer.address)}</Adresa>` : ""}${
        input.customer?.postalCode
          ? `\n<PostanskiBroj>${escapeXml(input.customer.postalCode)}</PostanskiBroj>`
          : ""
      }${input.customer?.city ? `\n<Grad>${escapeXml(input.customer.city)}</Grad>` : ""}
</Kupac>`
    : "";

  return `<?xml version="1.0" encoding="utf-8"?>
<RacunZahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
<BrojZahtjeva>${escapeXml(input.invoiceNumber)}</BrojZahtjeva>
<VrstaZahtjeva>0</VrstaZahtjeva>
<NoviObjekat>
${customerXml}
<StavkeRacuna>
${itemsXml}
</StavkeRacuna>
<VrstePlacanja>
<VrstaPlacanja>
<Oznaka>${payment}</Oznaka>
<Iznos>${totalAmount.toFixed(2)}</Iznos>
</VrstaPlacanja>
</VrstePlacanja>
</NoviObjekat>
</RacunZahtjev>`;
}

export function generateReportXml(
  reportType: "daily" | "periodic" | "state" | "non_fiscal" | "display",
  params?: Record<string, string>
) {
  if (reportType === "daily") {
    return `<?xml version="1.0" encoding="utf-8"?>
<Zahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <BrojZahtjeva>${requestId()}</BrojZahtjeva>
  <VrstaZahtjeva>4</VrstaZahtjeva>
</Zahtjev>`;
  }

  if (reportType === "state") {
    return `<?xml version="1.0" encoding="utf-8"?>
<Zahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <BrojZahtjeva>${requestId()}</BrojZahtjeva>
  <VrstaZahtjeva>3</VrstaZahtjeva>
</Zahtjev>`;
  }

  if (reportType === "periodic") {
    const start = params?.startDate ? new Date(params.startDate) : new Date(Date.now() - 7 * 86400000);
    const end = params?.endDate ? new Date(params.endDate) : new Date(Date.now() - 86400000);

    const startValue = `${start.getMonth() + 1}.${start.getDate()}.${start.getFullYear()} 6:00:00`;
    const endValue = `${end.getMonth() + 1}.${end.getDate()}.${end.getFullYear()} 22:00:00`;

    return `<?xml version="1.0" encoding="utf-8"?>
<Zahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <BrojZahtjeva>${requestId()}</BrojZahtjeva>
  <VrstaZahtjeva>5</VrstaZahtjeva>
  <Parametri>
    <Parametar>
      <Naziv>odDatuma</Naziv>
      <Vrijednost>${startValue}</Vrijednost>
    </Parametar>
    <Parametar>
      <Naziv>doDatuma</Naziv>
      <Vrijednost>${endValue}</Vrijednost>
    </Parametar>
  </Parametri>
</Zahtjev>`;
  }

  if (reportType === "display") {
    return `<Zahtjev>
  <BrojZahtjeva>${requestId()}</BrojZahtjeva>
  <VrstaZahtjeva>10</VrstaZahtjeva>
  <Parametri>
    <Parametar>
      <Naziv>Linija1</Naziv>
      <Vrijednost>${escapeXml(params?.line1 ?? "")}</Vrijednost>
    </Parametar>
    <Parametar>
      <Naziv>Linija2</Naziv>
      <Vrijednost>${escapeXml(params?.line2 ?? "")}</Vrijednost>
    </Parametar>
  </Parametri>
</Zahtjev>`;
  }

  return `<Zahtjev>
  <BrojZahtjeva>${requestId()}</BrojZahtjeva>
  <VrstaZahtjeva>6</VrstaZahtjeva>
  <Parametri>
    <Parametar>
      <Naziv>Text</Naziv>
      <Vrijednost>${escapeXml(params?.text ?? "")}</Vrijednost>
    </Parametar>
  </Parametri>
</Zahtjev>`;
}

export function generateDuplicateXml(
  type: "fiscal_receipt" | "reclaimed_receipt" | "x_report" | "daily_report" | "periodic_report",
  documentNumber?: string
) {
  const id = requestId();

  if (type === "fiscal_receipt") {
    return `<?xml version="1.0" encoding="utf-8"?>
<Zahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <BrojZahtjeva>${id}</BrojZahtjeva>
  <VrstaZahtjeva>3</VrstaZahtjeva>
  <Parametri>
    <Parametar>
      <Naziv>BrojRacuna</Naziv>
      <Vrijednost>${escapeXml(documentNumber ?? "")}</Vrijednost>
    </Parametar>
  </Parametri>
</Zahtjev>`;
  }

  if (type === "reclaimed_receipt") {
    return `<?xml version="1.0" encoding="utf-8"?>
<Zahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <BrojZahtjeva>${id}</BrojZahtjeva>
  <VrstaZahtjeva>4</VrstaZahtjeva>
  <Parametri>
    <Parametar>
      <Naziv>BrojRacuna</Naziv>
      <Vrijednost>${escapeXml(documentNumber ?? "")}</Vrijednost>
    </Parametar>
  </Parametri>
</Zahtjev>`;
  }

  if (type === "daily_report") {
    return `<?xml version="1.0" encoding="utf-8"?>
<Zahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <BrojZahtjeva>${id}</BrojZahtjeva>
  <VrstaZahtjeva>8</VrstaZahtjeva>
  <Parametri>
    <Parametar>
      <Naziv>BrojDnevnogIzvjestaja</Naziv>
      <Vrijednost>${escapeXml(documentNumber ?? "")}</Vrijednost>
    </Parametar>
  </Parametri>
</Zahtjev>`;
  }

  if (type === "periodic_report") {
    return `<?xml version="1.0" encoding="utf-8"?>
<Zahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <BrojZahtjeva>${id}</BrojZahtjeva>
  <VrstaZahtjeva>10</VrstaZahtjeva>
  <Parametri />
</Zahtjev>`;
  }

  return `<?xml version="1.0" encoding="utf-8"?>
<Zahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <BrojZahtjeva>${id}</BrojZahtjeva>
  <VrstaZahtjeva>6</VrstaZahtjeva>
  <Parametri />
</Zahtjev>`;
}

export function generateCashMovementXml(type: "cash_in" | "cash_out", amount: number, paymentMethod: PaymentMethod) {
  const requestType = type === "cash_in" ? "7" : "8";
  return `<?xml version="1.0" encoding="utf-8"?>
<RacunZahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
<BrojZahtjeva>${requestId()}</BrojZahtjeva>
<VrstaZahtjeva>${requestType}</VrstaZahtjeva>
<NoviObjekat>
<Oznaka>${paymentLabel[paymentMethod]}</Oznaka>
<Iznos>${amount.toFixed(2)}</Iznos>
</NoviObjekat>
</RacunZahtjev>`;
}

export function getPrinterConnectionStatus() {
  return {
    mode: "direct" as const,
    ok: true,
    printerBaseUrl: env.LOCAL_PRINTER_BASE_URL.replace(/\/$/, "")
  };
}

export async function executeFiscalCommand(input: ExecuteFiscalCommandInput) {
  const job = await prisma.fiscalJob.create({
    data: {
      operation: input.operation,
      status: "PENDING",
      requestPayload: {
        endpoint: input.endpoint,
        xml: input.xml
      } satisfies Prisma.InputJsonValue,
      triggeredById: input.triggeredById
    }
  });

  try {
    const endpoint = input.endpoint.replace(/^\//, "");
    const response = await fetch(`${env.LOCAL_PRINTER_BASE_URL.replace(/\/$/, "")}/${endpoint}`, {
      method: "POST",
      headers: {
        "content-type": "application/xml"
      },
      body: input.xml,
      signal: AbortSignal.timeout(env.LOCAL_PRINTER_TIMEOUT_MS)
    });

    const body = await response.text();
    const data: FiscalCommandResult = {
      success: response.ok,
      status: response.status,
      body,
      endpoint
    };

    await prisma.fiscalJob.update({
      where: { id: job.id },
      data: {
        status: data.success ? "SUCCESS" : "FAILED",
        responsePayload: data as Prisma.InputJsonValue,
        errorMessage: data.success ? null : data.body
      }
    });

    return data;
  } catch (error) {
    await prisma.fiscalJob.update({
      where: { id: job.id },
      data: {
        status: "FAILED",
        errorMessage: error instanceof Error ? error.message : "Unknown printer error"
      }
    });

    throw error;
  }
}

import type { ProductDto, SaleDto } from "@/lib/shop/types";

const currency = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  maximumFractionDigits: 0,
});

export function formatMoney(amount: number) {
  return currency.format(amount);
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  }).format(new Date(value));
}

export function downloadReceipt(sale: SaleDto, organizationName: string) {
  const items = sale.items
    .map(
      (item) =>
        `<tr><td>${escapeHtml(item.name)} (${escapeHtml(item.sku)}) × ${item.quantity}</td><td>${escapeHtml(
          formatMoney(item.lineTotal),
        )}</td></tr>`,
    )
    .join("");
  const cashDetails =
    sale.amountTendered !== undefined && sale.changeDue !== undefined
      ? `<p>Cash received: ${escapeHtml(
          formatMoney(sale.amountTendered),
        )}</p><p>Change to give: ${escapeHtml(formatMoney(sale.changeDue))}</p>`
      : "";
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Receipt ${escapeHtml(sale.receiptNumber)}</title>
<style>
body{font:14px/1.5 Arial,sans-serif;color:#111;max-width:420px;margin:32px auto;padding:24px}
h1,p{margin:0 0 8px}header{text-align:center;border-bottom:1px dashed #888;padding-bottom:16px}
.meta{padding:14px 0;border-bottom:1px dashed #888;font-size:12px}
table{width:100%;border-collapse:collapse;margin:14px 0}
td{padding:6px 0}td:last-child{text-align:right}
.total{display:flex;justify-content:space-between;border-top:1px dashed #888;padding-top:12px;font-weight:bold}
footer{text-align:center;margin-top:22px;font-size:12px}
@media print{body{margin:0 auto}}
</style>
</head>
<body>
<header><h1>${escapeHtml(organizationName)}</h1><p>Sales receipt</p></header>
<div class="meta">
<p>Receipt: ${escapeHtml(sale.receiptNumber)}</p>
<p>Date: ${escapeHtml(formatDateTime(sale.createdAt))}</p>
<p>Cashier: ${escapeHtml(sale.cashierName)}</p>
<p>Payment: ${escapeHtml(sale.paymentMethod)}</p>
${cashDetails}
</div>
<table><tbody>${items}</tbody></table>
<div class="total"><span>Total</span><span>${escapeHtml(
    formatMoney(sale.total),
  )}</span></div>
<footer>Thank you for shopping with us.</footer>
</body>
</html>`;
  downloadFile(
    `receipt-${slugify(sale.receiptNumber)}.html`,
    html,
    "text/html;charset=utf-8",
  );
}

export function downloadRestockList(
  organizationName: string,
  products: ProductDto[],
  lines: { productId: string; quantity: number }[],
) {
  const rows = lines.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId);
    return product && line.quantity > 0
      ? [[product.name, product.sku, product.stock, line.quantity]]
      : [];
  });
  if (!rows.length) return false;

  const csv = [
    ["Product", "SKU", "Current stock", "Quantity to buy"],
    ...rows,
  ]
    .map((row) => row.map(escapeCsv).join(","))
    .join("\r\n");
  downloadFile(
    `${slugify(organizationName)}-restock-list.csv`,
    csv,
    "text/csv;charset=utf-8",
  );
  return true;
}

function downloadFile(filename: string, contents: string, type: string) {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const replacements: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return replacements[character] ?? character;
  });
}

function escapeCsv(value: string | number) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function slugify(value: string) {
  return (
    value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") ||
    "shop"
  );
}

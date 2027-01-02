"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getShopAnalyticsAction } from "@/lib/actions/shop";
import type { ShopAnalyticsData } from "@/lib/shop/types";
import {
  Download,
  FileDown,
  Package,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { formatDateTime, formatMoney } from "@/components/shop/shop-format";
import { toast } from "sonner";

type Period = "day" | "week" | "month" | "year";

const periodLabels: Record<Period, string> = {
  day: "Today",
  week: "This week",
  month: "This month",
  year: "This year",
};

type ReportSection = {
  title: string;
  headers: string[];
  rows: string[][];
  filters: string;
};

const periodOptions = [
  { value: "day", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "year", label: "This year" },
] as const;

async function savePdfReport(
  organizationName: string,
  reportTitle: string,
  sections: ReportSection[],
) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const document = new jsPDF({
    orientation: "landscape",
    unit: "pt",
    format: "a4",
  });
  const pageWidth = document.internal.pageSize.getWidth();
  const pageHeight = document.internal.pageSize.getHeight();
  const generatedAt = formatDateTime(new Date().toISOString());
  document.setProperties({
    title: reportTitle,
    subject: `${organizationName} shop report`,
    author: organizationName,
  });

  sections.forEach((section, index) => {
    if (index > 0) document.addPage();
    autoTable(document, {
      head: [section.headers],
      body: section.rows.length
        ? section.rows
        : [section.headers.map((_, column) => column === 0 ? "No matching records" : "")],
      startY: 94,
      margin: { top: 94, right: 40, bottom: 42, left: 40 },
      theme: "grid",
      styles: {
        font: "helvetica",
        fontSize: 8,
        cellPadding: 6,
        overflow: "linebreak",
        textColor: [39, 51, 46],
        lineColor: [222, 230, 225],
      },
      headStyles: {
        fillColor: [23, 79, 58],
        textColor: [255, 255, 255],
        fontStyle: "bold",
      },
      alternateRowStyles: { fillColor: [245, 248, 246] },
      didDrawPage: () => {
        document.setFillColor(23, 79, 58);
        document.rect(0, 0, pageWidth, 58, "F");
        document.setTextColor(255, 255, 255);
        document.setFont("helvetica", "bold");
        document.setFontSize(14);
        document.text(organizationName, 40, 24);
        document.setFont("helvetica", "normal");
        document.setFontSize(10);
        document.text(`${reportTitle}  |  ${section.title}`, 40, 43);
        document.setTextColor(77, 91, 83);
        document.setFontSize(8);
        document.text(
          `Filters: ${section.filters}`,
          40,
          76,
          { maxWidth: pageWidth - 80 },
        );
        document.text(
          `Generated ${generatedAt}`,
          40,
          pageHeight - 20,
        );
        document.text(
          `Page ${document.getNumberOfPages()}`,
          pageWidth - 40,
          pageHeight - 20,
          { align: "right" },
        );
      },
    });
  });

  const filename = `${organizationName}-${reportTitle}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  document.save(`${filename || "shop-report"}.pdf`);
}

function FilterSelect({
  value,
  options,
  onChange,
  label,
  className = "w-full sm:w-44",
}: {
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  label: string;
  className?: string;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className={className} aria-label={label}>
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function ShopAnalyticsDashboard({
  data,
  organizationId,
}: {
  data: ShopAnalyticsData;
  organizationId: string;
}) {
  const [comparisonPeriod, setComparisonPeriod] = useState<
    "week" | "month" | "year"
  >("week");
  const [analyticsByPeriod, setAnalyticsByPeriod] = useState<
    Partial<Record<Period, ShopAnalyticsData>>
  >(() => ({ month: data }));
  const [salesMetricPeriod, setSalesMetricPeriod] = useState<Period>("month");
  const [profitMetricPeriod, setProfitMetricPeriod] = useState<Period>("month");
  const [stockUnitsCategory, setStockUnitsCategory] = useState("all");
  const [stockValueCategory, setStockValueCategory] = useState("all");
  const [metricCashierId, setMetricCashierId] = useState("all");
  const [stockSearch, setStockSearch] = useState("");
  const [stockTableCategory, setStockTableCategory] = useState("all");
  const [salesTablePeriod, setSalesTablePeriod] = useState<Period>("month");
  const [salesTableCashierId, setSalesTableCashierId] = useState("all");
  const [salesPaymentMethod, setSalesPaymentMethod] = useState("all");
  const [salesSearch, setSalesSearch] = useState("");
  const [restockTablePeriod, setRestockTablePeriod] = useState<Period>("month");
  const [restockAttendantId, setRestockAttendantId] = useState("all");
  const [restockSearch, setRestockSearch] = useState("");
  const periodRequests = useRef(
    new Map<Period, Promise<ShopAnalyticsData>>(),
  );

  const requestPeriodData = useCallback(
    async (nextPeriod: Period) => {
      const pending = periodRequests.current.get(nextPeriod);
      if (pending) return pending;

      const request = (async () => {
        const result = await getShopAnalyticsAction(nextPeriod, organizationId);
        if (!result.success) throw new Error(result.error);
        setAnalyticsByPeriod((current) => ({
          ...current,
          [nextPeriod]: result.data,
        }));
        return result.data;
      })();
      periodRequests.current.set(nextPeriod, request);
      try {
        return await request;
      } finally {
        periodRequests.current.delete(nextPeriod);
      }
    },
    [organizationId],
  );

  useEffect(() => {
    let active = true;
    let refreshing = false;
    let refreshErrorShown = false;

    async function refreshAnalytics() {
      if (refreshing || document.visibilityState !== "visible") return;
      refreshing = true;
      try {
        await Promise.all(
          [
            salesMetricPeriod,
            profitMetricPeriod,
            salesTablePeriod,
            restockTablePeriod,
          ].map(requestPeriodData),
        );
        if (active) refreshErrorShown = false;
      } catch (error) {
        if (active && !refreshErrorShown) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Live analytics could not be refreshed.",
          );
          refreshErrorShown = true;
        }
      } finally {
        refreshing = false;
      }
    }

    const intervalId = window.setInterval(() => {
      void refreshAnalytics();
    }, 15_000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [
    profitMetricPeriod,
    requestPeriodData,
    restockTablePeriod,
    salesMetricPeriod,
    salesTablePeriod,
  ]);

  const analyticsData = analyticsByPeriod.month ?? data;
  const salesMetricData = analyticsByPeriod[salesMetricPeriod] ?? data;
  const profitMetricData = analyticsByPeriod[profitMetricPeriod] ?? data;
  const salesTableData = analyticsByPeriod[salesTablePeriod] ?? data;
  const restockTableData = analyticsByPeriod[restockTablePeriod] ?? data;
  const comparison = analyticsData.productComparisons[comparisonPeriod];
  const rankedProducts = comparison.products
    .map((product) => ({
      ...product,
      total: product.quantities.reduce((sum, amount) => sum + amount, 0),
    }))
    .sort((left, right) => right.total - left.total)
    .slice(0, 3);
  const chartRows = comparison.categories.map((category, index) => {
    const row: Record<string, string | number> = { category };
    rankedProducts.forEach((product, productIndex) => {
      row[`product_${productIndex}`] = product.quantities[index] ?? 0;
    });
    return row;
  });
  const comparisonLabels = {
    week: "Weekly comparison",
    month: "Monthly comparison",
    year: "Yearly comparison",
  } as const;
  const productColors = ["#174F3A", "#E65318", "#2563EB"];
  const categories = [
    ...new Set(analyticsData.products.map((product) => product.category)),
  ].sort((left, right) => left.localeCompare(right));
  const attendantNames = new Map<string, string>();
  Object.values(analyticsByPeriod).forEach((periodData) => {
    periodData?.sales.forEach((sale) =>
      attendantNames.set(sale.cashierId, sale.cashierName),
    );
    periodData?.restocks.forEach((restock) =>
      attendantNames.set(restock.attendantId, restock.attendantName),
    );
  });
  const attendantOptions = [
    { value: "all", label: "All salespeople" },
    ...[...attendantNames].map(([value, label]) => ({ value, label })),
  ];
  const categoryOptions = [
    { value: "all", label: "All categories" },
    ...categories.map((category) => ({ value: category, label: category })),
  ];
  const metricSales = salesMetricData.sales.filter(
    (sale) => metricCashierId === "all" || sale.cashierId === metricCashierId,
  );
  const metricProfitSales = profitMetricData.sales.filter(
    (sale) => metricCashierId === "all" || sale.cashierId === metricCashierId,
  );
  const revenue = metricSales.reduce((total, sale) => total + sale.total, 0);
  const salesProfit = metricProfitSales.reduce(
    (total, sale) => total + sale.profit,
    0,
  );
  const stockUnitsProducts = analyticsData.products.filter(
    (product) =>
      stockUnitsCategory === "all" || product.category === stockUnitsCategory,
  );
  const stockValueProducts = analyticsData.products.filter(
    (product) =>
      stockValueCategory === "all" || product.category === stockValueCategory,
  );
  const stockCount = stockUnitsProducts.reduce(
    (total, product) => total + product.stock,
    0,
  );
  const stockValue = stockValueProducts.reduce(
    (total, product) => total + product.stock * product.purchasePrice,
    0,
  );
  const filteredProducts = analyticsData.products.filter((product) => {
    const query = stockSearch.trim().toLowerCase();
    return (
      (stockTableCategory === "all" ||
        product.category === stockTableCategory) &&
      (!query ||
        `${product.name} ${product.sku} ${product.category}`
          .toLowerCase()
          .includes(query))
    );
  });
  const filteredRestocks = restockTableData.restocks.filter((restock) => {
    const query = restockSearch.trim().toLowerCase();
    return (
      (restockAttendantId === "all" ||
        restock.attendantId === restockAttendantId) &&
      (!query ||
        `${restock.id} ${restock.attendantName} ${restock.items
          .map((item) => item.name)
          .join(" ")}`
          .toLowerCase()
          .includes(query))
    );
  });
  const filteredSales = salesTableData.sales.filter((sale) => {
    const query = salesSearch.trim().toLowerCase();
    return (
      (salesTableCashierId === "all" ||
        sale.cashierId === salesTableCashierId) &&
      (salesPaymentMethod === "all" ||
        sale.paymentMethod === salesPaymentMethod) &&
      (!query ||
        `${sale.receiptNumber} ${sale.cashierName} ${sale.items
          .map((item) => `${item.name} ${item.sku}`)
          .join(" ")}`
          .toLowerCase()
          .includes(query))
    );
  });

  async function updatePeriod(
    nextPeriod: string,
    currentPeriod: Period,
    setPeriod: (period: Period) => void,
  ) {
    if (nextPeriod === currentPeriod) return;
    const validPeriod = periodOptions.find(
      (option) => option.value === nextPeriod,
    )?.value;
    if (!validPeriod) return;
    try {
      await requestPeriodData(validPeriod);
      setPeriod(validPeriod);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Analytics could not be loaded.",
      );
    }
  }

  async function downloadReport(title: string, sections: ReportSection[]) {
    try {
      await savePdfReport(analyticsData.organizationName, title, sections);
      toast.success(`${title} PDF downloaded.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The PDF report could not be generated.",
      );
    }
  }

  const selectedMetricCashier =
    attendantNames.get(metricCashierId) ?? "All salespeople";
  const stockMetricFilters = [
    stockUnitsCategory === "all" ? "All categories" : stockUnitsCategory,
    stockValueCategory === "all" ? "All categories" : stockValueCategory,
  ];
  const stockReportRows = filteredProducts.map((product) => [
    product.name,
    product.sku,
    product.category,
    formatMoney(product.purchasePrice),
    formatMoney(product.sellingPrice),
    product.stock.toLocaleString(),
    formatMoney(product.stock * product.purchasePrice),
  ]);
  const restockReportRows = filteredRestocks.map((restock) => [
    formatDateTime(restock.createdAt),
    restock.id,
    `${restock.attendantName} (${restock.attendantEmail})`,
    restock.items
      .map((item) => `${item.name} x ${item.quantity}`)
      .join(", "),
    formatMoney(restock.totalCost),
  ]);
  const salesReportRows = filteredSales.map((sale) => [
    formatDateTime(sale.createdAt),
    sale.receiptNumber,
    sale.cashierName,
    sale.paymentMethod,
    sale.items
      .map((item) => `${item.name} x ${item.quantity}`)
      .join(", "),
    formatMoney(sale.total),
    formatMoney(sale.profit),
  ]);
  const stockReport: ReportSection = {
    title: "Available stock",
    headers: [
      "Product",
      "SKU",
      "Category",
      "Buying price",
      "Selling price",
      "Available",
      "Stock cost",
    ],
    rows: stockReportRows,
    filters: `Category: ${stockTableCategory === "all" ? "All" : stockTableCategory}; Search: ${stockSearch || "None"}`,
  };
  const restockReport: ReportSection = {
    title: `Restock batches - ${periodLabels[restockTablePeriod]}`,
    headers: ["Date", "Batch", "Attendant", "Products", "Purchase total"],
    rows: restockReportRows,
    filters: `Period: ${periodLabels[restockTablePeriod]}; Attendant: ${restockAttendantId === "all" ? "All" : attendantNames.get(restockAttendantId) ?? "Selected"}; Search: ${restockSearch || "None"}`,
  };
  const salesReport: ReportSection = {
    title: `Sales - ${periodLabels[salesTablePeriod]}`,
    headers: [
      "Date",
      "Receipt",
      "Cashier",
      "Payment",
      "Products",
      "Sales",
      "Profit",
    ],
    rows: salesReportRows,
    filters: `Period: ${periodLabels[salesTablePeriod]}; Cashier: ${salesTableCashierId === "all" ? "All" : attendantNames.get(salesTableCashierId) ?? "Selected"}; Payment: ${salesPaymentMethod === "all" ? "All" : salesPaymentMethod}; Search: ${salesSearch || "None"}`,
  };
  const fullReportSections: ReportSection[] = [
    {
      title: "Key metrics",
      headers: ["Metric", "Value", "Filter"],
      rows: [
        [
          "Sales revenue",
          formatMoney(revenue),
          `${periodLabels[salesMetricPeriod]} - ${selectedMetricCashier}`,
        ],
        [
          "Transactions",
          metricSales.length.toLocaleString(),
          `${periodLabels[salesMetricPeriod]} - ${selectedMetricCashier}`,
        ],
        [
          "Gross profit",
          formatMoney(salesProfit),
          `${periodLabels[profitMetricPeriod]} - ${selectedMetricCashier}`,
        ],
        [
          "Available units",
          stockCount.toLocaleString(),
          stockMetricFilters[0],
        ],
        ["Stock purchase value", formatMoney(stockValue), stockMetricFilters[1]],
      ],
      filters: "Each metric uses its selected filter",
    },
    stockReport,
    restockReport,
    salesReport,
  ];

  return (
    <main className="mx-auto max-w-[1500px] space-y-6 pb-10 pt-5 text-foreground print:max-w-none print:pt-0">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            Shop analytics / {analyticsData.organizationName}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            Shop analytics
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Sales by attendant, available stock, and recorded restock batches.
            Analytics refresh automatically every 15 seconds while this page is
            open.
          </p>
        </div>
        <div className="print:hidden flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={() =>
              void downloadReport("Shop analytics report", fullReportSections)
            }
          >
            <FileDown aria-hidden="true" />
            Download full PDF report
          </Button>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4 print:hidden">
        <div>
          <p className="text-sm font-medium">Metric salesperson filter</p>
          <p className="text-xs text-muted-foreground">
            Applies to sales and gross profit metrics only.
          </p>
        </div>
        <FilterSelect
          value={metricCashierId}
          options={attendantOptions}
          onChange={setMetricCashierId}
          label="Filter metrics by salesperson"
        />
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Sales"
          value={formatMoney(revenue)}
          detail={`${metricSales.length} transactions · ${periodLabels[salesMetricPeriod]}`}
          icon={ShoppingBag}
          className="border-0 bg-gradient-to-br from-emerald-600 to-green-900 text-white"
          filter={
            <FilterSelect
              value={salesMetricPeriod}
              options={periodOptions.map((option) => ({ ...option }))}
              onChange={(value) =>
                void updatePeriod(value, salesMetricPeriod, setSalesMetricPeriod)
              }
              label="Sales metric period"
              className="w-full border-white/30 bg-white/10 text-white sm:w-36"
            />
          }
        />
        <MetricCard
          title="Gross profit"
          value={formatMoney(salesProfit)}
          detail={periodLabels[profitMetricPeriod]}
          icon={TrendingUp}
          className="border-0 bg-gradient-to-br from-orange-500 to-rose-700 text-white"
          filter={
            <FilterSelect
              value={profitMetricPeriod}
              options={periodOptions.map((option) => ({ ...option }))}
              onChange={(value) =>
                void updatePeriod(value, profitMetricPeriod, setProfitMetricPeriod)
              }
              label="Profit metric period"
              className="w-full border-white/30 bg-white/10 text-white sm:w-36"
            />
          }
        />
        <MetricCard
          title="Total Available stock"
          value={stockCount.toLocaleString()}
          detail={`${stockUnitsCategory === "all" ? "Across all categories" : stockUnitsCategory}`}
          icon={Package}
          className="border-0 bg-gradient-to-br from-sky-600 to-blue-900 text-white"
          filter={
            <FilterSelect
              value={stockUnitsCategory}
              options={categoryOptions}
              onChange={setStockUnitsCategory}
              label="Stock units category"
              className="w-full border-white/30 bg-white/10 text-white sm:w-36"
            />
          }
        />
        <MetricCard
          title="Stock purchase value"
          value={formatMoney(stockValue)}
          detail={`${stockValueCategory === "all" ? "All categories" : stockValueCategory} at buying price`}
          icon={Package}
          className="border-0 bg-gradient-to-br from-violet-600 to-indigo-900 text-white"
          filter={
            <FilterSelect
              value={stockValueCategory}
              options={categoryOptions}
              onChange={setStockValueCategory}
              label="Stock value category"
              className="w-full border-white/30 bg-white/10 text-white sm:w-36"
            />
          }
        />
      </section>

      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 sm:flex-row">
          <div>
            <CardTitle>
              Best-selling products — {comparisonLabels[comparisonPeriod]}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Units sold per time bucket, ranked by total units for this period.
            </p>
          </div>
          <Select
            value={comparisonPeriod}
            onValueChange={(value) =>
              setComparisonPeriod(value as typeof comparisonPeriod)
            }
          >
            <SelectTrigger
              className="w-full sm:w-56"
              aria-label="Sales comparison period"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Weekly comparison</SelectItem>
              <SelectItem value="month">Monthly comparison</SelectItem>
              <SelectItem value="year">Yearly comparison</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {rankedProducts.length ? (
            <>
              <div className="h-[360px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartRows}
                    margin={{ top: 8, right: 12, bottom: 8, left: 4 }}
                    barCategoryGap="24%"
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                    <YAxis
                      tickFormatter={(value: number) => value.toLocaleString()}
                      width={48}
                    />
                    <Tooltip
                      formatter={(value) =>
                        `${Number(value).toLocaleString()} units`
                      }
                    />
                    {rankedProducts.map((product, index) => (
                      <Bar
                        key={product.id}
                        dataKey={`product_${index}`}
                        name={product.name}
                        fill={productColors[index]}
                        radius={[3, 3, 0, 0]}
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 border-t pt-4">
                {rankedProducts.map((product, index) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-2 text-sm"
                  >
                    <span
                      className="size-3 rounded-sm"
                      style={{ backgroundColor: productColors[index] }}
                      aria-hidden="true"
                    />
                    <span className="font-medium">{product.name}</span>
                    <span className="text-muted-foreground">
                      {product.total} units
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No product sales were recorded for this comparison period.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="gap-3">
          <div>
            <CardTitle>Available stock</CardTitle>
            <p className="text-sm text-muted-foreground">
              Stock is listed by price lot so changes to a product&apos;s prices
              do not overwrite older stock.
            </p>
          </div>
          <div className="print:hidden flex flex-wrap items-center gap-2">
            <Input
              value={stockSearch}
              onChange={(event) => setStockSearch(event.target.value)}
              placeholder="Search product or SKU"
              aria-label="Search available stock"
              className="w-full sm:w-52"
            />
            <FilterSelect
              value={stockTableCategory}
              options={categoryOptions}
              onChange={setStockTableCategory}
              label="Filter stock by category"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                void downloadReport("Available stock report", [stockReport])
              }
            >
              <Download aria-hidden="true" />
              Download PDF
            </Button>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b text-xs uppercase text-muted-foreground">
                <th className="px-3 py-3">Product / lot code</th>
                <th className="px-3 py-3">Category</th>
                <th className="px-3 py-3 text-right">Buying price</th>
                <th className="px-3 py-3 text-right">Selling price</th>
                <th className="px-3 py-3 text-right">Available</th>
                <th className="px-3 py-3 text-right">Stock cost</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id} className="border-b last:border-0">
                  <td className="px-3 py-3 font-medium">
                    {product.name}
                    <span className="ml-2 text-xs text-muted-foreground">
                      {product.sku}
                    </span>
                  </td>
                  <td className="px-3 py-3">{product.category}</td>
                  <td className="px-3 py-3 text-right">
                    {formatMoney(product.purchasePrice)}
                  </td>
                  <td className="px-3 py-3 text-right">
                    {formatMoney(product.sellingPrice)}
                  </td>
                  <td className="px-3 py-3 text-right">
                    {product.stock.toLocaleString()}
                  </td>
                  <td className="px-3 py-3 text-right">
                    {formatMoney(product.stock * product.purchasePrice)}
                  </td>
                </tr>
              ))}
              {!filteredProducts.length && (
                <tr>
                  <td
                    className="px-3 py-8 text-center text-muted-foreground"
                    colSpan={6}
                  >
                    No stock matches these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="gap-3">
          <div>
            <CardTitle>
              Restock batches — {periodLabels[restockTablePeriod]}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Each batch records who restocked, what was purchased, quantities,
              prices, and total cost.
            </p>
          </div>
          <div className="print:hidden flex flex-wrap items-center gap-2">
            <FilterSelect
              value={restockTablePeriod}
              options={periodOptions.map((option) => ({ ...option }))}
              onChange={(value) =>
                void updatePeriod(value, restockTablePeriod, setRestockTablePeriod)
              }
              label="Restock period"
            />
            <FilterSelect
              value={restockAttendantId}
              options={attendantOptions}
              onChange={setRestockAttendantId}
              label="Filter restocks by attendant"
            />
            <Input
              value={restockSearch}
              onChange={(event) => setRestockSearch(event.target.value)}
              placeholder="Search batch or product"
              aria-label="Search restock batches"
              className="w-full sm:w-52"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                void downloadReport("Restock batches report", [restockReport])
              }
            >
              <Download aria-hidden="true" />
              Download PDF
            </Button>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b text-xs uppercase text-muted-foreground">
                <th className="px-3 py-3">Date / batch</th>
                <th className="px-3 py-3">Attendant</th>
                <th className="px-3 py-3">Products and quantities</th>
                <th className="px-3 py-3 text-right">Purchase total</th>
              </tr>
            </thead>
            <tbody>
              {filteredRestocks.map((restock) => (
                <tr
                  key={restock.id}
                  className="border-b align-top last:border-0"
                >
                  <td className="px-3 py-3">
                    <div>{formatDateTime(restock.createdAt)}</div>
                    <div className="text-xs text-muted-foreground">
                      {restock.id}
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <div>{restock.attendantName}</div>
                    <div className="text-xs text-muted-foreground">
                      {restock.attendantEmail}
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    {restock.items.map((item) => (
                      <div key={item.productId}>
                        {item.name} × {item.quantity}
                        <span className="text-muted-foreground">
                          {" "}
                          · buy {formatMoney(item.purchasePrice)} · sell{" "}
                          {formatMoney(item.sellingPrice)}
                        </span>
                      </div>
                    ))}
                  </td>
                  <td className="px-3 py-3 text-right font-medium">
                    {formatMoney(restock.totalCost)}
                  </td>
                </tr>
              ))}
              {!filteredRestocks.length && (
                <tr>
                  <td
                    className="px-3 py-8 text-center text-muted-foreground"
                    colSpan={4}
                  >
                    No restock batches match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="gap-3">
          <div>
            <CardTitle>Sales — {periodLabels[salesTablePeriod]}</CardTitle>
            <p className="text-sm text-muted-foreground">
              Completed sales for the selected period, including the attendant
              and sale totals.
            </p>
          </div>
          <div className="print:hidden flex flex-wrap items-center gap-2">
            <FilterSelect
              value={salesTablePeriod}
              options={periodOptions.map((option) => ({ ...option }))}
              onChange={(value) =>
                void updatePeriod(value, salesTablePeriod, setSalesTablePeriod)
              }
              label="Sales table period"
            />
            <FilterSelect
              value={salesTableCashierId}
              options={attendantOptions}
              onChange={setSalesTableCashierId}
              label="Filter sales by cashier"
            />
            <FilterSelect
              value={salesPaymentMethod}
              options={[
                { value: "all", label: "All payment methods" },
                { value: "Cash", label: "Cash" },
                { value: "Mobile money", label: "Mobile money" },
                { value: "Card", label: "Card" },
              ]}
              onChange={setSalesPaymentMethod}
              label="Filter sales by payment method"
            />
            <Input
              value={salesSearch}
              onChange={(event) => setSalesSearch(event.target.value)}
              placeholder="Search receipt or product"
              aria-label="Search sales"
              className="w-full sm:w-52"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                void downloadReport("Sales report", [salesReport])
              }
            >
              <Download aria-hidden="true" />
              Download PDF
            </Button>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead>
              <tr className="border-b text-xs uppercase text-muted-foreground">
                <th className="px-3 py-3">Date / receipt</th>
                <th className="px-3 py-3">Attendant</th>
                <th className="px-3 py-3">Products</th>
                <th className="px-3 py-3 text-right">Sales</th>
                <th className="px-3 py-3 text-right">Profit</th>
              </tr>
            </thead>
            <tbody>
              {filteredSales.map((sale) => (
                <tr key={sale.id} className="border-b align-top last:border-0">
                  <td className="px-3 py-3">
                    <div>{formatDateTime(sale.createdAt)}</div>
                    <div className="text-xs text-muted-foreground">
                      {sale.receiptNumber}
                    </div>
                  </td>
                  <td className="px-3 py-3">{sale.cashierName}</td>
                  <td className="px-3 py-3">
                    {sale.items.map((item) => (
                      <div key={`${sale.id}-${item.productId}`}>
                        {item.name} ({item.sku}) × {item.quantity} @{" "}
                        {formatMoney(item.sellingPrice)}
                      </div>
                    ))}
                  </td>
                  <td className="px-3 py-3 text-right">
                    {formatMoney(sale.total)}
                  </td>
                  <td className="px-3 py-3 text-right">
                    {formatMoney(sale.profit)}
                  </td>
                </tr>
              ))}
              {!filteredSales.length && (
                <tr>
                  <td
                    className="px-3 py-8 text-center text-muted-foreground"
                    colSpan={5}
                  >
                    No sales match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
      <p className="hidden text-center text-xs text-muted-foreground print:block">
        {analyticsData.organizationName} · Shop analytics report
      </p>
    </main>
  );
}

function MetricCard({
  title,
  value,
  detail,
  icon: Icon,
  filter,
  className,
}: {
  title: string;
  value: string;
  detail: string;
  icon: typeof Package;
  filter: ReactNode;
  className: string;
}) {
  return (
    <Card className={`${className} shadow-md`}>
      <CardHeader className="space-y-3 pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <Icon className="size-5 text-white/80" aria-hidden="true" />
        </div>
        {filter}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold tracking-tight">{value}</div>
        <p className="mt-1 text-xs text-white/80">{detail}</p>
      </CardContent>
    </Card>
  );
}

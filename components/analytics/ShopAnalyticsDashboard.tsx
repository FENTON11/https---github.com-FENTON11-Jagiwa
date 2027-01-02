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
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getShopAnalyticsAction } from "@/lib/actions/shop";
import type { ShopAnalyticsData } from "@/lib/shop/types";
import { Download, Package, ShoppingBag, TrendingUp } from "lucide-react";
import { formatDateTime, formatMoney } from "@/components/shop/shop-format";
import { toast } from "sonner";

type Period = "day" | "week" | "month" | "year";

const periodLabels: Record<Period, string> = {
  day: "Today",
  week: "This week",
  month: "This month",
  year: "This year",
};

function saveAsPdf() {
  window.print();
}

export default function ShopAnalyticsDashboard({
  data,
  organizationId,
}: {
  data: ShopAnalyticsData;
  organizationId: string;
}) {
  const [period, setPeriod] = useState<Period>("month");
  const [comparisonPeriod, setComparisonPeriod] = useState<
    "week" | "month" | "year"
  >("week");
  const [analyticsData, setAnalyticsData] = useState(data);
  const [loadingPeriod, setLoadingPeriod] = useState(false);

  useEffect(() => {
    let active = true;
    let refreshing = false;
    let refreshErrorShown = false;

    async function refreshAnalytics() {
      if (refreshing || document.visibilityState !== "visible") return;
      refreshing = true;
      try {
        const result = await getShopAnalyticsAction(period, organizationId);
        if (!result.success) throw new Error(result.error);
        if (active) {
          setAnalyticsData(result.data);
          refreshErrorShown = false;
        }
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
  }, [organizationId, period]);

  const sales = analyticsData.sales;
  const restocks = analyticsData.restocks;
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
  const revenue = sales.reduce((total, sale) => total + sale.total, 0);
  const profit = sales.reduce((total, sale) => total + sale.profit, 0);
  const stockCount = analyticsData.products.reduce(
    (total, product) => total + product.stock,
    0,
  );
  const stockValue = analyticsData.products.reduce(
    (total, product) => total + product.stock * product.purchasePrice,
    0,
  );

  async function changePeriod(nextPeriod: Period) {
    if (nextPeriod === period || loadingPeriod) return;
    setLoadingPeriod(true);
    try {
      const result = await getShopAnalyticsAction(nextPeriod, organizationId);
      if (!result.success) throw new Error(result.error);
      setAnalyticsData(result.data);
      setPeriod(nextPeriod);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Analytics could not be loaded.",
      );
    } finally {
      setLoadingPeriod(false);
    }
  }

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
          <label className="sr-only" htmlFor="shop-analytics-period">
            Report period
          </label>
          <select
            id="shop-analytics-period"
            value={period}
            disabled={loadingPeriod}
            onChange={(event) =>
              void changePeriod(event.target.value as Period)
            }
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          >
            {Object.entries(periodLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <Button onClick={saveAsPdf}>
            <Download aria-hidden="true" />
            Save report as PDF
          </Button>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Sales"
          value={formatMoney(revenue)}
          detail={`${sales.length} transactions`}
          icon={ShoppingBag}
        />
        <MetricCard
          title="Gross profit"
          value={formatMoney(profit)}
          detail={periodLabels[period]}
          icon={TrendingUp}
        />
        <MetricCard
          title="Total Available stock"
          value={stockCount.toLocaleString()}
          detail="Across all stock lots"
          icon={Package}
        />
        <MetricCard
          title="Stock purchase value"
          value={formatMoney(stockValue)}
          detail="At each lot's buying price"
          icon={Package}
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
        <CardHeader>
          <CardTitle>Available stock</CardTitle>
          <p className="text-sm text-muted-foreground">
            Stock is listed by price lot so changes to a product&apos;s prices
            do not overwrite older stock.
          </p>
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
              {analyticsData.products.map((product) => (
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
              {!analyticsData.products.length && (
                <tr>
                  <td
                    className="px-3 py-8 text-center text-muted-foreground"
                    colSpan={6}
                  >
                    No stock is available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Restock batches — {periodLabels[period]}</CardTitle>
          <p className="text-sm text-muted-foreground">
            Each batch records who restocked, what was purchased, quantities,
            prices, and total cost.
          </p>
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
              {restocks.map((restock) => (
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
              {!restocks.length && (
                <tr>
                  <td
                    className="px-3 py-8 text-center text-muted-foreground"
                    colSpan={4}
                  >
                    No restock batches were recorded{" "}
                    {periodLabels[period].toLowerCase()}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sales — {periodLabels[period]}</CardTitle>
          <p className="text-sm text-muted-foreground">
            Completed sales for the selected period, including the attendant and
            sale totals.
          </p>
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
              {sales.map((sale) => (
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
              {!sales.length && (
                <tr>
                  <td
                    className="px-3 py-8 text-center text-muted-foreground"
                    colSpan={5}
                  >
                    No sales were recorded {periodLabels[period].toLowerCase()}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
      <p className="hidden text-center text-xs text-muted-foreground print:block">
        {analyticsData.organizationName} · {periodLabels[period]} shop report
      </p>
    </main>
  );
}

function MetricCard({
  title,
  value,
  detail,
  icon: Icon,
}: {
  title: string;
  value: string;
  detail: string;
  icon: typeof Package;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold">{value}</div>
        <p className="text-xs text-muted-foreground">{detail}</p>
      </CardContent>
    </Card>
  );
}

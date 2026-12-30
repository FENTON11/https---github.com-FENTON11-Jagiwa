
"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { ApexOptions } from "apexcharts";
import {
  ArrowDownRight,
  ArrowUpRight,
  Banknote,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronDown,
  CircleAlert,
  Download,
  Gamepad2,
  Leaf,
  Package,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  Wallet,
  ArrowUpRight as ExternalLink,
  Activity,
  Clock3,
  MoreHorizontal,
  Sprout,
  Store,
  Users,
  ReceiptText,
} from "lucide-react";

const Chart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

const currency = (amount: number) =>
  new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(amount);

const stats = [
  {
    title: "Total Revenue",
    value: 305000,
    change: "+12.8%",
    description: "vs previous period",
    icon: Wallet,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    positive: true,
  },
  {
    title: "Total Expenses",
    value: 145000,
    change: "+4.2%",
    description: "vs previous period",
    icon: ReceiptText,
    iconBg: "bg-orange-50",
    iconColor: "text-orange-600",
    positive: false,
  },
  {
    title: "Net Profit",
    value: 160000,
    change: "+18.5%",
    description: "vs previous period",
    icon: TrendingUp,
    iconBg: "bg-green-50",
    iconColor: "text-green-600",
    positive: true,
  },
  {
    title: "Transactions",
    value: 428,
    change: "+8.3%",
    description: "vs previous period",
    icon: Activity,
    iconBg: "bg-purple-50",
    iconColor: "text-purple-600",
    positive: true,
  },
];

const transactions = [
  {
    title: "Shop daily sales",
    category: "Shop",
    date: "29 Dec, 2026",
    amount: 12500,
    type: "income",
    icon: Store,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Farm fertilizer purchase",
    category: "Farm",
    date: "28 Dec, 2026",
    amount: 8500,
    type: "expense",
    icon: Sprout,
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Gaming sessions",
    category: "Gaming",
    date: "28 Dec, 2026",
    amount: 4200,
    type: "income",
    icon: Gamepad2,
    color: "bg-purple-50 text-purple-600",
  },
  {
    title: "Security wages",
    category: "Security",
    date: "27 Dec, 2026",
    amount: 12000,
    type: "expense",
    icon: ShieldCheck,
    color: "bg-orange-50 text-orange-600",
  },
];

const businesses = [
  {
    name: "Shop",
    revenue: 150000,
    expenses: 80000,
    profit: 70000,
    icon: Store,
    color: "#2563EB",
    target: 200000,
  },
  {
    name: "Farm",
    revenue: 90000,
    expenses: 45000,
    profit: 45000,
    icon: Leaf,
    color: "#16A34A",
    target: 120000,
  },
  {
    name: "Gaming Area",
    revenue: 65000,
    expenses: 20000,
    profit: 45000,
    icon: Gamepad2,
    color: "#9333EA",
    target: 80000,
  },
];

export default function AnalyticsPage() {
  const [period, setPeriod] = useState("Last 30 days");

  const revenueOptions: ApexOptions = {
    chart: {
      toolbar: { show: false },
      zoom: { enabled: false },
      fontFamily: "inherit",
    },
    colors: ["#2563EB", "#F59E0B"],
    stroke: {
      curve: "smooth",
      width: 3,
    },
    dataLabels: { enabled: false },
    grid: {
      borderColor: "#F1F5F9",
      strokeDashArray: 4,
    },
    xaxis: {
      categories: [
        "01 Dec",
        "05 Dec",
        "10 Dec",
        "15 Dec",
        "20 Dec",
        "25 Dec",
        "29 Dec",
      ],
      labels: {
        style: { colors: "#94A3B8", fontSize: "11px" },
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        formatter: (value) => `${Math.round(value / 1000)}k`,
        style: { colors: "#94A3B8" },
      },
    },
    legend: {
      position: "top",
      horizontalAlign: "right",
      fontSize: "12px",
      markers: { size: 5 },
    },
    tooltip: { theme: "light" },
  };

  const revenueSeries = [
    {
      name: "Revenue",
      data: [28000, 35000, 42000, 38000, 51000, 48000, 63000],
    },
    {
      name: "Expenses",
      data: [12000, 16000, 18000, 14000, 22000, 20000, 25000],
    },
  ];

  const comparisonOptions: ApexOptions = {
    chart: {
      toolbar: { show: false },
      fontFamily: "inherit",
    },
    colors: ["#2563EB", "#E2E8F0"],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "42%",
        borderRadius: 5,
      },
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: ["Shop", "Farm", "Gaming"],
      labels: { style: { colors: "#64748B" } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        formatter: (value) => `${Math.round(value / 1000)}k`,
        style: { colors: "#94A3B8" },
      },
    },
    grid: { borderColor: "#F1F5F9" },
    legend: { position: "top" },
  };

  const distributionOptions: ApexOptions = {
    chart: { fontFamily: "inherit" },
    labels: ["Shop", "Farm", "Gaming"],
    colors: ["#2563EB", "#16A34A", "#9333EA"],
    legend: { show: false },
    stroke: { width: 3, colors: ["#fff"] },
    dataLabels: { enabled: false },
    plotOptions: {
      pie: {
        donut: {
          size: "72%",
          labels: {
            show: true,
            total: {
              show: true,
              label: "Total revenue",
              formatter: () => "305K",
            },
          },
        },
      },
    },
  };

  const cardClass = "rounded-2xl border border-slate-200 bg-white shadow-sm";

  return (
    <main className="min-h-screen bg-[#F8FAFC] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px] space-y-7">
        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
              <span>Dashboard</span>
              <span>/</span>
              <span className="text-blue-600">Analytics</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Business Analytics
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Monitor your businesses and track overall performance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <CalendarDays className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm font-medium text-slate-700 outline-none focus:border-blue-500"
              >
                <option>Last 7 days</option>
                <option>Last 30 days</option>
                <option>Last 3 months</option>
                <option>Last 6 months</option>
                <option>This year</option>
              </select>

              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Download size={16} />
              Export report
            </button>
          </div>
        </div>

        {/* KPI CARDS */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className={`${cardClass} p-5 transition hover:-translate-y-0.5 hover:shadow-md`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </span>

                  <div className={`rounded-xl p-2.5 ${stat.iconBg}`}>
                    <Icon className={`h-5 w-5 ${stat.iconColor}`} />
                  </div>
                </div>

                <div className="mt-4">
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                    {stat.title === "Transactions"
                      ? stat.value.toLocaleString()
                      : currency(stat.value)}
                  </h2>

                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <span
                      className={`flex items-center gap-1 rounded-md px-1.5 py-1 font-semibold ${
                        stat.positive
                          ? "bg-green-50 text-green-600"
                          : "bg-orange-50 text-orange-600"
                      }`}
                    >
                      {stat.positive ? (
                        <ArrowUpRight size={13} />
                      ) : (
                        <ArrowDownRight size={13} />
                      )}
                      {stat.change}
                    </span>

                    <span className="text-slate-400">{stat.description}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* REVENUE CHART + DISTRIBUTION */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div className={`${cardClass} p-5 xl:col-span-2`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-900">Revenue & Expenses</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Financial performance over time
                </p>
              </div>

              <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-50">
                <MoreHorizontal size={20} />
              </button>
            </div>

            <div className="mt-5">
              <Chart
                options={revenueOptions}
                series={revenueSeries}
                type="area"
                height={300}
              />
            </div>
          </div>

          <div className={`${cardClass} p-5`}>
            <div>
              <h3 className="font-bold text-slate-900">Revenue Distribution</h3>
              <p className="mt-1 text-xs text-slate-500">
                Contribution by business
              </p>
            </div>

            <div className="mt-4">
              <Chart
                options={distributionOptions}
                series={[150000, 90000, 65000]}
                type="donut"
                height={245}
              />
            </div>

            <div className="mt-3 space-y-3">
              {businesses.map((business) => (
                <div
                  key={business.name}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: business.color }}
                    />
                    <span className="text-sm text-slate-600">
                      {business.name}
                    </span>
                  </div>

                  <span className="text-sm font-semibold text-slate-900">
                    {Math.round((business.revenue / 305000) * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* BUSINESS COMPARISON */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">
          <div className={`${cardClass} p-5 xl:col-span-3`}>
            <div>
              <h3 className="font-bold text-slate-900">Business Performance</h3>
              <p className="mt-1 text-xs text-slate-500">
                Compare revenue and expenses across business units
              </p>
            </div>

            <div className="mt-5">
              <Chart
                options={comparisonOptions}
                series={[
                  {
                    name: "Revenue",
                    data: [150000, 90000, 65000],
                  },
                  {
                    name: "Expenses",
                    data: [80000, 45000, 20000],
                  },
                ]}
                type="bar"
                height={290}
              />
            </div>
          </div>

          {/* TARGETS */}
          <div className={`${cardClass} p-5 xl:col-span-2`}>
            <h3 className="font-bold text-slate-900">Business Targets</h3>
            <p className="mt-1 text-xs text-slate-500">
              Monthly revenue target progress
            </p>

            <div className="mt-6 space-y-7">
              {businesses.map((business) => {
                const progress = Math.min(
                  (business.revenue / business.target) * 100,
                  100,
                );

                const Icon = business.icon;

                return (
                  <div key={business.name}>
                    <div className="mb-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon size={17} style={{ color: business.color }} />
                        <span className="text-sm font-semibold text-slate-700">
                          {business.name}
                        </span>
                      </div>

                      <span className="text-sm font-bold text-slate-900">
                        {Math.round(progress)}%
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${progress}%`,
                          backgroundColor: business.color,
                        }}
                      />
                    </div>

                    <div className="mt-2 flex justify-between text-xs text-slate-400">
                      <span>{currency(business.revenue)}</span>
                      <span>{currency(business.target)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* TRANSACTIONS + INSIGHTS */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div className={`${cardClass} overflow-hidden xl:col-span-2`}>
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="font-bold text-slate-900">
                  Recent Transactions
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Latest financial activities
                </p>
              </div>

              <button className="text-sm font-semibold text-blue-600 hover:text-blue-700">
                View all
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="px-5 py-3 font-medium">Activity</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Business</th>
                    <th className="px-5 py-3 text-right font-medium">Amount</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {transactions.map((transaction, index) => {
                    const Icon = transaction.icon;

                    return (
                      <tr key={index} className="hover:bg-slate-50/70">
                        <td className="whitespace-nowrap px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`rounded-lg p-2 ${transaction.color}`}
                            >
                              <Icon size={16} />
                            </div>

                            <span className="text-sm font-medium text-slate-700">
                              {transaction.title}
                            </span>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                          {transaction.date}
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                            {transaction.category}
                          </span>
                        </td>

                        <td
                          className={`whitespace-nowrap px-5 py-4 text-right text-sm font-semibold ${
                            transaction.type === "income"
                              ? "text-green-600"
                              : "text-red-500"
                          }`}
                        >
                          {transaction.type === "income" ? "+" : "-"}
                          {currency(transaction.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* INSIGHTS */}
          <div className={`${cardClass} p-5`}>
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-blue-50 p-2">
                <ChartNoAxesCombined className="h-5 w-5 text-blue-600" />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">Business Insights</h3>
                <p className="text-xs text-slate-500">
                  Highlights and attention points
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-xl border border-green-100 bg-green-50/60 p-4">
                <div className="flex items-center gap-2 text-green-700">
                  <TrendingUp size={16} />
                  <span className="text-xs font-bold">POSITIVE</span>
                </div>

                <p className="mt-2 text-sm font-semibold text-slate-800">
                  Overall profitability is strong
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  The combined sample net profit is KES 160,000.
                </p>
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                <div className="flex items-center gap-2 text-blue-700">
                  <ShoppingBag size={16} />
                  <span className="text-xs font-bold">PERFORMANCE</span>
                </div>

                <p className="mt-2 text-sm font-semibold text-slate-800">
                  Shop leads revenue generation
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  The shop contributes approximately 49% of combined revenue.
                </p>
              </div>

              <div className="rounded-xl border border-orange-100 bg-orange-50/60 p-4">
                <div className="flex items-center gap-2 text-orange-700">
                  <CircleAlert size={16} />
                  <span className="text-xs font-bold">ATTENTION</span>
                </div>

                <p className="mt-2 text-sm font-semibold text-slate-800">
                  Review farm expenditure
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Monitor input costs and compare them against harvest revenue.
                </p>
              </div>
            </div>

            <button className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
              View all insights
              <ExternalLink size={15} />
            </button>
          </div>
        </section>

        <div className="pb-4 text-center text-xs text-slate-400">
          Business Central Analytics · All amounts displayed in KES
          <br />
          Demonstration data – not connected to live transactions.
        </div>
      </div>
    </main>
  );
}

"use client";

import { Card, CardContent } from "@/components/ui/card";
import type { ShopAccess } from "@/lib/shop/types";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  Boxes,
  CircleDollarSign,
  TrendingUp,
  Users,
} from "lucide-react";
import { formatMoney } from "./shop-format";

type ShopSummaryProps = {
  summary: { salesCount: number; revenue: number; profit: number };
  productCount: number;
  lowStockCount: number;
  cashier: ShopAccess["attendant"];
};

export function ShopSummary({
  summary,
  productCount,
  lowStockCount,
  cashier,
}: ShopSummaryProps) {
  const reduceMotion = useReducedMotion();
  const date = new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeZone: "Africa/Nairobi",
  }).format(new Date());
  const cards = [
    {
      label: "Sales today",
      value: formatMoney(summary.revenue),
      note: `${summary.salesCount} completed sales`,
      icon: CircleDollarSign,
      iconStyle: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Gross profit today",
      value: formatMoney(summary.profit),
      note: "Based on recorded buying prices",
      icon: TrendingUp,
      iconStyle: "text-sky-600 dark:text-sky-400",
    },
    {
      label: "Products in catalog",
      value: String(productCount),
      note: `${lowStockCount} low-stock products`,
      icon: Boxes,
      iconStyle: "text-violet-600 dark:text-violet-400",
    },
    {
      label: "Cashier",
      value: cashier.name,
      note: date,
      icon: Users,
      iconStyle: "text-orange-600 dark:text-orange-400",
    },
  ];

  return (
    <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, note, icon: Icon, iconStyle }, index) => (
        <motion.div
          key={label}
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2, delay: index * 0.04 }}
        >
          <Card className="h-full">
            <CardContent className="flex items-start justify-between gap-3 pt-6">
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-2 truncate text-2xl font-semibold tracking-tight">
                  {value}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{note}</p>
              </div>
              <span className={`rounded-lg bg-muted p-2.5 ${iconStyle}`}>
                <Icon className="size-5" aria-hidden="true" />
              </span>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </section>
  );
}

export function ShopEmptyState({
  title,
  message,
  icon = Activity,
}: {
  title: string;
  message: string;
  icon?: typeof Activity;
}) {
  const Icon = icon;
  return (
    <div className="rounded-xl border border-dashed px-6 py-12 text-center">
      <Icon className="mx-auto size-8 text-muted-foreground" aria-hidden="true" />
      <p className="mt-3 font-medium">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

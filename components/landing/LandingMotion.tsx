"use client";

import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

const salesBars = [38, 58, 46, 74, 52, 83, 61, 43, 69, 92, 63, 76, 49, 87];

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function HeroEntrance({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -18 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function DashboardPreview() {
  return (
    <motion.div
      id="dashboard"
      className="relative mx-auto w-full max-w-[620px]"
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="overflow-hidden rounded-[26px] border border-border bg-card p-2.5 shadow-[0_24px_70px_-34px_rgba(19,54,42,0.35)] sm:p-3">
        <div className="flex items-center gap-1.5 border-b border-border px-2 pb-3 pt-1">
          <span className="h-2 w-2 rounded-full bg-border" />
          <span className="h-2 w-2 rounded-full bg-border" />
          <span className="h-2 w-2 rounded-full bg-brand-accent" />
          <div className="ml-4 flex-1 rounded-md bg-background py-1.5 text-center text-[14px] text-muted-foreground">
            🔒 app.jagiwa.shop/dashboard
          </div>
          <span className="ml-2 hidden rounded-full bg-secondary px-2 py-1 text-[14px] font-medium text-primary sm:inline-flex">
            ● All tills synced
          </span>
        </div>

        <div className="grid min-h-[300px] grid-cols-[90px_1fr] sm:grid-cols-[112px_1fr]">
          <aside className="space-y-1 bg-primary p-2 pt-4 text-[14px] text-primary-foreground/75 sm:p-3 sm:pt-5 sm:text-[15px]">
            {[
              ["▦", "Overview"],
              ["⬡", "Products"],
              ["↗", "Sales"],
              ["♙", "Staff"],
              ["◇", "Security"],
            ].map(([icon, label], index) => (
              <div
                key={label}
                className={`flex items-center gap-2 rounded-md px-2 py-2 ${
                  index === 0
                    ? "bg-primary-foreground/15 text-primary-foreground"
                    : ""
                }`}
              >
                <span>{icon}</span>
                <span>{label}</span>
              </div>
            ))}
            <div className="mt-8 rounded-md bg-primary-foreground/10 p-2 leading-4 text-primary-foreground/75">
              Till #2 · Open
              <br />
              <span className="text-[14px]">Synced just now</span>
            </div>
          </aside>

          <div className="min-w-0 bg-muted p-3 sm:p-4">
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <p className="text-[16px] font-bold text-foreground sm:text-[17px]">
                  Saturday sales
                </p>
                <p className="mt-0.5 text-[14px] text-muted-foreground sm:text-[14px]">
                  Mama Ngu Mini-Market · Today
                </p>
              </div>
              <span className="rounded border border-border bg-card px-2 py-1 text-[14px] text-muted-foreground">
                Today⌄
              </span>
            </div>

            <div className="mb-3 grid grid-cols-3 gap-1.5 sm:gap-2">
              {[
                ["Revenue", "₦842,500", "+18.2% vs Fri"],
                ["Items sold", "1,214", "+96 today"],
                ["Active staff", "6 / 8", "2 late logins"],
              ].map(([label, amount, change], index) => (
                <div
                  key={label}
                  className="rounded-lg border border-border bg-card p-2 sm:p-2.5"
                >
                  <p className="text-[14px] text-muted-foreground">{label}</p>
                  <p className="my-1 text-[16px] font-bold text-foreground sm:text-[17px]">
                    {amount}
                  </p>
                  <p
                    className={`text-[14px] sm:text-[14px] ${
                      index === 2 ? "text-brand-accent" : "text-primary"
                    }`}
                  >
                    {change}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-border bg-card p-2.5 sm:p-3">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[14px] font-semibold text-foreground sm:text-[15px]">
                  Hourly sales
                </p>
                <p className="text-[14px] text-muted-foreground sm:text-[14px]">
                  <span className="text-primary">● Till</span>
                  <span className="ml-2 text-brand-accent">● Online</span>
                </p>
              </div>
              <div className="flex h-[92px] items-end gap-1 border-b border-border px-1 sm:h-[108px] sm:gap-1.5">
                {salesBars.map((height, index) => (
                  <motion.div
                    key={index}
                    className={`flex-1 rounded-t-[3px] ${
                      index % 4 === 2 ? "bg-brand-accent" : "bg-primary/90"
                    }`}
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{
                      duration: 0.7,
                      delay: 0.55 + index * 0.035,
                      ease: "easeOut",
                    }}
                  />
                ))}
              </div>
              <div className="mt-1 flex justify-between text-[14px] text-muted-foreground">
                <span>8am</span>
                <span>10am</span>
                <span>12pm</span>
                <span>2pm</span>
                <span>4pm</span>
                <span>6pm</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <motion.div
        className="absolute -right-2 top-[18%] rounded-xl border border-border bg-card px-3 py-2 shadow-lg sm:-right-5"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <p className="text-[14px] text-muted-foreground">↗ +48k</p>
        <p className="text-[14px] font-semibold text-primary">
          Today&apos;s sales
        </p>
      </motion.div>
      <motion.div
        className="absolute -bottom-4 left-2 rounded-xl border border-border bg-card px-3 py-2 shadow-lg sm:-left-5"
        animate={{ y: [0, 5, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-brand-accent p-1 text-brand-accent-foreground">
            <ShieldCheck className="h-3 w-3" />
          </span>
          <span className="text-[14px] leading-4 text-muted-foreground">
            <strong className="block text-foreground">
              Void blocked · Till #1
            </strong>
            Manager approval required
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

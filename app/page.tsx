"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  Boxes,
  Check,
  Clock3,
  LockKeyhole,
  PackageCheck,
  Play,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  Users,
  Wifi,
} from "lucide-react";

const stats = [
  { value: "4,200+", label: "shops run on Jagiwa" },
  { value: "₦18.4B", label: "sales tracked yearly" },
  { value: "31%", label: "average shrinkage reduction" },
  { value: "9 min", label: "to open your catalogue" },
];

const features = [
  {
    icon: Boxes,
    eyebrow: "CRUD + Inventory",
    title: "Add, edit, sell in 3 taps",
    description:
      "Barcode scan, variants, expiry, low-stock alerts. Bulk import 2,000 SKUs from Excel in one click.",
    className: "bg-white",
  },
  {
    icon: BarChart3,
    eyebrow: "Analytics",
    title: "Know your best hour, item, till",
    description:
      "Live margin, waste and top-sellers by hour, cashier or branch. Export to your accountant in one tap.",
    className: "bg-[#0d3b2e] text-white",
  },
  {
    icon: ShieldCheck,
    eyebrow: "Security protocol",
    title: "Staff actions, logged & locked",
    description:
      "Role PINs, void approvals, till open/close photos. Every discount and refund has a name on it.",
    className: "bg-white",
  },
];

const salesBars = [38, 58, 46, 74, 52, 83, 61, 43, 69, 92, 63, 76, 49, 87];

const pricingFeatures = [
  { icon: Wifi, text: "Unlimited CRUD + barcode printing" },
  { icon: TrendingUp, text: "Live sales analytics + WhatsApp reports" },
  { icon: Users, text: "Staff PINs, roles & void approvals" },
  { icon: LockKeyhole, text: "Offline mode + M-Pesa / cash / card" },
];

function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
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

function DashboardPreview() {
  return (
    <motion.div
      id="dashboard"
      className="relative mx-auto w-full max-w-[620px]"
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="overflow-hidden rounded-[26px] border border-[#eadfcb] bg-white p-2.5 shadow-[0_24px_70px_-34px_rgba(19,54,42,0.35)] sm:p-3">
        <div className="flex items-center gap-1.5 border-b border-[#f1eadf] px-2 pb-3 pt-1">
          <span className="h-2 w-2 rounded-full bg-[#eadfcb]" />
          <span className="h-2 w-2 rounded-full bg-[#eadfcb]" />
          <span className="h-2 w-2 rounded-full bg-[#ff672f]" />
          <div className="ml-4 flex-1 rounded-md bg-[#faf7f0] py-1.5 text-center text-[14px] text-[#7b8179]">
            🔒 app.jagiwa.shop/dashboard
          </div>
          <span className="ml-2 hidden rounded-full bg-[#e9f4ec] px-2 py-1 text-[14px] font-medium text-[#176044] sm:inline-flex">
            ● All tills synced
          </span>
        </div>

        <div className="grid min-h-[300px] grid-cols-[90px_1fr] sm:grid-cols-[112px_1fr]">
          <aside className="space-y-1 bg-[#103d30] p-2 pt-4 text-[14px] text-white/75 sm:p-3 sm:pt-5 sm:text-[15px]">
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
                  index === 0 ? "bg-white/15 text-white" : ""
                }`}
              >
                <span>{icon}</span>
                <span>{label}</span>
              </div>
            ))}
            <div className="mt-8 rounded-md bg-white/10 p-2 leading-4 text-white/70">
              Till #2 · Open
              <br />
              <span className="text-[14px]">Synced just now</span>
            </div>
          </aside>

          <div className="min-w-0 bg-[#fcfaf6] p-3 sm:p-4">
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <p className="text-[16px] font-bold text-[#15251e] sm:text-[17px]">
                  Saturday sales
                </p>
                <p className="mt-0.5 text-[14px] text-[#81877f] sm:text-[14px]">
                  Mama Ngu Mini-Market · Today
                </p>
              </div>
              <span className="rounded border border-[#ede5d8] bg-white px-2 py-1 text-[14px] text-[#465249]">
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
                  className="rounded-lg border border-[#eee5d7] bg-white p-2 sm:p-2.5"
                >
                  <p className="text-[14px] text-[#8a8e87]">{label}</p>
                  <p className="my-1 text-[16px] font-bold text-[#16241d] sm:text-[17px]">
                    {amount}
                  </p>
                  <p
                    className={`text-[14px] sm:text-[14px] ${
                      index === 2 ? "text-[#f05a32]" : "text-[#298354]"
                    }`}
                  >
                    {change}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-[#eee5d7] bg-white p-2.5 sm:p-3">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[14px] font-semibold text-[#25342b] sm:text-[15px]">
                  Hourly sales
                </p>
                <p className="text-[14px] text-[#737b72] sm:text-[14px]">
                  <span className="text-[#164d3a]">● Till</span>
                  <span className="ml-2 text-[#ff672f]">● Online</span>
                </p>
              </div>
              <div className="flex h-[92px] items-end gap-1 border-b border-[#f0ece4] px-1 sm:h-[108px] sm:gap-1.5">
                {salesBars.map((height, index) => (
                  <motion.div
                    key={index}
                    className={`flex-1 rounded-t-[3px] ${
                      index % 4 === 2 ? "bg-[#ff672f]" : "bg-[#15513d]"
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
              <div className="mt-1 flex justify-between text-[14px] text-[#96988f]">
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
        className="absolute -right-2 top-[18%] rounded-xl border border-[#eee5d7] bg-white px-3 py-2 shadow-lg sm:-right-5"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <p className="text-[14px] text-[#777d74]">↗ +48k</p>
        <p className="text-[14px] font-semibold text-[#1b513c]">
          Today&apos;s sales
        </p>
      </motion.div>
      <motion.div
        className="absolute -bottom-4 left-2 rounded-xl border border-[#eee5d7] bg-white px-3 py-2 shadow-lg sm:-left-5"
        animate={{ y: [0, 5, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-[#ff672f] p-1 text-white">
            <ShieldCheck className="h-3 w-3" />
          </span>
          <span className="text-[14px] leading-4 text-[#4e574f]">
            <strong className="block text-[#17261e]">Void blocked · Till #1</strong>
            Manager approval required
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function HomePage() {
  return (
    <main className="overflow-hidden bg-[#faf7f0] text-[#111b17]">
      <header className="sticky top-0 z-30 border-b border-[#eae2d4] bg-[#faf7f0]/95 backdrop-blur">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex h-[68px] max-w-[1160px] items-center justify-between px-5 lg:px-8"
        >
          <Link href="/" className="flex items-center gap-2.5" aria-label="Jagiwa home">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0d3b2e] text-[17px] font-bold text-white">
              J
            </span>
            <span className="text-[17px] font-bold tracking-tight">jagiwa</span>
            <span className="hidden rounded-sm bg-[#ff672f]/10 px-2 py-1 text-[14px] font-medium text-[#e9511c] sm:inline">
              for shops
            </span>
          </Link>

          <div className="hidden items-center gap-6 text-[16px] font-medium text-[#4a554e] md:flex">
            <a className="transition-colors hover:text-[#ff672f]" href="#features">
              Inventory
            </a>
            <a className="transition-colors hover:text-[#ff672f]" href="#analytics">
              Analytics
            </a>
            <a className="transition-colors hover:text-[#ff672f]" href="#security">
              Staff &amp; Security
            </a>
            <a className="transition-colors hover:text-[#ff672f]" href="#pricing">
              Pricing
            </a>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/sign-in"
              className="hidden rounded-lg border border-[#e6ddce] px-4 py-2 text-[16px] font-semibold transition-colors hover:bg-white sm:inline-flex"
            >
              Sign in
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0d3b2e] px-3.5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#15513d] sm:px-4 sm:text-[16px]"
            >
              Open dashboard <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </nav>
      </header>

      <section className="mx-auto grid max-w-[1160px] items-center gap-14 px-5 pb-16 pt-12 md:min-h-[590px] md:grid-cols-[0.88fr_1.12fr] md:gap-8 md:py-16 lg:px-8">
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#e9e1d3] bg-white px-3 py-1.5 text-[15px] text-[#687269]">
            <span className="rounded-full bg-[#0d3b2e] px-2 py-0.5 text-[14px] font-semibold text-white">
              New
            </span>
            Offline POS + auto-sync is live <ArrowRight className="h-3 w-3" />
          </div>
          <h1 className="max-w-[570px] text-[clamp(2.7rem,5vw,4.3rem)] font-bold leading-[0.99] tracking-[-0.055em]">
            Run your shop,
            <span className="block text-[#ff672f]">track every sale,</span>
            trust every shift.
          </h1>
          <p className="mt-5 max-w-[475px] text-[17px] leading-6 text-[#606b62]">
            Jagiwa is the shop OS for inventory, real-time analytics and
            security-grade staff tracking — one dashboard for managers to see
            exactly how business is doing.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 rounded-lg bg-[#ff672f] px-4 py-3 text-[16px] font-semibold text-white shadow-[0_8px_20px_-10px_rgba(255,103,47,0.8)] transition hover:-translate-y-0.5 hover:bg-[#ee5925]"
            >
              Start free 14 days <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-lg border border-[#cfc5b4] bg-white px-4 py-3 text-[16px] font-semibold transition hover:-translate-y-0.5 hover:border-[#0d3b2e]"
            >
              <Play className="h-3.5 w-3.5" /> Explore the platform
            </a>
          </div>

          <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-[15px] text-[#667168]">
            {["No credit card", "Works offline", "Set up in 9 min"].map(
              (item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <Check className="h-3 w-3 text-[#47785c]" /> {item}
                </span>
              ),
            )}
          </div>

          <div className="mt-7 flex items-center gap-3 border-t border-[#e8dfd1] pt-4">
            <div className="flex -space-x-2">
              {["A", "M", "T"].map((initial, index) => (
                <span
                  key={initial}
                  className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#faf7f0] text-[14px] font-bold text-white ${
                    index === 0
                      ? "bg-[#8a5942]"
                      : index === 1
                        ? "bg-[#345c49]"
                        : "bg-[#d18455]"
                  }`}
                >
                  {initial}
                </span>
              ))}
            </div>
            <div>
              <p className="text-[16px] tracking-wide text-[#e6a51a]">
                ★★★★★
              </p>
              <p className="text-[14px] text-[#737b72]">
                Loved by 4,200+ shops · 4.9/5
              </p>
            </div>
          </div>
        </motion.div>

        <DashboardPreview />
      </section>

      <Reveal className="mx-auto max-w-[1160px] px-5 pb-14 lg:px-8">
        <div className="grid grid-cols-2 gap-y-5 rounded-2xl bg-[#0d3b2e] px-6 py-6 text-white sm:grid-cols-4 sm:gap-0 sm:px-8 sm:py-5">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={`px-2 sm:px-5 ${
                index > 0 ? "sm:border-l sm:border-white/10" : ""
              }`}
            >
              <p className="text-2xl font-bold tracking-tight sm:text-[27px]">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[14px] text-white/70 sm:text-[15px]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </Reveal>

      <section
        id="features"
        className="mx-auto max-w-[1160px] scroll-mt-24 px-5 pb-16 lg:px-8"
      >
        <Reveal className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 flex items-center gap-2 text-[14px] font-semibold uppercase tracking-wide text-[#ff672f]">
              <span className="h-px w-4 bg-[#ff672f]" />
              Everything a manager needs
            </p>
            <h2 className="text-2xl font-bold tracking-tight sm:text-[30px]">
              CRUD, analytics &amp; guardrails.
            </h2>
          </div>
          <p className="max-w-[300px] text-[16px] leading-5 text-[#6b746c] sm:text-right">
            Stop juggling notebooks, Excel and CCTV. Jagiwa ties products, money
            and people together.
          </p>
        </Reveal>

        <div className="grid gap-3 md:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const dark = index === 1;
            return (
              <Reveal key={feature.title} delay={index * 0.08}>
                <article
                  id={index === 2 ? "security" : undefined}
                  className={`group h-full scroll-mt-24 rounded-2xl border border-[#e9e0d2] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
                    feature.className
                  } ${dark ? "border-[#0d3b2e]" : ""}`}
                >
                  <div className="mb-5 flex items-center justify-between">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                        dark ? "bg-white/15" : "bg-[#eaf2e7]"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${
                          dark ? "text-white" : "text-[#214d39]"
                        }`}
                      />
                    </span>
                    <span
                      className={`rounded border px-2 py-1 text-[14px] ${
                        dark
                          ? "border-white/20 text-white/80"
                          : "border-[#e8dfd1] bg-[#faf7f0] text-[#6d6c60]"
                      }`}
                    >
                      {feature.eyebrow}
                    </span>
                  </div>
                  <h3 className="text-[17px] font-bold">{feature.title}</h3>
                  <p
                    className={`mt-2 text-[15px] leading-5 ${
                      dark ? "text-white/75" : "text-[#69736a]"
                    }`}
                  >
                    {feature.description}
                  </p>
                  <a
                    href={index === 1 ? "#analytics" : "#dashboard"}
                    className={`mt-4 inline-flex items-center gap-1 text-[15px] font-semibold ${
                      dark ? "text-white" : "text-[#164632]"
                    }`}
                  >
                    See how it works <ArrowRight className="h-3 w-3" />
                  </a>
                </article>
              </Reveal>
            );
          })}
        </div>
        <Reveal delay={0.2}>
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-[#e9e0d2] bg-white p-2.5">
            <div className="flex min-w-[180px] flex-1 items-center gap-2 rounded-lg bg-[#f7f3ea] px-3 py-2 text-[15px] text-[#7b8078]">
              <span className="text-[17px]">⌕</span>
              Search 2,431 products... try &quot;indomie chicken 70g&quot;
            </div>
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#eaf2e7] px-3 py-2 text-[14px] font-semibold text-[#214d39]">
              <PackageCheck className="h-3 w-3" /> Import
            </span>
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-1 rounded-lg bg-[#14231d] px-3 py-2 text-[14px] font-semibold text-white"
            >
              + Add product
            </Link>
            {["All", "Drinks", "Snacks", "Low stock · 18"].map((filter) => (
              <span
                key={filter}
                className={`rounded-full border border-[#e9e0d2] px-2 py-1.5 text-[14px] ${
                  filter.includes("Low") ? "text-[#f05c32]" : "text-[#687168]"
                }`}
              >
                {filter}
              </span>
            ))}
          </div>
        </Reveal>
      </section>

      <section
        id="analytics"
        className="scroll-mt-16 border-y border-[#e5e9d9] bg-[#f0f3e8] py-14 sm:py-16"
      >
        <div className="mx-auto grid max-w-[1160px] items-center gap-10 px-5 md:grid-cols-2 lg:px-8">
          <Reveal>
            <p className="mb-2 text-[14px] font-semibold uppercase tracking-wide text-[#ff672f]">
              Manager dashboard
            </p>
            <h2 className="max-w-[490px] text-2xl font-bold leading-tight tracking-tight sm:text-[30px]">
              See how business is doing, from anywhere.
            </h2>
            <p className="mt-3 max-w-[470px] text-[16px] leading-5 text-[#687168]">
              Morning briefing at 7am on WhatsApp. Live takings per branch, per
              till, per person — with anomaly flags when something looks off.
            </p>
            <ul className="mt-5 space-y-3">
              {[
                "Branch compare: Lekki +22%, Ikeja −4% — stock transfer suggested.",
                'Smart alerts: "Till #1 voids 4× average — review at 14:12."',
                "One-tap close: Z-report, cash expected vs counted, M-Pesa reconciled.",
              ].map((item, index) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-[15px] leading-4 text-[#48564b]"
                >
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-white text-[#1c553d]">
                    {index === 0 ? (
                      <Store className="h-2.5 w-2.5" />
                    ) : index === 1 ? (
                      <Sparkles className="h-2.5 w-2.5" />
                    ) : (
                      <PackageCheck className="h-2.5 w-2.5" />
                    )}
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <Link
              href="/dashboard"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0d3b2e] px-4 py-2.5 text-[15px] font-semibold text-white transition hover:bg-[#15513d]"
            >
              Explore analytics <ArrowRight className="h-3 w-3" />
            </Link>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="rounded-2xl bg-[#101f18] p-3 text-white shadow-xl sm:p-4">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-[16px] font-semibold">
                    Staff &amp; security — today
                  </p>
                  <p className="text-[14px] text-white/50">
                    Biometric + PIN log · tamper-proof
                  </p>
                </div>
                <span className="rounded-full bg-white/10 px-2 py-1 text-[14px] text-[#b8e4c5]">
                  ● All tills synced
                </span>
              </div>
              {[
                ["AY", "Amina Yusuf", "Cashier · Till #2", "On shift · 6h 12m"],
                ["DO", "Daniel Okafor", "Stock · Backstore", "On break"],
                ["GL", "Grace Lee", "Cashier · Till #1", "3 voids · needs review"],
              ].map(([initials, name, role, status], index) => (
                <div
                  key={name}
                  className="mb-2 flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-2 text-[#16231c] sm:px-3"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[14px] font-bold text-white ${
                        index === 1 ? "bg-[#8b6753]" : "bg-[#3d7556]"
                      }`}
                    >
                      {initials}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-semibold">
                        {name}
                      </span>
                      <span className="block text-[14px] text-[#788078]">
                        {role}
                      </span>
                    </span>
                  </div>
                  <span
                    className={`shrink-0 rounded px-2 py-1 text-[15px] ${
                      index === 2
                        ? "bg-[#fff0e8] text-[#e45b2d]"
                        : index === 1
                          ? "bg-[#f3efdf] text-[#77704f]"
                          : "bg-[#e6f4e9] text-[#286743]"
                    }`}
                  >
                    {status}
                  </span>
                </div>
              ))}
              <div className="mt-3 rounded-lg border border-white/10 bg-white/5 p-3">
                <p className="mb-2 text-[14px] font-semibold text-white/65">
                  AUDIT TRAIL
                </p>
                <p className="border-t border-white/5 py-2 text-[14px] text-white/60">
                  14:12&nbsp;&nbsp; Void ₦4,500 · Indomie carton · Grace L. ·
                  awaiting approval
                </p>
                <p className="border-t border-white/5 py-2 text-[14px] text-white/60">
                  13:48&nbsp;&nbsp; Discount 15% · Till #2 · Amina Y. · approved
                  by manager
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        id="pricing"
        className="mx-auto grid max-w-[1160px] gap-8 px-5 py-16 md:grid-cols-[1.4fr_0.8fr] lg:px-8"
      >
        <Reveal className="flex flex-col justify-center">
          <p className="mb-2 text-[14px] font-semibold uppercase tracking-wide text-[#ff672f]">
            Built for independent shops
          </p>
          <h2 className="max-w-[530px] text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Open tomorrow with clean stock.
          </h2>
          <p className="mt-3 max-w-[450px] text-[16px] leading-5 text-[#687168]">
            Import your products tonight, train staff in 15 minutes, wake up to
            your first automated sales report.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 rounded-lg bg-[#ff672f] px-4 py-3 text-[15px] font-semibold text-white transition hover:bg-[#ee5925]"
            >
              Get Jagiwa free <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="#dashboard"
              className="inline-flex items-center gap-2 rounded-lg border border-[#cfc5b4] px-4 py-3 text-[15px] font-semibold transition hover:bg-white"
            >
              Preview dashboard <ArrowDown className="h-3 w-3" />
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="rounded-2xl border border-[#e9e0d2] bg-white p-5 sm:p-6">
            <p className="text-[14px] font-semibold uppercase tracking-wide text-[#ff672f]">
              Simple pricing
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight">
              ₦7,500 <span className="text-[17px] font-semibold">/ shop / mo</span>
            </p>
            <p className="mt-1 text-[14px] leading-4 text-[#788078]">
              Unlimited products · 5 staff · 1 branch. Cancel anytime.
            </p>
            <ul className="my-5 space-y-2">
              {pricingFeatures.map(({ icon: Icon, text }) => (
                <li
                  key={text}
                  className="flex items-center gap-2 text-[14px] text-[#59645b]"
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#e7f4e9]">
                    <Check className="h-2.5 w-2.5 text-[#2e8650]" />
                  </span>
                  <Icon className="h-3 w-3 text-[#617167]" />
                  {text}
                </li>
              ))}
            </ul>
            <Link
              href="/sign-up"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#14231d] px-4 py-3 text-[15px] font-semibold text-white transition hover:bg-[#0d3b2e]"
            >
              Start free trial <ArrowRight className="h-3 w-3" />
            </Link>
            <p className="mt-3 text-center text-[14px] text-[#90948c]">
              Multi-branch? ₦10,000 for 5 shops.
            </p>
          </div>
        </Reveal>
      </section>

      <footer className="bg-[#0c1e16] text-white">
        <div className="mx-auto grid max-w-[1160px] gap-10 px-5 py-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_0.8fr_1fr] lg:px-8">
          <div>
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-[15px] font-bold text-[#0d3b2e]">
                J
              </span>
              <span className="text-[17px] font-bold">jagiwa</span>
            </Link>
            <p className="mt-3 max-w-[260px] text-[14px] leading-4 text-white/60">
              Shop CRUD, sales analytics and staff security in one manager
              dashboard. Built for busy shops.
            </p>
          </div>
          <div>
            <p className="mb-3 text-[14px] font-semibold text-white/45">Product</p>
            <div className="space-y-2 text-[14px]">
              <a className="block hover:text-[#ff875b]" href="#features">
                Inventory &amp; CRUD
              </a>
              <a className="block hover:text-[#ff875b]" href="#analytics">
                Sales analytics
              </a>
              <a className="block hover:text-[#ff875b]" href="#security">
                Staff tracking
              </a>
            </div>
          </div>
          <div>
            <p className="mb-3 text-[14px] font-semibold text-white/45">Company</p>
            <div className="space-y-2 text-[14px]">
              <a className="block hover:text-[#ff875b]" href="#pricing">
                Pricing
              </a>
              <Link className="block hover:text-[#ff875b]" href="/sign-up">
                Get started
              </Link>
              <Link className="block hover:text-[#ff875b]" href="/sign-in">
                Sign in
              </Link>
            </div>
          </div>
          <div className="rounded-xl bg-white/10 p-3.5">
            <p className="text-[14px] font-semibold">Get shop tips monthly</p>
            <p className="mt-1 text-[14px] text-white/55">
              Start your free trial and explore Jagiwa for your shop.
            </p>
            <Link
              href="/sign-up"
              className="mt-3 flex w-full items-center justify-center rounded bg-[#ff672f] px-3 py-2 text-[14px] font-semibold transition hover:bg-[#ee5925]"
            >
              Start free trial
            </Link>
          </div>
        </div>
        <div className="mx-auto flex max-w-[1160px] flex-col justify-between gap-2 border-t border-white/10 px-5 py-4 text-[14px] text-white/45 sm:flex-row lg:px-8">
          <span>© 2026 Jagiwa Labs. All rights reserved.</span>
          <span className="inline-flex items-center gap-1">
            <Clock3 className="h-3 w-3" /> SOC 2 · Encrypted · Offline-first
          </span>
        </div>
      </footer>
    </main>
  );
}

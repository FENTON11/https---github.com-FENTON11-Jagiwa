import Link from "next/link";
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
import { LandingAccountControls } from "@/components/landing/LandingAccountControls";
import {
  DashboardPreview,
  HeroEntrance,
  Reveal,
} from "@/components/landing/LandingMotion";

const stats = [
  { value: "4,200+", label: "shops run on Jagiwa" },
  { value: "Ksh 18.4B", label: "sales tracked yearly" },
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
    className: "bg-card text-card-foreground",
  },
  {
    icon: BarChart3,
    eyebrow: "Analytics",
    title: "Know your best hour, item, till",
    description:
      "Live margin, waste and top-sellers by hour, cashier or branch. Export to your accountant in one tap.",
    className: "bg-primary text-primary-foreground",
  },
  {
    icon: ShieldCheck,
    eyebrow: "Security protocol",
    title: "Staff actions, logged & locked",
    description:
      "Role PINs, void approvals, till open/close photos. Every discount and refund has a name on it.",
    className: "bg-card text-card-foreground",
  },
];

const pricingFeatures = [
  { icon: Wifi, text: "Unlimited CRUD + barcode printing" },
  { icon: TrendingUp, text: "Live sales analytics + WhatsApp reports" },
  { icon: Users, text: "Staff PINs, roles & void approvals" },
  { icon: LockKeyhole, text: "Offline mode + M-Pesa / cash / card" },
];

export default function HomePage() {
  return (
    <main className="overflow-hidden bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex h-[68px] max-w-[1160px] items-center justify-between px-3 sm:px-5 lg:px-8"
        >
          <Link
            href="/"
            className="flex items-center gap-2.5"
            aria-label="Jagiwa home"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-[17px] font-bold text-primary-foreground">
              J
            </span>
            <span className="text-[17px] font-bold tracking-tight">jagiwa</span>
          </Link>

          <div className="hidden items-center gap-6 text-[16px] font-medium text-muted-foreground md:flex">
            <a
              className="transition-colors hover:text-brand-accent"
              href="#features"
            >
              Inventory
            </a>
            <a
              className="transition-colors hover:text-brand-accent"
              href="#analytics"
            >
              Analytics
            </a>
            <a
              className="transition-colors hover:text-brand-accent"
              href="#security"
            >
              Staff &amp; Security
            </a>
            <a
              className="transition-colors hover:text-brand-accent"
              href="#pricing"
            >
              Pricing
            </a>
          </div>

          <LandingAccountControls />
        </nav>
      </header>

      <section className="mx-auto grid max-w-[1160px] items-center gap-14 px-5 pb-16 pt-12 md:min-h-[590px] md:grid-cols-[0.88fr_1.12fr] md:gap-8 md:py-16 lg:px-8">
        <HeroEntrance>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-[15px] text-muted-foreground">
            <span className="rounded-full bg-primary px-2 py-0.5 text-[14px] font-semibold text-primary-foreground">
              New
            </span>
            Offline POS + auto-sync is live <ArrowRight className="h-3 w-3" />
          </div>
          <h1 className="max-w-[570px] text-[clamp(2.7rem,5vw,4.3rem)] font-bold leading-[0.99] tracking-[-0.055em]">
            Run your shop,
            <span className="block text-brand-accent">track every sale,</span>
            trust every shift.
          </h1>
          <p className="mt-5 max-w-[475px] text-[17px] leading-6 text-muted-foreground">
            Jagiwa is the shop OS for inventory, real-time analytics and
            security-grade staff tracking — one dashboard for managers to see
            exactly how business is doing.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 rounded-lg bg-brand-accent px-4 py-3 text-[16px] font-semibold text-brand-accent-foreground shadow-[0_8px_20px_-10px_rgba(255,103,47,0.8)] transition hover:-translate-y-0.5 hover:bg-brand-accent-hover"
            >
              Start free 14 days <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-3 text-[16px] font-semibold transition hover:-translate-y-0.5 hover:border-primary"
            >
              <Play className="h-3.5 w-3.5" /> Explore the platform
            </a>
          </div>

          <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-[15px] text-muted-foreground">
            {["No credit card", "Works offline", "Set up in 9 min"].map(
              (item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <Check className="h-3 w-3 text-primary" /> {item}
                </span>
              ),
            )}
          </div>

          <div className="mt-7 flex items-center gap-3 border-t border-border pt-4">
            <div className="flex -space-x-2">
              {["A", "M", "T"].map((initial, index) => (
                <span
                  key={initial}
                  className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-border text-[14px] font-bold text-white ${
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
              <p className="text-[16px] tracking-wide text-brand-accent">
                ★★★★★
              </p>
              <p className="text-[14px] text-muted-foreground">
                Loved by 4,200+ shops · 4.9/5
              </p>
            </div>
          </div>
        </HeroEntrance>

        <DashboardPreview />
      </section>

      <Reveal className="mx-auto max-w-[1160px] px-5 pb-14 lg:px-8">
        <div className="grid grid-cols-2 gap-y-5 rounded-2xl bg-primary px-6 py-6 text-primary-foreground sm:grid-cols-4 sm:gap-0 sm:px-8 sm:py-5">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={`px-2 sm:px-5 ${
                index > 0 ? "sm:border-l sm:border-primary-foreground/10" : ""
              }`}
            >
              <p className="text-2xl font-bold tracking-tight sm:text-[27px]">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[14px] text-primary-foreground/75 sm:text-[15px]">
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
            <p className="mb-2 flex items-center gap-2 text-[14px] font-semibold uppercase tracking-wide text-brand-accent">
              <span className="h-px w-4 bg-brand-accent" />
              Everything a manager needs
            </p>
            <h2 className="text-2xl font-bold tracking-tight sm:text-[30px]">
              CRUD, analytics &amp; guardrails.
            </h2>
          </div>
          <p className="max-w-[300px] text-[16px] leading-5 text-muted-foreground sm:text-right">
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
                  className={`group h-full scroll-mt-24 rounded-2xl border border-border p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
                    feature.className
                  } ${dark ? "border-primary" : ""}`}
                >
                  <div className="mb-5 flex items-center justify-between">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                        dark ? "bg-primary-foreground/10" : "bg-secondary"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${
                          dark ? "text-primary-foreground" : "text-primary"
                        }`}
                      />
                    </span>
                    <span
                      className={`rounded border px-2 py-1 text-[14px] ${
                        dark
                          ? "border-primary-foreground/20 text-primary-foreground/80"
                          : "border-border bg-background text-muted-foreground"
                      }`}
                    >
                      {feature.eyebrow}
                    </span>
                  </div>
                  <h3 className="text-[17px] font-bold">{feature.title}</h3>
                  <p
                    className={`mt-2 text-[15px] leading-5 ${
                      dark
                        ? "text-primary-foreground/80"
                        : "text-muted-foreground"
                    }`}
                  >
                    {feature.description}
                  </p>
                  <a
                    href={index === 1 ? "#analytics" : "#dashboard"}
                    className={`mt-4 inline-flex items-center gap-1 text-[15px] font-semibold ${
                      dark ? "text-primary-foreground" : "text-primary"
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
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-2.5">
            <div className="flex min-w-[180px] flex-1 items-center gap-2 rounded-lg bg-muted px-3 py-2 text-[15px] text-muted-foreground">
              <span className="text-[17px]">⌕</span>
              Search 2,431 products... try &quot;indomie chicken 70g&quot;
            </div>
            <span className="inline-flex items-center gap-1 rounded-lg bg-secondary px-3 py-2 text-[14px] font-semibold text-primary">
              <PackageCheck className="h-3 w-3" /> Import
            </span>
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-[14px] font-semibold text-primary-foreground"
            >
              + Add product
            </Link>
            {["All", "Drinks", "Snacks", "Low stock · 18"].map((filter) => (
              <span
                key={filter}
                className={`rounded-full border border-border px-2 py-1.5 text-[14px] ${
                  filter.includes("Low")
                    ? "text-brand-accent"
                    : "text-muted-foreground"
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
        className="scroll-mt-16 border-y border-border bg-muted py-14 sm:py-16"
      >
        <div className="mx-auto grid max-w-[1160px] items-center gap-10 px-5 md:grid-cols-2 lg:px-8">
          <Reveal>
            <p className="mb-2 text-[14px] font-semibold uppercase tracking-wide text-brand-accent">
              Manager dashboard
            </p>
            <h2 className="max-w-[490px] text-2xl font-bold leading-tight tracking-tight sm:text-[30px]">
              See how business is doing, from anywhere.
            </h2>
            <p className="mt-3 max-w-[470px] text-[16px] leading-5 text-muted-foreground">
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
                  className="flex items-start gap-2 text-[15px] leading-4 text-muted-foreground"
                >
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-card text-primary">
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
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-[15px] font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              Explore analytics <ArrowRight className="h-3 w-3" />
            </Link>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="rounded-2xl bg-primary p-3 text-primary-foreground shadow-xl sm:p-4">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-[16px] font-semibold">
                    Staff &amp; security — today
                  </p>
                  <p className="text-[14px] text-primary-foreground/70">
                    Biometric + PIN log · tamper-proof
                  </p>
                </div>
                <span className="rounded-full bg-card/10 px-2 py-1 text-[14px] text-primary-foreground">
                  ● All tills synced
                </span>
              </div>
              {[
                ["AY", "Amina Yusuf", "Cashier · Till #2", "On shift · 6h 12m"],
                ["DO", "Daniel Okafor", "Stock · Backstore", "On break"],
                [
                  "GL",
                  "Grace Lee",
                  "Cashier · Till #1",
                  "3 voids · needs review",
                ],
              ].map(([initials, name, role, status], index) => (
                <div
                  key={name}
                  className="mb-2 flex items-center justify-between gap-2 rounded-lg bg-card px-2.5 py-2 text-foreground sm:px-3"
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
                      <span className="block text-[14px] text-muted-foreground">
                        {role}
                      </span>
                    </span>
                  </div>
                  <span
                    className={`shrink-0 rounded px-2 py-1 text-[15px] ${
                      index === 2
                        ? "bg-brand-accent/10 text-brand-accent"
                        : index === 1
                          ? "bg-secondary text-muted-foreground"
                          : "bg-secondary text-primary"
                    }`}
                  >
                    {status}
                  </span>
                </div>
              ))}
              <div className="mt-3 rounded-lg border border-primary-foreground/10 bg-primary-foreground/5 p-3">
                <p className="mb-2 text-[14px] font-semibold text-primary-foreground/75">
                  AUDIT TRAIL
                </p>
                <p className="border-t border-primary-foreground/10 py-2 text-[14px] text-primary-foreground/70">
                  14:12&nbsp;&nbsp; Void ₦4,500 · Indomie carton · Grace L. ·
                  awaiting approval
                </p>
                <p className="border-t border-primary-foreground/10 py-2 text-[14px] text-primary-foreground/70">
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
          <p className="mb-2 text-[14px] font-semibold uppercase tracking-wide text-brand-accent">
            Built for independent shops
          </p>
          <h2 className="max-w-[530px] text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Open tomorrow with clean stock.
          </h2>
          <p className="mt-3 max-w-[450px] text-[16px] leading-5 text-muted-foreground">
            Import your products tonight, train staff in 15 minutes, wake up to
            your first automated sales report.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 rounded-lg bg-brand-accent px-4 py-3 text-[15px] font-semibold text-brand-accent-foreground transition hover:bg-brand-accent-hover"
            >
              Get Jagiwa free <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="#dashboard"
              className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-3 text-[15px] font-semibold transition hover:bg-card"
            >
              Preview dashboard <ArrowDown className="h-3 w-3" />
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <p className="text-[14px] font-semibold uppercase tracking-wide text-brand-accent">
              Simple pricing
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight">
              ₦7,500{" "}
              <span className="text-[17px] font-semibold">/ shop / mo</span>
            </p>
            <p className="mt-1 text-[14px] leading-4 text-muted-foreground">
              Unlimited products · 5 staff · 1 branch. Cancel anytime.
            </p>
            <ul className="my-5 space-y-2">
              {pricingFeatures.map(({ icon: Icon, text }) => (
                <li
                  key={text}
                  className="flex items-center gap-2 text-[14px] text-muted-foreground"
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-secondary">
                    <Check className="h-2.5 w-2.5 text-primary" />
                  </span>
                  <Icon className="h-3 w-3 text-muted-foreground" />
                  {text}
                </li>
              ))}
            </ul>
            <Link
              href="/sign-up"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-[15px] font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              Start free trial <ArrowRight className="h-3 w-3" />
            </Link>
            <p className="mt-3 text-center text-[14px] text-muted-foreground">
              Multi-branch? ₦10,000 for 5 shops.
            </p>
          </div>
        </Reveal>
      </section>

      <footer className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-[1160px] gap-10 px-5 py-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_0.8fr_1fr] lg:px-8">
          <div>
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-card text-[15px] font-bold text-primary">
                J
              </span>
              <span className="text-[17px] font-bold">jagiwa</span>
            </Link>
            <p className="mt-3 max-w-[260px] text-[14px] leading-4 text-primary-foreground/70">
              Shop CRUD, sales analytics and staff security in one manager
              dashboard. Built for busy shops.
            </p>
          </div>
          <div>
            <p className="mb-3 text-[14px] font-semibold text-primary-foreground/60">
              Product
            </p>
            <div className="space-y-2 text-[14px]">
              <a className="block hover:text-brand-accent" href="#features">
                Inventory &amp; CRUD
              </a>
              <a className="block hover:text-brand-accent" href="#analytics">
                Sales analytics
              </a>
              <a className="block hover:text-brand-accent" href="#security">
                Staff tracking
              </a>
            </div>
          </div>
          <div>
            <p className="mb-3 text-[14px] font-semibold text-primary-foreground/60">
              Company
            </p>
            <div className="space-y-2 text-[14px]">
              <a className="block hover:text-brand-accent" href="#pricing">
                Pricing
              </a>
              <Link className="block hover:text-brand-accent" href="/sign-up">
                Get started
              </Link>
              <Link className="block hover:text-brand-accent" href="/sign-in">
                Sign in
              </Link>
            </div>
          </div>
          <div className="rounded-xl bg-primary-foreground/10 p-3.5">
            <p className="text-[14px] font-semibold">Get shop tips monthly</p>
            <p className="mt-1 text-[14px] text-primary-foreground/70">
              Start your free trial and explore Jagiwa for your shop.
            </p>
            <Link
              href="/sign-up"
              className="mt-3 flex w-full items-center justify-center rounded bg-brand-accent px-3 py-2 text-[14px] font-semibold text-brand-accent-foreground transition hover:bg-brand-accent-hover"
            >
              Start free trial
            </Link>
          </div>
        </div>
        <div className="mx-auto flex max-w-[1160px] flex-col justify-between gap-2 border-t border-primary-foreground/10 px-5 py-4 text-[14px] text-primary-foreground/60 sm:flex-row lg:px-8">
          <span>© 2026 Jagiwa Labs. All rights reserved.</span>
          <span className="inline-flex items-center gap-1">
            <Clock3 className="h-3 w-3" /> SOC 2 · Encrypted · Offline-first
          </span>
        </div>
      </footer>
    </main>
  );
}

"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  createProductAction,
  createSaleAction,
  updateProductStockAction,
} from "@/lib/actions/shop";
import type {
  PaymentMethod,
  ProductDto,
  SaleDto,
  ShopAccess,
} from "@/lib/shop/types";
import {
  Activity,
  Boxes,
  Check,
  CircleDollarSign,
  ClipboardList,
  Download,
  Minus,
  PackagePlus,
  Plus,
  ReceiptText,
  Search,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  type FormEvent,
  type ReactNode,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";

type ShopView = "Sales" | "Inventory" | "Sales today" | "Restock list";
type CartLine = { productId: string; quantity: number };
type RestockLine = { productId: string; quantity: number };

type ShopDashboardClientProps = {
  initialProducts: ProductDto[];
  initialSales: SaleDto[];
  initialSummary: { salesCount: number; revenue: number; profit: number };
  organizationId?: string;
  organizationName: string;
  cashier: ShopAccess["attendant"];
};

const currency = new Intl.NumberFormat("en-UG", {
  style: "currency",
  currency: "UGX",
  maximumFractionDigits: 0,
});
const formatMoney = (amount: number) => currency.format(amount);
const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat("en-UG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Kampala",
  }).format(new Date(value));

export default function ShopDashboardClient({
  initialProducts,
  initialSales,
  initialSummary,
  organizationId,
  organizationName,
  cashier,
}: ShopDashboardClientProps) {
  const [products, setProducts] = useState(initialProducts);
  const [sales, setSales] = useState(initialSales);
  const [summary, setSummary] = useState(initialSummary);
  const [activeView, setActiveView] = useState<ShopView>("Sales");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [productFormError, setProductFormError] = useState("");
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [isSavingSale, setIsSavingSale] = useState(false);
  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      initialProducts.map((product) => [product.id, String(product.stock)]),
    ),
  );
  const [savingStockId, setSavingStockId] = useState<string | null>(null);
  const [restockProductId, setRestockProductId] = useState(
    initialProducts[0]?.id ?? "",
  );
  const [restockQuantity, setRestockQuantity] = useState("1");
  const [restockLines, setRestockLines] = useState<RestockLine[]>([]);
  const [receipt, setReceipt] = useState<SaleDto | null>(null);

  const categories = useMemo(
    () => [
      "All categories",
      ...new Set(products.map((product) => product.category)),
    ],
    [products],
  );
  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        category === "All categories" || product.category === category;
      const matchesSearch =
        !query ||
        `${product.name} ${product.sku} ${product.category}`
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [category, products, search]);
  const cartDetails = useMemo(
    () =>
      cart.flatMap((line) => {
        const product = products.find((item) => item.id === line.productId);
        return product ? [{ ...line, product }] : [];
      }),
    [cart, products],
  );
  const cartTotal = cartDetails.reduce(
    (total, line) => total + line.product.sellingPrice * line.quantity,
    0,
  );
  const lowStockCount = products.filter(
    (product) => product.stock > 0 && product.stock <= 5,
  ).length;

  function addToCart(product: ProductDto) {
    if (product.stock < 1) {
      toast.error(`${product.name} is out of stock.`);
      return;
    }
    const existingLine = cart.find((line) => line.productId === product.id);
    if (existingLine && existingLine.quantity >= product.stock) {
      toast.error(`Only ${product.stock} ${product.name} in stock.`);
      return;
    }
    setCart((current) => {
      const line = current.find((item) => item.productId === product.id);
      return line
        ? current.map((item) =>
            item.productId === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          )
        : [...current, { productId: product.id, quantity: 1 }];
    });
  }

  function changeCartQuantity(productId: string, amount: number) {
    const product = products.find((item) => item.id === productId);
    if (!product) return;
    setCart((current) =>
      current.flatMap((line) => {
        if (line.productId !== productId) return [line];
        const quantity = line.quantity + amount;
        if (quantity < 1) return [];
        return [{ ...line, quantity: Math.min(quantity, product.stock) }];
      }),
    );
  }

  async function submitProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSavingProduct(true);
    setProductFormError("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const input = {
      name: String(formData.get("name") ?? ""),
      category: String(formData.get("category") ?? ""),
      sku: String(formData.get("sku") ?? ""),
      purchasePrice: Number(formData.get("purchasePrice")),
      sellingPrice: Number(formData.get("sellingPrice")),
      stock: Number(formData.get("stock")),
    };

    try {
      const result = await createProductAction(input, organizationId);
      if (!result.success) throw new Error(result.error);
      setProducts((current) =>
        [...current, result.data].sort((a, b) => a.name.localeCompare(b.name)),
      );
      setStockDrafts((current) => ({
        ...current,
        [result.data.id]: String(result.data.stock),
      }));
      setIsProductDialogOpen(false);
      setActiveView("Inventory");
      form.reset();
      toast.success(`${result.data.name} added to the catalog.`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "The product could not be saved.";
      setProductFormError(message);
      toast.error(message);
    } finally {
      setIsSavingProduct(false);
    }
  }

  async function saveStock(productId: string) {
    const stock = Number(stockDrafts[productId]);
    if (!Number.isInteger(stock) || stock < 0 || stock > 1_000_000) {
      toast.error("Enter a whole stock quantity between 0 and 1,000,000.");
      return;
    }

    setSavingStockId(productId);
    try {
      const result = await updateProductStockAction(
        productId,
        stock,
        organizationId,
      );
      if (!result.success) throw new Error(result.error);
      setProducts((current) =>
        current.map((product) =>
          product.id === productId ? result.data : product,
        ),
      );
      setStockDrafts((current) => ({
        ...current,
        [productId]: String(result.data.stock),
      }));
      toast.success("Stock quantity updated.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Stock could not be updated.",
      );
    } finally {
      setSavingStockId(null);
    }
  }

  async function completeSale() {
    if (!cart.length || isSavingSale) return;
    setIsSavingSale(true);
    try {
      const result = await createSaleAction(
        { paymentMethod, items: cart },
        organizationId,
      );
      if (!result.success) throw new Error(result.error);

      const soldQuantities = new Map(
        result.data.items.map((item) => [item.productId, item.quantity]),
      );
      setProducts((current) =>
        current.map((product) => ({
          ...product,
          stock: product.stock - (soldQuantities.get(product.id) ?? 0),
        })),
      );
      setStockDrafts((current) => {
        const updated = { ...current };
        for (const [productId, quantity] of soldQuantities) {
          const product = products.find((item) => item.id === productId);
          if (product) updated[productId] = String(product.stock - quantity);
        }
        return updated;
      });
      setSales((current) => [result.data, ...current]);
      setSummary((current) => ({
        salesCount: current.salesCount + 1,
        revenue: current.revenue + result.data.total,
        profit: current.profit + result.data.profit,
      }));
      setReceipt(result.data);
      setCart([]);
      toast.success("Sale recorded. Receipt is ready to download.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The sale could not be completed.",
      );
    } finally {
      setIsSavingSale(false);
    }
  }

  function addToRestockList(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const quantity = Number(restockQuantity);
    if (!restockProductId || !Number.isInteger(quantity) || quantity < 1) {
      toast.error("Choose a product and enter a quantity to buy.");
      return;
    }
    setRestockLines((current) => {
      const existing = current.find(
        (line) => line.productId === restockProductId,
      );
      if (!existing) {
        return [...current, { productId: restockProductId, quantity }];
      }
      return current.map((line) =>
        line.productId === restockProductId
          ? { ...line, quantity: line.quantity + quantity }
          : line,
      );
    });
    setRestockQuantity("1");
  }

  function updateRestockQuantity(productId: string, quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 0) return;
    setRestockLines((current) =>
      current.map((line) =>
        line.productId === productId ? { ...line, quantity } : line,
      ),
    );
  }

  function downloadRestockList() {
    const rows = restockLines.flatMap((line) => {
      const product = products.find((item) => item.id === line.productId);
      return product && line.quantity > 0
        ? [[product.name, product.sku, product.stock, line.quantity]]
        : [];
    });
    if (!rows.length) {
      toast.error("Add products to the restock list first.");
      return;
    }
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
  }

  const navItems: { label: ShopView; icon: typeof ShoppingCart }[] = [
    { label: "Sales", icon: ShoppingCart },
    { label: "Inventory", icon: Boxes },
    { label: "Sales today", icon: Activity },
    { label: "Restock list", icon: ClipboardList },
  ];

  return (
    <div className="mx-auto max-w-[1500px] pb-10 pt-5 text-foreground">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            Shop workspace <span className="px-1 text-border">/</span>{" "}
            {organizationName}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            Shop management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome, {cashier.name}. Manage sales, inventory, and restocking.
          </p>
        </div>
        <Button onClick={() => setIsProductDialogOpen(true)}>
          <Plus aria-hidden="true" />
          Add product
        </Button>
      </header>

      <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Sales today"
          value={formatMoney(summary.revenue)}
          note={`${summary.salesCount} completed sales`}
          icon={<CircleDollarSign className="size-5" />}
          tone="green"
        />
        <SummaryCard
          label="Gross profit today"
          value={formatMoney(summary.profit)}
          note="Based on recorded buying prices"
          icon={<TrendingUp className="size-5" />}
          tone="blue"
        />
        <SummaryCard
          label="Products in catalog"
          value={String(products.length)}
          note={`${lowStockCount} low-stock products`}
          icon={<Boxes className="size-5" />}
          tone="violet"
        />
        <SummaryCard
          label="Cashier"
          value={cashier.name}
          note={new Intl.DateTimeFormat("en-UG", {
            dateStyle: "medium",
            timeZone: "Africa/Kampala",
          }).format(new Date())}
          icon={<Users className="size-5" />}
          tone="orange"
        />
      </section>

      <nav
        aria-label="Shop dashboard sections"
        className="mb-5 flex flex-wrap gap-2 border-b pb-3"
      >
        {navItems.map(({ label, icon: Icon }) => (
          <button
            type="button"
            key={label}
            onClick={() => setActiveView(label)}
            aria-current={activeView === label ? "page" : undefined}
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
              activeView === label
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
            {label === "Restock list" && restockLines.length > 0 && (
              <Badge variant="secondary">{restockLines.length}</Badge>
            )}
          </button>
        ))}
      </nav>

      {activeView === "Sales" && (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
          <Card className="min-w-0">
            <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Product catalog</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  Search products and add available stock to the sale.
                </p>
              </div>
              <label className="relative block w-full sm:max-w-xs">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label="Search products"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products or SKU"
                  className="pl-9"
                />
              </label>
            </CardHeader>
            <CardContent>
              <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
                {categories.map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => setCategory(item)}
                    className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${
                      category === item
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
              {visibleProducts.length ? (
                <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                  {visibleProducts.map((product) => (
                    <button
                      type="button"
                      key={product.id}
                      disabled={product.stock < 1}
                      onClick={() => addToCart(product)}
                      className="rounded-xl border bg-background p-4 text-left transition hover:border-primary/40 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-medium">{product.name}</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {product.category} · {product.sku}
                          </p>
                        </div>
                        <Badge
                          variant={product.stock <= 5 ? "destructive" : "secondary"}
                        >
                          {product.stock} in stock
                        </Badge>
                      </div>
                      <div className="mt-4 flex items-end justify-between">
                        <span className="font-semibold">
                          {formatMoney(product.sellingPrice)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                          <Plus className="size-3.5" aria-hidden="true" />
                          Add to sale
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No products found"
                  message="Try another search or add products to the catalog."
                />
              )}
            </CardContent>
          </Card>

          <Card className="xl:sticky xl:top-5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="size-5" aria-hidden="true" />
                Current sale
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Cashier: {cashier.name}
              </p>
            </CardHeader>
            <CardContent>
              <div className="max-h-72 divide-y overflow-y-auto">
                {cartDetails.length ? (
                  cartDetails.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-3 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {product.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatMoney(product.sellingPrice)} each
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Remove one ${product.name}`}
                          onClick={() => changeCartQuantity(product.id, -1)}
                          className="rounded-md border p-1.5 hover:bg-muted"
                        >
                          <Minus className="size-3" />
                        </button>
                        <span className="w-7 text-center text-sm">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Add one ${product.name}`}
                          disabled={quantity >= product.stock}
                          onClick={() => changeCartQuantity(product.id, 1)}
                          className="rounded-md border p-1.5 hover:bg-muted disabled:opacity-50"
                        >
                          <Plus className="size-3" />
                        </button>
                      </div>
                      <span className="w-20 text-right text-sm font-medium">
                        {formatMoney(product.sellingPrice * quantity)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="py-10 text-center text-sm text-muted-foreground">
                    Add products from the catalog to start a sale.
                  </p>
                )}
              </div>

              <div className="mt-4 space-y-4 border-t pt-4">
                <div className="flex items-center justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span>{formatMoney(cartTotal)}</span>
                </div>
                <fieldset>
                  <legend className="mb-2 text-sm font-medium">
                    Payment method
                  </legend>
                  <div className="grid grid-cols-3 gap-2">
                    {(["Cash", "Mobile money", "Card"] as const).map(
                      (method) => (
                        <button
                          type="button"
                          key={method}
                          onClick={() => setPaymentMethod(method)}
                          aria-pressed={paymentMethod === method}
                          className={`rounded-lg border px-2 py-2 text-xs ${
                            paymentMethod === method
                              ? "border-primary bg-primary/5 text-primary"
                              : "text-muted-foreground hover:bg-muted"
                          }`}
                        >
                          {method}
                        </button>
                      ),
                    )}
                  </div>
                </fieldset>
                <Button
                  className="w-full"
                  onClick={completeSale}
                  disabled={!cart.length || isSavingSale}
                >
                  <Check aria-hidden="true" />
                  {isSavingSale ? "Completing sale..." : "Complete sale"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeView === "Inventory" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Inventory and product catalog</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Update the stock on hand and review buying and selling prices.
              </p>
            </div>
            <Button onClick={() => setIsProductDialogOpen(true)}>
              <Plus aria-hidden="true" />
              Add product
            </Button>
          </CardHeader>
          <CardContent>
            {products.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead>
                    <tr className="border-b text-xs uppercase text-muted-foreground">
                      <th className="px-3 py-3">Product</th>
                      <th className="px-3 py-3">SKU / Category</th>
                      <th className="px-3 py-3 text-right">Buying price</th>
                      <th className="px-3 py-3 text-right">Selling price</th>
                      <th className="px-3 py-3">Stock on hand</th>
                      <th className="px-3 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id} className="border-b last:border-0">
                        <td className="px-3 py-3 font-medium">{product.name}</td>
                        <td className="px-3 py-3">
                          <div>{product.sku}</div>
                          <div className="text-xs text-muted-foreground">
                            {product.category}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right">
                          {formatMoney(product.purchasePrice)}
                        </td>
                        <td className="px-3 py-3 text-right">
                          {formatMoney(product.sellingPrice)}
                        </td>
                        <td className="px-3 py-3">
                          <Input
                            type="number"
                            min={0}
                            max={1_000_000}
                            step={1}
                            aria-label={`Stock quantity for ${product.name}`}
                            value={stockDrafts[product.id] ?? product.stock}
                            onChange={(event) =>
                              setStockDrafts((current) => ({
                                ...current,
                                [product.id]: event.target.value,
                              }))
                            }
                            className="w-28"
                          />
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={savingStockId === product.id}
                              onClick={() => void saveStock(product.id)}
                            >
                              {savingStockId === product.id ? "Saving..." : "Save"}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setRestockProductId(product.id);
                                setActiveView("Restock list");
                              }}
                            >
                              <PackagePlus aria-hidden="true" />
                              Restock
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                title="Your catalog is empty"
                message="Add your first product to start recording sales."
              />
            )}
          </CardContent>
        </Card>
      )}

      {activeView === "Sales today" && (
        <Card>
          <CardHeader>
            <CardTitle>Sales made today</CardTitle>
            <p className="text-sm text-muted-foreground">
              Each sale shows its cashier, items, revenue, and gross profit.
            </p>
          </CardHeader>
          <CardContent>
            {sales.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead>
                    <tr className="border-b text-xs uppercase text-muted-foreground">
                      <th className="px-3 py-3">Time / receipt</th>
                      <th className="px-3 py-3">Products</th>
                      <th className="px-3 py-3">Cashier</th>
                      <th className="px-3 py-3 text-right">Total</th>
                      <th className="px-3 py-3 text-right">Profit</th>
                      <th className="px-3 py-3">Receipt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sales.map((sale) => (
                      <tr key={sale.id} className="border-b last:border-0">
                        <td className="px-3 py-3">
                          <div>{formatDateTime(sale.createdAt)}</div>
                          <div className="text-xs text-muted-foreground">
                            {sale.receiptNumber}
                          </div>
                        </td>
                        <td className="max-w-64 px-3 py-3">
                          <div className="truncate">
                            {sale.items
                              .map((item) => `${item.name} × ${item.quantity}`)
                              .join(", ")}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {sale.paymentMethod}
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <div>{sale.cashierName}</div>
                          <div className="text-xs text-muted-foreground">
                            {sale.cashierEmail}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right font-medium">
                          {formatMoney(sale.total)}
                        </td>
                        <td className="px-3 py-3 text-right">
                          {formatMoney(sale.profit)}
                        </td>
                        <td className="px-3 py-3">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => downloadReceipt(sale, organizationName)}
                          >
                            <Download aria-hidden="true" />
                            Download
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                title="No sales yet today"
                message="Completed sales will appear here with the cashier and receipt details."
              />
            )}
          </CardContent>
        </Card>
      )}

      {activeView === "Restock list" && (
        <Card>
          <CardHeader>
            <CardTitle>Prepare a restock list</CardTitle>
            <p className="text-sm text-muted-foreground">
              Add products and quantities to buy, then download the combined list.
              This list does not change inventory.
            </p>
          </CardHeader>
          <CardContent>
            {products.length ? (
              <>
                <form
                  onSubmit={addToRestockList}
                  className="mb-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_160px_auto]"
                >
                  <label className="space-y-1 text-sm font-medium">
                    Product
                    <select
                      value={restockProductId}
                      onChange={(event) =>
                        setRestockProductId(event.target.value)
                      }
                      className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                    >
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name} — {product.stock} in stock
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1 text-sm font-medium">
                    Quantity to buy
                    <Input
                      type="number"
                      min={1}
                      step={1}
                      value={restockQuantity}
                      onChange={(event) =>
                        setRestockQuantity(event.target.value)
                      }
                    />
                  </label>
                  <Button type="submit" className="self-end">
                    <Plus aria-hidden="true" />
                    Add to list
                  </Button>
                </form>

                {restockLines.length ? (
                  <>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[560px] text-left text-sm">
                        <thead>
                          <tr className="border-b text-xs uppercase text-muted-foreground">
                            <th className="px-3 py-3">Product</th>
                            <th className="px-3 py-3">SKU</th>
                            <th className="px-3 py-3">Current stock</th>
                            <th className="px-3 py-3">Quantity to buy</th>
                            <th className="px-3 py-3">Remove</th>
                          </tr>
                        </thead>
                        <tbody>
                          {restockLines.map((line) => {
                            const product = products.find(
                              (item) => item.id === line.productId,
                            );
                            if (!product) return null;
                            return (
                              <tr
                                key={line.productId}
                                className="border-b last:border-0"
                              >
                                <td className="px-3 py-3 font-medium">
                                  {product.name}
                                </td>
                                <td className="px-3 py-3">{product.sku}</td>
                                <td className="px-3 py-3">{product.stock}</td>
                                <td className="px-3 py-3">
                                  <Input
                                    type="number"
                                    min={1}
                                    step={1}
                                    value={line.quantity || ""}
                                    aria-label={`Restock quantity for ${product.name}`}
                                    onChange={(event) =>
                                      updateRestockQuantity(
                                        line.productId,
                                        Number(event.target.value),
                                      )
                                    }
                                    className="w-32"
                                  />
                                </td>
                                <td className="px-3 py-3">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Remove ${product.name} from restock list`}
                                    onClick={() =>
                                      setRestockLines((current) =>
                                        current.filter(
                                          (item) =>
                                            item.productId !== line.productId,
                                        ),
                                      )
                                    }
                                  >
                                    <Minus aria-hidden="true" />
                                  </Button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <div className="mt-5 flex flex-wrap justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() => setRestockLines([])}
                      >
                        Clear list
                      </Button>
                      <Button onClick={downloadRestockList}>
                        <Download aria-hidden="true" />
                        Download buying list
                      </Button>
                    </div>
                  </>
                ) : (
                  <EmptyState
                    title="Your restock list is empty"
                    message="Add one or more products with the quantities you need to buy."
                  />
                )}
              </>
            ) : (
              <EmptyState
                title="Add products before creating a restock list"
                message="Products from your catalog can be added here."
              />
            )}
          </CardContent>
        </Card>
      )}

      <Dialog
        open={isProductDialogOpen}
        onOpenChange={setIsProductDialogOpen}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Add product to catalog</DialogTitle>
            <DialogDescription>
              Add buying and selling prices to calculate profit on each sale.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitProduct} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-sm font-medium sm:col-span-2">
                Product name
                <Input name="name" minLength={2} maxLength={100} required />
              </label>
              <label className="space-y-1 text-sm font-medium">
                Category
                <Input name="category" maxLength={50} required />
              </label>
              <label className="space-y-1 text-sm font-medium">
                SKU <span className="font-normal text-muted-foreground">(optional)</span>
                <Input name="sku" maxLength={40} />
              </label>
              <label className="space-y-1 text-sm font-medium">
                Buying price (UGX)
                <Input
                  name="purchasePrice"
                  type="number"
                  min={0}
                  step={1}
                  required
                />
              </label>
              <label className="space-y-1 text-sm font-medium">
                Selling price (UGX)
                <Input
                  name="sellingPrice"
                  type="number"
                  min={1}
                  step={1}
                  required
                />
              </label>
              <label className="space-y-1 text-sm font-medium">
                Starting stock
                <Input
                  name="stock"
                  type="number"
                  min={0}
                  max={1_000_000}
                  step={1}
                  defaultValue={0}
                  required
                />
              </label>
            </div>
            {productFormError && (
              <p role="alert" className="text-sm text-destructive">
                {productFormError}
              </p>
            )}
            <div className="flex justify-end">
              <Button type="submit" disabled={isSavingProduct}>
                {isSavingProduct ? "Saving..." : "Save product"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(receipt)} onOpenChange={(open) => {
        if (!open) setReceipt(null);
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Sale completed</DialogTitle>
            <DialogDescription>
              Receipt {receipt?.receiptNumber} · {receipt && formatDateTime(receipt.createdAt)}
            </DialogDescription>
          </DialogHeader>
          {receipt && (
            <ReceiptDetails
              sale={receipt}
              organizationName={organizationName}
            />
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setReceipt(null)}>
              Close
            </Button>
            {receipt && (
              <Button onClick={() => downloadReceipt(receipt, organizationName)}>
                <Download aria-hidden="true" />
                Download receipt
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  note,
  icon,
  tone,
}: {
  label: string;
  value: string;
  note: string;
  icon: ReactNode;
  tone: "green" | "blue" | "violet" | "orange";
}) {
  const tones = {
    green: "bg-emerald-500/10 text-emerald-600",
    blue: "bg-sky-500/10 text-sky-600",
    violet: "bg-violet-500/10 text-violet-600",
    orange: "bg-orange-500/10 text-orange-600",
  };
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3 pt-6">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 truncate text-2xl font-semibold">{value}</p>
          <p className="mt-1 truncate text-xs text-muted-foreground">{note}</p>
        </div>
        <span className={`rounded-xl p-3 ${tones[tone]}`}>{icon}</span>
      </CardContent>
    </Card>
  );
}

function EmptyState({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center">
      <ReceiptText className="mb-3 size-8 text-muted-foreground" />
      <h3 className="font-medium">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

function ReceiptDetails({
  sale,
  organizationName,
}: {
  sale: SaleDto;
  organizationName: string;
}) {
  return (
    <div className="rounded-lg border bg-muted/20 p-4 text-sm">
      <div className="border-b pb-3 text-center">
        <p className="font-semibold">{organizationName}</p>
        <p className="text-xs text-muted-foreground">Sales receipt</p>
      </div>
      <div className="space-y-1 border-b py-3 text-xs">
        <p>Receipt: {sale.receiptNumber}</p>
        <p>Date: {formatDateTime(sale.createdAt)}</p>
        <p>Cashier: {sale.cashierName}</p>
        <p>Payment: {sale.paymentMethod}</p>
      </div>
      <div className="space-y-2 border-b py-3">
        {sale.items.map((item) => (
          <div
            key={item.productId}
            className="flex justify-between gap-3"
          >
            <span>
              {item.name} × {item.quantity}
            </span>
            <span>{formatMoney(item.lineTotal)}</span>
          </div>
        ))}
      </div>
      <div className="flex justify-between pt-3 font-semibold">
        <span>Total</span>
        <span>{formatMoney(sale.total)}</span>
      </div>
      <p className="mt-2 text-center text-xs text-muted-foreground">
        Thank you for shopping with us.
      </p>
    </div>
  );
}

function downloadReceipt(sale: SaleDto, organizationName: string) {
  const items = sale.items
    .map(
      (item) =>
        `<tr><td>${escapeHtml(item.name)} × ${item.quantity}</td><td>${escapeHtml(
          formatMoney(item.lineTotal),
        )}</td></tr>`,
    )
    .join("");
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
  const text = String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "shop"
  );
}

"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  createRestockAction,
  createSaleAction,
  updateProductStockAction,
} from "@/lib/actions/shop";
import type {
  PaymentMethod,
  ProductDto,
  SaleDto,
  ShopAccess,
} from "@/lib/shop/types";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  Boxes,
  ClipboardList,
  Plus,
  ShoppingCart,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ShopCurrentSale, type CartDetail } from "./ShopCurrentSale";
import { ShopInventoryTable } from "./ShopInventoryTable";
import { ShopProductCatalog } from "./ShopProductCatalog";
import { ShopProductDialog } from "./ShopProductDialog";
import { ShopReceiptDialog } from "./ShopReceiptDialog";
import { ShopRestockList, type RestockLine } from "./ShopRestockList";
import { ShopSalesTable } from "./ShopSalesTable";
import { ShopSummary } from "./ShopSummary";

type ShopView = "Sales" | "Inventory" | "Sales today" | "Restock list";

const shopViews: { label: ShopView; icon: typeof ShoppingCart }[] = [
  { label: "Sales", icon: ShoppingCart },
  { label: "Inventory", icon: Boxes },
  { label: "Sales today", icon: Activity },
  { label: "Restock list", icon: ClipboardList },
];

type ShopDashboardProps = {
  initialProducts: ProductDto[];
  initialSales: SaleDto[];
  initialSummary: { salesCount: number; revenue: number; profit: number };
  organizationId?: string;
  organizationName: string;
  cashier: ShopAccess["attendant"];
};

function isShopView(value: string): value is ShopView {
  return shopViews.some((view) => view.label === value);
}

export default function ShopDashboard({
  initialProducts,
  initialSales,
  initialSummary,
  organizationId,
  organizationName,
  cashier,
}: ShopDashboardProps) {
  const reduceMotion = useReducedMotion();
  const [products, setProducts] = useState(initialProducts);
  const [sales, setSales] = useState(initialSales);
  const [summary, setSummary] = useState(initialSummary);
  const [activeView, setActiveView] = useState<ShopView>("Sales");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [cart, setCart] = useState<{ productId: string; quantity: number }[]>(
    [],
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [cashTendered, setCashTendered] = useState("");
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [isSavingSale, setIsSavingSale] = useState(false);
  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      initialProducts.map((product) => [product.id, String(product.stock)]),
    ),
  );
  const [savingStockId, setSavingStockId] = useState<string | null>(null);
  const [restockProductId, setRestockProductId] = useState(
    initialProducts[0]?.catalogProductId ?? "",
  );
  const [restockQuantity, setRestockQuantity] = useState("1");
  const [restockPurchasePrice, setRestockPurchasePrice] = useState(
    String(initialProducts[0]?.purchasePrice ?? 0),
  );
  const [restockSellingPrice, setRestockSellingPrice] = useState(
    String(initialProducts[0]?.sellingPrice ?? 1),
  );
  const [isSavingRestock, setIsSavingRestock] = useState(false);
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
  const cartDetails: CartDetail[] = useMemo(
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
    setCashTendered("");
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
    setCashTendered("");
    setCart((current) =>
      current.flatMap((line) => {
        if (line.productId !== productId) return [line];
        const quantity = line.quantity + amount;
        if (quantity < 1) return [];
        return [{ ...line, quantity: Math.min(quantity, product.stock) }];
      }),
    );
  }

  function handleProductCreated(product: ProductDto) {
    setProducts((current) =>
      [...current, product].sort((a, b) => a.name.localeCompare(b.name)),
    );
    setStockDrafts((current) => ({
      ...current,
      [product.id]: String(product.stock),
    }));
    setRestockProductId((current) => current || product.catalogProductId);
    setRestockPurchasePrice(String(product.purchasePrice));
    setRestockSellingPrice(String(product.sellingPrice));
    setIsProductDialogOpen(false);
    setActiveView("Inventory");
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
    const amountTendered =
      paymentMethod === "Cash" ? Number(cashTendered) : undefined;
    if (
      paymentMethod === "Cash" &&
      (cashTendered.trim() === "" ||
        amountTendered === undefined ||
        !Number.isSafeInteger(amountTendered) ||
        amountTendered < cartTotal)
    ) {
      toast.error("Cash received must cover the full sale total.");
      return;
    }
    setIsSavingSale(true);
    try {
      const result = await createSaleAction(
        {
          paymentMethod,
          items: cart,
          ...(amountTendered !== undefined ? { amountTendered } : {}),
        },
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
      setCashTendered("");
      toast.success("Sale recorded. Receipt is ready to download.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The sale could not be completed.",
      );
    } finally {
      setIsSavingSale(false);
    }
  }

  function addToRestockList() {
    const quantity = Number(restockQuantity);
    const purchasePrice = Number(restockPurchasePrice);
    const sellingPrice = Number(restockSellingPrice);
    if (
      !restockProductId ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      !Number.isSafeInteger(purchasePrice) ||
      purchasePrice < 0 ||
      !Number.isSafeInteger(sellingPrice) ||
      sellingPrice < 1
    ) {
      toast.error("Choose a product and enter valid quantity and prices.");
      return;
    }
    setRestockLines((current) => {
      const existing = current.find(
        (line) =>
          line.productId === restockProductId &&
          line.purchasePrice === purchasePrice &&
          line.sellingPrice === sellingPrice,
      );
      if (!existing) {
        return [
          ...current,
          {
            lineId: crypto.randomUUID(),
            productId: restockProductId,
            quantity,
            purchasePrice,
            sellingPrice,
          },
        ];
      }
      return current.map((line) =>
        line.lineId === existing.lineId
          ? {
              ...line,
              quantity: line.quantity + quantity,
              purchasePrice,
              sellingPrice,
            }
          : line,
      );
    });
    setRestockQuantity("1");
  }

  function updateRestockQuantity(lineId: string, quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 0) return;
    setRestockLines((current) =>
      current.map((line) =>
        line.lineId === lineId ? { ...line, quantity } : line,
      ),
    );
  }

  async function commitRestock() {
    if (!restockLines.length || isSavingRestock) return;
    setIsSavingRestock(true);
    try {
      const result = await createRestockAction(
        { items: restockLines },
        organizationId,
      );
      if (!result.success) throw new Error(result.error);
      setProducts((current) =>
        [...current, ...result.data.products].sort((a, b) =>
          a.name.localeCompare(b.name) || a.sku.localeCompare(b.sku),
        ),
      );
      setStockDrafts((current) => ({
        ...current,
        ...Object.fromEntries(
          result.data.products.map((product) => [
            product.id,
            String(product.stock),
          ]),
        ),
      }));
      setRestockLines([]);
      toast.success(
        `Restock recorded. Total purchase cost: ${new Intl.NumberFormat("en-KE", {
          style: "currency",
          currency: "KES",
          maximumFractionDigits: 0,
        }).format(result.data.restock.totalCost)}.`,
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The restock could not be recorded.",
      );
    } finally {
      setIsSavingRestock(false);
    }
  }

  return (
    <motion.main
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.2 }}
      className="mx-auto max-w-[1500px] pb-10 pt-5 text-foreground"
    >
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

      <ShopSummary
        summary={summary}
        productCount={products.length}
        lowStockCount={lowStockCount}
        cashier={cashier}
      />

      <Tabs
        value={activeView}
        onValueChange={(value) => {
          if (isShopView(value)) setActiveView(value);
        }}
        className="mb-5"
      >
        <TabsList className="grid h-auto w-full max-w-3xl grid-cols-2 sm:grid-cols-4">
          {shopViews.map(({ label, icon: Icon }) => (
            <TabsTrigger
              key={label}
              value={label}
              className="gap-2 whitespace-normal px-2 py-2.5"
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {label}
              {label === "Restock list" && restockLines.length > 0 && (
                <Badge variant="secondary">{restockLines.length}</Badge>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeView}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: reduceMotion ? 0 : 0.18 }}
        >
          {activeView === "Sales" && (
            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
              <ShopProductCatalog
                products={visibleProducts}
                categories={categories}
                category={category}
                search={search}
                onCategoryChange={setCategory}
                onSearchChange={setSearch}
                onAddToSale={addToCart}
              />
              <ShopCurrentSale
                cashierName={cashier.name}
                cart={cartDetails}
                total={cartTotal}
                cashTendered={cashTendered}
                paymentMethod={paymentMethod}
                saving={isSavingSale}
                onPaymentMethodChange={(method) => {
                  setPaymentMethod(method);
                  if (method !== "Cash") setCashTendered("");
                }}
                onCashTenderedChange={setCashTendered}
                onQuantityChange={changeCartQuantity}
                onCompleteSale={() => void completeSale()}
              />
            </div>
          )}
          {activeView === "Inventory" && (
            <ShopInventoryTable
              products={products}
              stockDrafts={stockDrafts}
              savingStockId={savingStockId}
              onStockDraftChange={(productId, value) =>
                setStockDrafts((current) => ({
                  ...current,
                  [productId]: value,
                }))
              }
              onSaveStock={(productId) => void saveStock(productId)}
              onAddToRestock={(productId) => {
                const product = products.find((item) => item.id === productId);
                if (product) {
                  setRestockProductId(product.catalogProductId);
                  setRestockPurchasePrice(String(product.purchasePrice));
                  setRestockSellingPrice(String(product.sellingPrice));
                }
                setActiveView("Restock list");
              }}
              onAddProduct={() => setIsProductDialogOpen(true)}
            />
          )}
          {activeView === "Sales today" && (
            <ShopSalesTable
              sales={sales}
              organizationName={organizationName}
            />
          )}
          {activeView === "Restock list" && (
            <ShopRestockList
              products={products}
              organizationName={organizationName}
              productId={restockProductId}
              quantity={restockQuantity}
              purchasePrice={restockPurchasePrice}
              sellingPrice={restockSellingPrice}
              lines={restockLines}
              saving={isSavingRestock}
              onProductChange={(productId) => {
                setRestockProductId(productId);
                const product = products.find(
                  (item) => item.catalogProductId === productId,
                );
                if (product) {
                  setRestockPurchasePrice(String(product.purchasePrice));
                  setRestockSellingPrice(String(product.sellingPrice));
                }
              }}
              onQuantityChange={setRestockQuantity}
              onPurchasePriceChange={setRestockPurchasePrice}
              onSellingPriceChange={setRestockSellingPrice}
              onAdd={addToRestockList}
              onCommit={() => void commitRestock()}
              onClear={() => setRestockLines([])}
              onLineQuantityChange={updateRestockQuantity}
              onRemove={(lineId) =>
                setRestockLines((current) =>
                  current.filter((line) => line.lineId !== lineId),
                )
              }
            />
          )}
        </motion.div>
      </AnimatePresence>

      <ShopProductDialog
        open={isProductDialogOpen}
        organizationId={organizationId}
        onOpenChange={setIsProductDialogOpen}
        onProductCreated={handleProductCreated}
      />
      <ShopReceiptDialog
        sale={receipt}
        organizationName={organizationName}
        onOpenChange={(open) => {
          if (!open) setReceipt(null);
        }}
      />
    </motion.main>
  );
}

"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ProductDto } from "@/lib/shop/types";
import { Plus, Save, Trash2 } from "lucide-react";
import { formatMoney } from "./shop-format";
import { ShopEmptyState } from "./ShopSummary";

export type RestockLine = {
  lineId: string;
  productId: string;
  quantity: number;
  purchasePrice: number;
  sellingPrice: number;
};

type ShopRestockListProps = {
  products: ProductDto[];
  organizationName: string;
  productId: string;
  quantity: string;
  purchasePrice: string;
  sellingPrice: string;
  lines: RestockLine[];
  saving: boolean;
  onProductChange: (productId: string) => void;
  onQuantityChange: (quantity: string) => void;
  onPurchasePriceChange: (price: string) => void;
  onSellingPriceChange: (price: string) => void;
  onAdd: () => void;
  onCommit: () => void;
  onClear: () => void;
  onLineQuantityChange: (lineId: string, quantity: number) => void;
  onRemove: (lineId: string) => void;
};

export function ShopRestockList({
  products,
  organizationName,
  productId,
  quantity,
  purchasePrice,
  sellingPrice,
  lines,
  saving,
  onProductChange,
  onQuantityChange,
  onPurchasePriceChange,
  onSellingPriceChange,
  onAdd,
  onCommit,
  onClear,
  onLineQuantityChange,
  onRemove,
}: ShopRestockListProps) {
  const catalogProducts = [
    ...products
      .reduce((groups, product) => {
        const group = groups.get(product.catalogProductId);
        if (group) group.stock += product.stock;
        else groups.set(product.catalogProductId, { ...product });
        return groups;
      }, new Map<string, ProductDto>())
      .values(),
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Record a stock restock</CardTitle>
        <p className="text-sm text-muted-foreground">
          Record each purchase with its new buying and selling prices. Every
          restock is saved as a separately priced stock lot.
        </p>
      </CardHeader>
      <CardContent>
        {products.length ? (
          <>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                onAdd();
              }}
              className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_130px_150px_150px_auto]"
            >
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="restock-product">
                  Product
                </label>
                <Select
                  value={productId}
                  onValueChange={onProductChange}
                  disabled={saving}
                >
                  <SelectTrigger id="restock-product">
                    <SelectValue placeholder="Choose a product" />
                  </SelectTrigger>
                  <SelectContent>
                    {catalogProducts.map((product) => (
                      <SelectItem key={product.catalogProductId} value={product.catalogProductId}>
                        {product.name} — {product.stock} in stock
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="restock-quantity">
                  Quantity to buy
                </label>
                <Input
                  id="restock-quantity"
                  type="number"
                  min={1}
                  step={1}
                  disabled={saving}
                  value={quantity}
                  onChange={(event) => onQuantityChange(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="restock-buying-price">
                  New buying price (KES)
                </label>
                <Input
                  id="restock-buying-price"
                  type="number"
                  min={0}
                  step={1}
                  disabled={saving}
                  value={purchasePrice}
                  onChange={(event) => onPurchasePriceChange(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="restock-selling-price">
                  New selling price (KES)
                </label>
                <Input
                  id="restock-selling-price"
                  type="number"
                  min={1}
                  step={1}
                  disabled={saving}
                  value={sellingPrice}
                  onChange={(event) => onSellingPriceChange(event.target.value)}
                />
              </div>
              <Button type="submit" className="self-end" disabled={saving}>
                <Plus aria-hidden="true" />
                Add to list
              </Button>
            </form>

            {lines.length ? (
              <>
                <div className="overflow-x-auto">
                  <Table className="min-w-[900px]">
                    <TableHeader>
                      <TableRow className="text-xs uppercase text-muted-foreground">
                        <TableHead>Product</TableHead>
                        <TableHead>SKU</TableHead>
                        <TableHead>Current stock</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Buying price</TableHead>
                        <TableHead>Selling price</TableHead>
                        <TableHead>Line cost</TableHead>
                        <TableHead className="w-16">Remove</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {lines.map((line) => {
                        const product = catalogProducts.find(
                          (item) => item.catalogProductId === line.productId,
                        );
                        if (!product) return null;
                        return (
                          <TableRow key={line.lineId}>
                            <TableCell className="font-medium">
                              {product.name}
                            </TableCell>
                            <TableCell>{product.sku}</TableCell>
                            <TableCell>{product.stock}</TableCell>
                            <TableCell>
                              <Input
                                type="number"
                                min={1}
                                step={1}
                                disabled={saving}
                                value={line.quantity || ""}
                                aria-label={`Restock quantity for ${product.name}`}
                                onChange={(event) =>
                                  onLineQuantityChange(
                                    line.lineId,
                                    Number(event.target.value),
                                  )
                                }
                                className="w-32"
                              />
                            </TableCell>
                            <TableCell>
                              {formatMoney(line.purchasePrice)}
                            </TableCell>
                            <TableCell>
                              {formatMoney(line.sellingPrice)}
                            </TableCell>
                            <TableCell>
                              {formatMoney(line.purchasePrice * line.quantity)}
                            </TableCell>
                            <TableCell>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                disabled={saving}
                                aria-label={`Remove ${product.name} from restock list`}
                                onClick={() => onRemove(line.lineId)}
                              >
                                <Trash2 aria-hidden="true" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  <Button variant="outline" onClick={onClear} disabled={saving}>
                    Clear list
                  </Button>
                  <Button onClick={onCommit} disabled={saving}>
                    <Save aria-hidden="true" />
                    {saving ? "Recording restock..." : "Record restock"}
                  </Button>
                </div>
              </>
            ) : (
              <ShopEmptyState
                title="Your restock list is empty"
                message={`Select a product, quantity, and prices to record a restock for ${organizationName}.`}
                icon={Plus}
              />
            )}
          </>
        ) : (
          <ShopEmptyState
            title="No products to restock"
            message="Add products to the catalog before preparing a shopping list."
          />
        )}
      </CardContent>
    </Card>
  );
}

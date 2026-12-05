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
import { Download, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { downloadRestockList } from "./shop-format";
import { ShopEmptyState } from "./ShopSummary";

export type RestockLine = { productId: string; quantity: number };

type ShopRestockListProps = {
  products: ProductDto[];
  organizationName: string;
  productId: string;
  quantity: string;
  lines: RestockLine[];
  onProductChange: (productId: string) => void;
  onQuantityChange: (quantity: string) => void;
  onAdd: () => void;
  onClear: () => void;
  onLineQuantityChange: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
};

export function ShopRestockList({
  products,
  organizationName,
  productId,
  quantity,
  lines,
  onProductChange,
  onQuantityChange,
  onAdd,
  onClear,
  onLineQuantityChange,
  onRemove,
}: ShopRestockListProps) {
  function downloadList() {
    if (!downloadRestockList(organizationName, products, lines)) {
      toast.error("Add products to the restock list first.");
    }
  }

  return (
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
              onSubmit={(event) => {
                event.preventDefault();
                onAdd();
              }}
              className="mb-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_160px_auto]"
            >
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="restock-product">
                  Product
                </label>
                <Select value={productId} onValueChange={onProductChange}>
                  <SelectTrigger id="restock-product">
                    <SelectValue placeholder="Choose a product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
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
                  value={quantity}
                  onChange={(event) => onQuantityChange(event.target.value)}
                />
              </div>
              <Button type="submit" className="self-end">
                <Plus aria-hidden="true" />
                Add to list
              </Button>
            </form>

            {lines.length ? (
              <>
                <Table className="min-w-[560px]">
                  <TableHeader>
                    <TableRow className="text-xs uppercase text-muted-foreground">
                      <TableHead>Product</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Current stock</TableHead>
                      <TableHead>Quantity to buy</TableHead>
                      <TableHead className="w-16">Remove</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lines.map((line) => {
                      const product = products.find(
                        (item) => item.id === line.productId,
                      );
                      if (!product) return null;
                      return (
                        <TableRow key={line.productId}>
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
                              value={line.quantity || ""}
                              aria-label={`Restock quantity for ${product.name}`}
                              onChange={(event) =>
                                onLineQuantityChange(
                                  line.productId,
                                  Number(event.target.value),
                                )
                              }
                              className="w-32"
                            />
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={`Remove ${product.name} from restock list`}
                              onClick={() => onRemove(line.productId)}
                            >
                              <Trash2 aria-hidden="true" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  <Button variant="outline" onClick={onClear}>
                    Clear list
                  </Button>
                  <Button onClick={downloadList}>
                    <Download aria-hidden="true" />
                    Download buying list
                  </Button>
                </div>
              </>
            ) : (
              <ShopEmptyState
                title="Your restock list is empty"
                message="Add products and quantities to create a combined shopping list."
                icon={Download}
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

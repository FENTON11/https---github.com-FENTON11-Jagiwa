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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ProductDto } from "@/lib/shop/types";
import { MoreHorizontal, PackagePlus, Plus } from "lucide-react";
import { formatMoney } from "./shop-format";
import { ShopEmptyState } from "./ShopSummary";

type ShopInventoryTableProps = {
  products: ProductDto[];
  stockDrafts: Record<string, string>;
  savingStockId: string | null;
  onStockDraftChange: (productId: string, value: string) => void;
  onSaveStock: (productId: string) => void;
  onAddToRestock: (productId: string) => void;
  onAddProduct: () => void;
};

export function ShopInventoryTable({
  products,
  stockDrafts,
  savingStockId,
  onStockDraftChange,
  onSaveStock,
  onAddToRestock,
  onAddProduct,
}: ShopInventoryTableProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle>Inventory and product catalog</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Update the stock on hand and review buying and selling prices.
          </p>
        </div>
        <Button onClick={onAddProduct}>
          <Plus aria-hidden="true" />
          Add product
        </Button>
      </CardHeader>
      <CardContent>
        {products.length ? (
          <Table className="min-w-[760px]">
            <TableHeader>
              <TableRow className="text-xs uppercase text-muted-foreground">
                <TableHead>Product</TableHead>
                <TableHead>SKU / Category</TableHead>
                <TableHead className="text-right">Buying price</TableHead>
                <TableHead className="text-right">Selling price</TableHead>
                <TableHead>Stock on hand</TableHead>
                <TableHead className="w-16 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span>{product.sku}</span>
                      {product.stock <= 5 && (
                        <Badge variant="destructive">Low stock</Badge>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {product.category}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    {formatMoney(product.purchasePrice)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatMoney(product.sellingPrice)}
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      min={0}
                      max={1_000_000}
                      step={1}
                      aria-label={`Stock quantity for ${product.name}`}
                      value={stockDrafts[product.id] ?? product.stock}
                      onChange={(event) =>
                        onStockDraftChange(product.id, event.target.value)
                      }
                      className="w-28"
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Actions for ${product.name}`}
                        >
                          <MoreHorizontal aria-hidden="true" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          disabled={savingStockId === product.id}
                          onSelect={() => onSaveStock(product.id)}
                        >
                          {savingStockId === product.id
                            ? "Saving stock..."
                            : "Save stock"}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() => onAddToRestock(product.id)}
                        >
                          <PackagePlus aria-hidden="true" />
                          Add to restock list
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <ShopEmptyState
            title="Your catalog is empty"
            message="Add your first product to start recording sales."
          />
        )}
      </CardContent>
    </Card>
  );
}

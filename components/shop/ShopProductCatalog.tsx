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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import type { ProductDto } from "@/lib/shop/types";
import { motion, useReducedMotion } from "framer-motion";
import { Plus, Search } from "lucide-react";
import { formatMoney } from "./shop-format";
import { ShopEmptyState } from "./ShopSummary";

type ShopProductCatalogProps = {
  products: ProductDto[];
  categories: string[];
  category: string;
  search: string;
  onCategoryChange: (category: string) => void;
  onSearchChange: (search: string) => void;
  onAddToSale: (product: ProductDto) => void;
};

export function ShopProductCatalog({
  products,
  categories,
  category,
  search,
  onCategoryChange,
  onSearchChange,
  onAddToSale,
}: ShopProductCatalogProps) {
  const reduceMotion = useReducedMotion();

  return (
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
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search products or code"
            className="pl-9"
          />
        </label>
      </CardHeader>
      <CardContent>
        <div className="mb-4 max-w-xs">
          <Select value={category} onValueChange={onCategoryChange}>
            <SelectTrigger aria-label="Filter products by category">
              <SelectValue placeholder="Choose a category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {products.length ? (
          <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
            {products.map((product) => (
              <motion.div
                key={product.id}
                layout={!reduceMotion}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={reduceMotion ? undefined : { y: -2 }}
                transition={{ duration: reduceMotion ? 0 : 0.16 }}
              >
                <Button
                  type="button"
                  variant="outline"
                  disabled={product.stock < 1}
                  onClick={() => onAddToSale(product)}
                  className="h-full min-h-32 w-full items-stretch justify-start whitespace-normal p-4 text-left"
                >
                  <span className="flex w-full flex-col">
                    <span className="flex items-start justify-between gap-3">
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-foreground">
                          {product.name}
                        </span>
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {product.category} · {product.sku}
                        </span>
                      </span>
                      <Badge
                        variant={
                          product.stock <= 5 ? "destructive" : "secondary"
                        }
                      >
                        {product.stock} in stock
                      </Badge>
                    </span>
                    <span className="mt-4 flex items-end justify-between">
                      <span className="font-semibold text-foreground">
                        {formatMoney(product.sellingPrice)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                        <Plus className="size-3.5" aria-hidden="true" />
                        Add to sale
                      </span>
                    </span>
                  </span>
                </Button>
              </motion.div>
            ))}
          </div>
        ) : (
          <ShopEmptyState
            title="No products found"
            message="Try another search or add products to the catalog."
          />
        )}
      </CardContent>
    </Card>
  );
}

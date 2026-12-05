"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createProductAction,
  type ShopActionResult,
} from "@/lib/actions/shop";
import type { ProductDto } from "@/lib/shop/types";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

type ShopProductDialogProps = {
  open: boolean;
  organizationId?: string;
  onOpenChange: (open: boolean) => void;
  onProductCreated: (product: ProductDto) => void;
};

export function ShopProductDialog({
  open,
  organizationId,
  onOpenChange,
  onProductCreated,
}: ShopProductDialogProps) {
  const [errorMessage, setErrorMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function submitProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setErrorMessage("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const input = {
      name: String(formData.get("name") ?? ""),
      category: String(formData.get("category") ?? ""),
      purchasePrice: Number(formData.get("purchasePrice")),
      sellingPrice: Number(formData.get("sellingPrice")),
      stock: Number(formData.get("stock")),
    };

    try {
      const result: ShopActionResult<ProductDto> = await createProductAction(
        input,
        organizationId,
      );
      if (!result.success) throw new Error(result.error);
      onProductCreated(result.data);
      form.reset();
      toast.success(`${result.data.name} added to the catalog.`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "The product could not be saved.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) setErrorMessage("");
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Add product to catalog</DialogTitle>
          <DialogDescription>
            Add buying and selling prices to calculate profit on each sale. A
            product code is generated automatically.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submitProduct} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="shop-product-name">Product name</Label>
              <Input
                id="shop-product-name"
                name="name"
                minLength={2}
                maxLength={100}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shop-product-category">Category</Label>
              <Input
                id="shop-product-category"
                name="category"
                maxLength={50}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shop-product-purchase-price">
                Buying price (KES)
              </Label>
              <Input
                id="shop-product-purchase-price"
                name="purchasePrice"
                type="number"
                min={0}
                step={1}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shop-product-selling-price">
                Selling price (KES)
              </Label>
              <Input
                id="shop-product-selling-price"
                name="sellingPrice"
                type="number"
                min={1}
                step={1}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shop-product-starting-stock">Starting stock</Label>
              <Input
                id="shop-product-starting-stock"
                name="stock"
                type="number"
                min={0}
                max={1_000_000}
                step={1}
                defaultValue={0}
                required
              />
            </div>
          </div>
          {errorMessage && (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage}
            </p>
          )}
          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save product"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

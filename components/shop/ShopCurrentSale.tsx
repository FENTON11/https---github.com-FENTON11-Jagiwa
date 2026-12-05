"use client";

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
import type { PaymentMethod, ProductDto } from "@/lib/shop/types";
import { Check, Minus, Plus, ShoppingCart } from "lucide-react";
import { formatMoney } from "./shop-format";

export type CartDetail = {
  productId: string;
  quantity: number;
  product: ProductDto;
};

const paymentMethods: PaymentMethod[] = ["Cash", "Mobile money", "Card"];

function isPaymentMethod(value: string): value is PaymentMethod {
  return paymentMethods.some((method) => method === value);
}

type ShopCurrentSaleProps = {
  cashierName: string;
  cart: CartDetail[];
  total: number;
  paymentMethod: PaymentMethod;
  saving: boolean;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  onQuantityChange: (productId: string, amount: number) => void;
  onCompleteSale: () => void;
};

export function ShopCurrentSale({
  cashierName,
  cart,
  total,
  paymentMethod,
  saving,
  onPaymentMethodChange,
  onQuantityChange,
  onCompleteSale,
}: ShopCurrentSaleProps) {
  return (
    <Card className="xl:sticky xl:top-5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart className="size-5" aria-hidden="true" />
          Current sale
        </CardTitle>
        <p className="text-sm text-muted-foreground">Cashier: {cashierName}</p>
      </CardHeader>
      <CardContent>
        <div className="max-h-72 divide-y overflow-y-auto">
          {cart.length ? (
            cart.map(({ product, quantity }) => (
              <div key={product.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{product.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatMoney(product.sellingPrice)} each
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-7"
                    aria-label={`Remove one ${product.name}`}
                    onClick={() => onQuantityChange(product.id, -1)}
                  >
                    <Minus className="size-3" />
                  </Button>
                  <span className="w-7 text-center text-sm">{quantity}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-7"
                    aria-label={`Add one ${product.name}`}
                    disabled={quantity >= product.stock}
                    onClick={() => onQuantityChange(product.id, 1)}
                  >
                    <Plus className="size-3" />
                  </Button>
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
            <span>{formatMoney(total)}</span>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="shop-payment-method">
              Payment method
            </label>
            <Select
              value={paymentMethod}
              onValueChange={(value) => {
                if (isPaymentMethod(value)) onPaymentMethodChange(value);
              }}
            >
              <SelectTrigger id="shop-payment-method">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {paymentMethods.map((method) => (
                  <SelectItem key={method} value={method}>
                    {method}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            className="w-full"
            onClick={onCompleteSale}
            disabled={!cart.length || saving}
          >
            <Check aria-hidden="true" />
            {saving ? "Completing sale..." : "Complete sale"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

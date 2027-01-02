"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { SaleDto } from "@/lib/shop/types";
import { Download } from "lucide-react";
import { downloadReceipt, formatDateTime, formatMoney } from "./shop-format";

type ShopReceiptDialogProps = {
  sale: SaleDto | null;
  organizationName: string;
  onOpenChange: (open: boolean) => void;
};

export function ShopReceiptDialog({
  sale,
  organizationName,
  onOpenChange,
}: ShopReceiptDialogProps) {
  return (
    <Dialog
      open={Boolean(sale)}
      onOpenChange={(open) => {
        if (!open) onOpenChange(false);
      }}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Sale completed</DialogTitle>
          <DialogDescription>
            {sale && (
              <>
                Receipt {sale.receiptNumber} · {formatDateTime(sale.createdAt)}
              </>
            )}
          </DialogDescription>
        </DialogHeader>
        {sale && (
          <div className="space-y-3">
            <div className="divide-y rounded-lg border">
              {sale.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-start justify-between gap-4 p-3 text-sm"
                >
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-muted-foreground">
                      {item.sku} · {item.quantity} × {formatMoney(item.sellingPrice)}
                    </p>
                  </div>
                  <span className="font-medium">
                    {formatMoney(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between border-t pt-3 font-semibold">
              <span>Total</span>
              <span>{formatMoney(sale.total)}</span>
            </div>
            {sale.amountTendered !== undefined &&
              sale.changeDue !== undefined && (
                <div className="space-y-1 rounded-lg bg-muted p-3 text-sm">
                  <p className="flex justify-between gap-4">
                    <span>Cash received</span>
                    <span>{formatMoney(sale.amountTendered)}</span>
                  </p>
                  <p className="flex justify-between gap-4 font-medium">
                    <span>Change to give</span>
                    <span>{formatMoney(sale.changeDue)}</span>
                  </p>
                </div>
              )}
            <p className="text-xs text-muted-foreground">
              {organizationName} · {sale.cashierName} · {sale.paymentMethod}
            </p>
          </div>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {sale && (
            <Button onClick={() => downloadReceipt(sale, organizationName)}>
              <Download aria-hidden="true" />
              Download receipt
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

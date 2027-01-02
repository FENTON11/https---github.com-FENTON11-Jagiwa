"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { SaleDto } from "@/lib/shop/types";
import { Download } from "lucide-react";
import { downloadReceipt, formatDateTime, formatMoney } from "./shop-format";
import { ShopEmptyState } from "./ShopSummary";

type ShopSalesTableProps = {
  sales: SaleDto[];
  organizationName: string;
};

export function ShopSalesTable({
  sales,
  organizationName,
}: ShopSalesTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sales made today</CardTitle>
        <p className="text-sm text-muted-foreground">
          Each sale shows its cashier, items, revenue, and gross profit.
        </p>
      </CardHeader>
      <CardContent>
        {sales.length ? (
          <Table className="min-w-[760px]">
            <TableHeader>
              <TableRow className="text-xs uppercase text-muted-foreground">
                <TableHead>Time / receipt</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Cashier</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Profit</TableHead>
                <TableHead>Receipt</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sales.map((sale) => (
                <TableRow key={sale.id}>
                  <TableCell>
                    <div>{formatDateTime(sale.createdAt)}</div>
                    <div className="text-xs text-muted-foreground">
                      {sale.receiptNumber}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-64">
                    <div className="truncate">
                      {sale.items
                        .map((item) => `${item.name} (${item.sku}) × ${item.quantity}`)
                        .join(", ")}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {sale.paymentMethod}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>{sale.cashierName}</div>
                    <div className="text-xs text-muted-foreground">
                      {sale.cashierEmail}
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatMoney(sale.total)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatMoney(sale.profit)}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => downloadReceipt(sale, organizationName)}
                    >
                      <Download aria-hidden="true" />
                      Download
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <ShopEmptyState
            title="No sales yet today"
            message="Completed sales will appear here with the cashier and receipt details."
          />
        )}
      </CardContent>
    </Card>
  );
}

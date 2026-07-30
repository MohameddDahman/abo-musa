// app/admin/orders/page.tsx
"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import { useState } from "react";
import { Gift } from "lucide-react";

const STATUS_FILTERS = ["all", "pending", "confirmed", "delivered", "cancelled"] as const;

const STATUS_COLORS: Record<string, string> = {
  pending: "text-amber-600 bg-amber-50 border-amber-200",
  confirmed: "text-blue-600 bg-blue-50 border-blue-200",
  delivered: "text-green-600 bg-green-50 border-green-200",
  cancelled: "text-red-600 bg-red-50 border-red-200",
};

export default function AdminOrdersPage() {
  const orders = useQuery(api.orders.getOrders);
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>("all");

  const filteredOrders = orders?.filter((o) => (statusFilter === "all" ? true : o.status === statusFilter));

  return (
    <div>
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-serif text-foreground mb-1">Orders</h1>
        <p className="text-sm text-muted-foreground">
          {orders === undefined ? "Loading..." : `${orders.length} order${orders.length === 1 ? "" : "s"} total`}
        </p>
      </div>

      <div className="flex items-center gap-1 mb-6 border-b border-border overflow-x-auto">
        {STATUS_FILTERS.map((status) => {
          const count = status === "all" ? orders?.length : orders?.filter((o) => o.status === status).length;
          return (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 sm:px-4 py-3 text-sm capitalize border-b-2 whitespace-nowrap shrink-0 transition-colors -mb-px ${
                statusFilter === status
                  ? "border-foreground text-foreground font-medium"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {status} {count !== undefined && `(${count})`}
            </button>
          );
        })}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block border border-border bg-surface">
        <div className="grid grid-cols-[1fr_1fr_1fr_100px_120px_100px] gap-4 px-6 py-3 border-b border-border bg-background text-[11px] tracking-widest uppercase text-muted-foreground">
          <span>Customer</span>
          <span>Location</span>
          <span>Date</span>
          <span>Items</span>
          <span>Total</span>
          <span>Status</span>
        </div>

        {filteredOrders === undefined && (
          <p className="px-6 py-8 text-sm text-muted-foreground">Loading orders...</p>
        )}
        {filteredOrders?.length === 0 && (
          <p className="px-6 py-8 text-sm text-muted-foreground">
            No {statusFilter !== "all" ? statusFilter : ""} orders found.
          </p>
        )}

        {filteredOrders?.map((order) => {
          const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
          const orderDate = new Date(order._creationTime);
          return (
            <Link
              key={order._id}
              href={`/admin/orders/${order._id}`}
              className="grid grid-cols-[1fr_1fr_1fr_100px_120px_100px] gap-4 px-6 py-4 border-b border-border last:border-b-0 items-center hover:bg-background transition-colors"
            >
              <div className="min-w-0">
                <p className="text-sm text-foreground truncate">{order.customerName}</p>
                <p className="text-xs text-muted-foreground">+20 {order.phone}</p>
              </div>
              <div className="min-w-0">
                <p className="text-sm text-foreground truncate">{order.city}</p>
                <p className="text-xs text-muted-foreground truncate">{order.governorate}</p>
              </div>
              <div>
                <p className="text-sm text-foreground">
                  {orderDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </p>
                <p className="text-xs text-muted-foreground">
                  {orderDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm text-foreground">{itemCount}</span>
                {order.giftWrap && <Gift className="w-3.5 h-3.5 text-accent" strokeWidth={1.5} />}
              </div>
              <p className="text-sm text-foreground font-medium">${order.total.toFixed(2)}</p>
              <span
                className={`inline-block w-fit px-2.5 py-1 text-[11px] font-medium capitalize border rounded-full ${STATUS_COLORS[order.status]}`}
              >
                {order.status}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Mobile card list */}
      <div className="md:hidden space-y-3">
        {filteredOrders === undefined && <p className="text-sm text-muted-foreground">Loading orders...</p>}
        {filteredOrders?.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No {statusFilter !== "all" ? statusFilter : ""} orders found.
          </p>
        )}
        {filteredOrders?.map((order) => {
          const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
          const orderDate = new Date(order._creationTime);
          return (
            <Link
              key={order._id}
              href={`/admin/orders/${order._id}`}
              className="block border border-border bg-surface p-4"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="min-w-0">
                  <p className="text-sm text-foreground truncate">{order.customerName}</p>
                  <p className="text-xs text-muted-foreground">{order.city}, {order.governorate}</p>
                </div>
                <span
                  className={`shrink-0 ml-3 px-2.5 py-1 text-[11px] font-medium capitalize border rounded-full ${STATUS_COLORS[order.status]}`}
                >
                  {order.status}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {orderDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {itemCount} item{itemCount === 1 ? "" : "s"}
                  {order.giftWrap && " · 🎁"}
                </span>
                <span className="text-sm text-foreground font-medium">${order.total.toFixed(2)}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
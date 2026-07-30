"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useParams, useRouter } from "next/navigation";
import { Id } from "@/convex/_generated/dataModel";
import { ArrowLeft, Gift } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const STATUS_OPTIONS = ["pending", "confirmed", "delivered", "cancelled"] as const;

const STATUS_COLORS: Record<string, string> = {
  pending: "text-amber-600 bg-amber-50 border-amber-200",
  confirmed: "text-blue-600 bg-blue-50 border-blue-200",
  delivered: "text-green-600 bg-green-50 border-green-200",
  cancelled: "text-red-600 bg-red-50 border-red-200",
};

export default function AdminOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as Id<"orders">;

  const order = useQuery(api.orders.getOrder, { orderId });
  const updateStatus = useMutation(api.orders.updateOrderStatus);
  const [isUpdating, setIsUpdating] = useState(false);

  async function handleStatusChange(newStatus: (typeof STATUS_OPTIONS)[number]) {
    setIsUpdating(true);
    try {
      await updateStatus({ orderId, status: newStatus });
    } finally {
      setIsUpdating(false);
    }
  }

  if (order === undefined) {
    return <p className="text-sm text-muted-foreground">Loading order...</p>;
  }

  if (order === null) {
    return (
      <div>
        <p className="text-sm text-muted-foreground mb-4">Order not found.</p>
        <Link href="/admin/orders" className="text-sm text-accent hover:underline">
          ← Back to Orders
        </Link>
      </div>
    );
  }

  const orderDate = new Date(order._creationTime);

  return (
    <div>
      <button
        onClick={() => router.push("/admin/orders")}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 sm:mb-8"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
        Back to Orders
      </button>

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl font-serif text-foreground mb-1">
            Order #{order._id.slice(-8).toUpperCase()}
          </h1>
          <p className="text-sm text-muted-foreground">
            Placed on{" "}
            {orderDate.toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}{" "}
            at{" "}
            {orderDate.toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>

        <span
          className={`px-3 py-1.5 text-xs font-medium capitalize border rounded-full w-fit ${STATUS_COLORS[order.status]}`}
        >
          {order.status}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Left: items + customer info */}
        <div className="lg:col-span-2 space-y-6 lg:space-y-8">
          {/* Items */}
          <div className="border border-border bg-surface">
            <div className="px-4 sm:px-6 py-4 border-b border-border">
              <h2 className="text-sm font-medium text-foreground">Items</h2>
            </div>
            <div>
              {order.items.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-border last:border-b-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-foreground truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.size ? `Size ${item.size} · ` : ""}Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm text-foreground shrink-0">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
            <div className="px-4 sm:px-6 py-4 border-t border-border space-y-2">
              {order.giftWrap && (
                <div className="flex items-center gap-2 text-sm text-accent">
                  <Gift className="w-4 h-4" strokeWidth={1.5} />
                  Luxury gift wrapping requested
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2">
                <span className="text-sm text-muted-foreground">Total</span>
                <span className="text-lg sm:text-xl font-serif text-foreground">
                  ${order.total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Customer & shipping */}
          <div className="border border-border bg-surface">
            <div className="px-4 sm:px-6 py-4 border-b border-border">
              <h2 className="text-sm font-medium text-foreground">
                Customer &amp; Shipping
              </h2>
            </div>
            <div className="px-4 sm:px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 text-sm">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Full Name</p>
                <p className="text-foreground">{order.customerName}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Phone</p>
                <p className="text-foreground">+20 {order.phone}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Governorate</p>
                <p className="text-foreground">{order.governorate}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">City</p>
                <p className="text-foreground">{order.city}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-muted-foreground mb-1">Street &amp; Apartment</p>
                <p className="text-foreground">{order.street}</p>
              </div>
              {order.postalCode && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Postal Code</p>
                  <p className="text-foreground">{order.postalCode}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground mb-1">Payment Method</p>
                <p className="text-foreground capitalize">
                  {order.paymentMethod.replace(/_/g, " ")}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: status control */}
        <div className="lg:col-span-1">
          <div className="border border-border bg-surface p-5 sm:p-6 lg:sticky lg:top-8">
            <h2 className="text-sm font-medium text-foreground mb-4">
              Order Status
            </h2>
            <div className="flex flex-col gap-2">
              {STATUS_OPTIONS.map((status) => (
                <button
                  key={status}
                  disabled={isUpdating}
                  onClick={() => handleStatusChange(status)}
                  className={`text-left px-4 py-2.5 text-sm capitalize border transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                    order.status === status
                      ? "border-foreground bg-foreground text-surface"
                      : "border-border text-foreground hover:border-foreground"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}